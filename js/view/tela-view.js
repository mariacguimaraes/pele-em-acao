/*
  js/view/tela-view.js — desenha a tela inteira a partir da DESCRIÇÃO que o ViewModel entrega.
  Cada parte da descrição vai para uma camada:
    cenario            → camada 1
    objetos, hotspots, digito → camada 2
    hud (título, pausa, info, ficha, dock...) → camada 3
    escolhas, painel, diálogo → camada 4
  Enquanto há fala na caixa, as camadas de baixo ficam "inert" (não recebem clique nem foco),
  então o teclado vai direto para o "Continuar".
*/
window.PA = window.PA || {};

PA.telaView = (function () {
  const J = PA.jogo, AV = PA.assetsView, CAM = PA.palco.camadas;
  const px = n => n + "px";

  /* Posiciona um elemento com as coordenadas do Figma */
  function pos(el, o) {
    if (o.x != null) el.style.left = px(o.x);
    if (o.y != null) el.style.top = px(o.y);
    if (o.w != null) el.style.width = px(o.w);
    if (o.h != null) el.style.height = px(o.h);
    return el;
  }

  function botao({ id, rotulo, rotuloAria, classe = "", selecionado, desativado, feito, acao }, posicao) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = ["btn", classe, selecionado && "sel", feito && "feito"].filter(Boolean).join(" ");
    b.innerHTML = rotulo;
    if (id) b.dataset.id = id;
    if (rotuloAria) b.setAttribute("aria-label", rotuloAria);
    if (selecionado) b.setAttribute("aria-pressed", "true");
    b.disabled = !!desativado;
    if (acao) b.addEventListener("click", acao);
    if (posicao) pos(b, posicao);
    return b;
  }

  /* ---------- Camada 1 e 2 ---------- */
  function desenharAssets(camada, lista = []) {
    lista.forEach(o => {
      if (o.veu) {
        const v = document.createElement("div");
        v.className = "asset";
        v.setAttribute("aria-hidden", "true");
        v.append(Object.assign(document.createElement("div"), { className: "ph" }));
        v.firstChild.dataset.forma = "veu";
        camada.append(pos(v, o));
      } else if (o.janela) {
        const j = document.createElement("div");      /* vidro opaco (porta fechada do corredor) */
        j.className = "corredor-janela";
        j.setAttribute("aria-hidden", "true");
        camada.append(pos(j, o));
      } else if (o.cor) {
        /* Fundo liso (cor sólida), ex.: close da cabeceira no Bloco 4 */
        const f = document.createElement("div");
        f.className = "fundo-liso"; f.setAttribute("aria-hidden", "true"); f.style.background = o.cor;
        camada.append(pos(f, o));
      } else if (o.moldura) {
        /* Close recortado (14/12, Bloco 4 · cabeceira): painel de fundo liso que corta a imagem.
           o = posição do painel no palco; o.moldura = posição da imagem DENTRO do painel. */
        const m = document.createElement("div");
        m.className = "close-moldura";
        m.append(AV.criar(o.asset, o.moldura, { decorativo: o.decorativo }));
        camada.append(pos(m, o));
      } else {
        const el = AV.criar(o.asset, o, { decorativo: o.decorativo });
        if (o.rotacao) el.style.rotate = o.rotacao + "deg";     /* gira em torno do centro (compõe com as animações) */
        if (o.animacao) el.classList.add("anima-" + o.animacao);   /* ex.: "entrar-direita" (colega chamado no Bloco 2) */
        if (o.opacidade != null) el.style.opacity = o.opacidade;   /* transição por progresso (higiene, Bloco 3) */
        camada.append(el);
      }
    });
  }

  /* Pontos de interação. Com "partes", vários círculos formam UM alvo (ex.: os dois ombros):
     um único botão que envolve os círculos; hover e foco acendem todos juntos. */
  function desenharHotspots(camada, lista = []) {
    lista.forEach(h => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.id = h.id;
      b.setAttribute("aria-label", h.rotulo + (h.visto ? " (visto)" : ""));
      b.addEventListener("click", e => { if (performance.now() < esfregouAte) return; h.acao(e); });
      if (h.ponto) b.dataset.ponto = h.ponto;          /* alvo de "soltar" no arrastar (Blocos 2 e 3) */
      if (h.arrastar) PA.arrastar.origem(b, h.arrastar);
      if (h.esfregar) esfregavel(b, h);
      if (!h.partes) {
        b.className = "hotspot" + (h.visto ? " visto" : "") + (h.forma === "area" ? " area" : "") + (h.semFundo ? " sem-fundo" : "") + (h.semVeu ? " sem-veu" : "") + (h.esfregar ? " esfregavel" : "");
        camada.append(pos(b, h));
        return;
      }
      /* Caixa que envolve todas as partes (coordenadas das partes são o centro, como nos hotspots simples) */
      const x0 = Math.min(...h.partes.map(p => p.x - p.w / 2)), y0 = Math.min(...h.partes.map(p => p.y - p.h / 2));
      const x1 = Math.max(...h.partes.map(p => p.x + p.w / 2)), y1 = Math.max(...h.partes.map(p => p.y + p.h / 2));
      b.className = "hotspot-grupo" + (h.visto ? " visto" : "");
      pos(b, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
      h.partes.forEach(p => {
        const c = document.createElement("span");
        c.className = "hotspot-parte";
        c.setAttribute("aria-hidden", "true");
        pos(c, { x: p.x - p.w / 2 - x0, y: p.y - p.h / 2 - y0, w: p.w, h: p.h });
        b.append(c);
      });
      camada.append(b);
    });
  }

  /* Esfregar (Bloco 3 · limpeza e creme): mover o ponteiro com o botão pressionado sobre a área.
     A cada movimento chama h.esfregar(dist, vel): dist em px do frame 1440×810, vel em px/ms.
     Só conta enquanto o ponteiro está sobre a própria área. Os ouvintes ficam na janela, então o gesto
     continua mesmo quando a tela é redesenhada no meio dele. Depois de esfregar, o clique é ignorado. */
  let esfregouAte = 0;
  const LIMIAR_ESFREGAR = 6;
  function esfregavel(b, h) {
    /* Passar o mouse por cima (sem pressionar) também conta: h.esfregar(dist, vel, false) */
    let ultHover = null;
    b.addEventListener("pointermove", e => {
      if (e.buttons) { ultHover = null; return; }
      const agora = performance.now();
      if (ultHover) {
        const dt = Math.max(8, agora - ultHover.t);
        const dist = Math.hypot(e.clientX - ultHover.x, e.clientY - ultHover.y) / PA.palco.escala();
        if (dist) h.esfregar(dist, dist / dt, false);
      }
      ultHover = { x: e.clientX, y: e.clientY, t: agora };
    });
    b.addEventListener("pointerleave", () => { ultHover = null; });
    b.addEventListener("pointerdown", ev => {
      if (ev.button !== 0) return;
      let ult = { x: ev.clientX, y: ev.clientY, t: performance.now() }, total = 0;
      const sobre = e => document.elementsFromPoint(e.clientX, e.clientY).some(n => n.dataset && n.dataset.ponto === h.ponto);
      const mover = e => {
        const agora = performance.now(), dt = Math.max(8, agora - ult.t);
        const dist = Math.hypot(e.clientX - ult.x, e.clientY - ult.y) / PA.palco.escala();
        ult = { x: e.clientX, y: e.clientY, t: agora };
        if (!dist) return;
        total += dist;
        if (total < LIMIAR_ESFREGAR) return;
        e.preventDefault();
        document.documentElement.classList.add("esfregando");
        if (sobre(e)) h.esfregar(dist, dist / dt, true);
      };
      const fim = () => {
        removeEventListener("pointermove", mover);
        removeEventListener("pointerup", fim);
        removeEventListener("pointercancel", fim);
        document.documentElement.classList.remove("esfregando");
        if (total >= LIMIAR_ESFREGAR) esfregouAte = performance.now() + 80;
        if (h.aoSoltar) h.aoSoltar();
      };
      addEventListener("pointermove", mover);
      addEventListener("pointerup", fim);
      addEventListener("pointercancel", fim);
    });
  }

  /* Item equipado (Bloco 3): o ícone do item acompanha o cursor dentro do palco, no lugar da seta.
     Pelo teclado, ele vai até a área que recebeu o foco. c = { asset, alvo: {x,y} } */
  let posCursor = null;
  function itemNoCursor(c) {
    if (!c) return null;
    const W = 143, H = 143;   /* +70% (14/12) */
    const el = AV.criar(c.asset, { x: 0, y: 0, w: W, h: H }, { decorativo: true });
    el.classList.add("cursor-item");
    const por = (x, y) => { el.style.left = px(x - W / 2); el.style.top = px(y - H / 2); };
    const inicial = posCursor || c.alvo;
    por(inicial.x, inicial.y);
    const seguir = e => {
      if (!el.isConnected) { removeEventListener("pointermove", seguir); return; }
      const r = PA.palco.elemento.getBoundingClientRect(), esc = PA.palco.escala();
      posCursor = { x: (e.clientX - r.left) / esc, y: (e.clientY - r.top) / esc };
      por(posCursor.x, posCursor.y);
      /* Só sobre a área de interação o ícone substitui a seta (na ficha e no HUD a seta volta) */
      const dentro = !c.sobre || document.elementsFromPoint(e.clientX, e.clientY).some(n => n.dataset && n.dataset.ponto && (c.sobre === "*" || n.dataset.ponto === c.sobre));
      el.hidden = !dentro;
      PA.palco.elemento.classList.toggle("cursor-mao", dentro);
    };
    addEventListener("pointermove", seguir);
    if (document.documentElement.dataset.entrada === "teclado") por(c.alvo.x, c.alvo.y);
    else if (c.sobre && !posCursor) el.hidden = true;
    el.dataset.sobre = c.sobre || "";
    return el;
  }

  /* Dígito-pressão: segurar o clique (ou a barra de espaço/Enter) pelo tempo pedido (15 s).
     • O alvo é a própria mancha (obj_sacro_mancha): o botão fica exatamente sobre ela.
     • A mão com luva (dedo indicador) segue o cursor do mouse nesta cena; pelo teclado ela vai até a mancha.
     • Enquanto segura, um CÍRCULO em volta do dedo se preenche a cada 3 s. Cada volta completa
       acende uma das 5 bolinhas (coluna vertical à esquerda da mancha). 5 × 3 s = 15 s.
     • Duas alternativas para as bolinhas (js/data/variantes.js → "esferas"):
         "piscar" → quando o círculo fecha, a bolinha da vez pisca 3 vezes e fica cheia;
         "encher" → a bolinha da vez se enche junto com o círculo.
       Com prefers-reduced-motion nada pisca: a bolinha só fica cheia.
     • O leitor de tela ouve "3 de 15 segundos", "6 de 15 segundos"... e o fim do teste. */
  function desenharDigito(camada, d) {
    if (!d) return null;
    const CICLO = d.ciclo, N = Math.round(d.segundos / CICLO), A = d.alvo;
    const variante = d.variante;

    const coluna = document.createElement("div");
    coluna.className = "digito-esferas";
    coluna.setAttribute("aria-hidden", "true");
    pos(coluna, d.esferas);
    const bolas = Array.from({ length: N }, () => {
      const s = document.createElement("span");
      s.className = "esfera";
      coluna.append(s);
      return s;
    });
    /* Contador de segundos ACIMA das bolinhas (14/12): texto + barra linear que cresce sem saltos */
    const rot = document.createElement("div");
    rot.className = "digito-rotulo";
    rot.setAttribute("aria-hidden", "true");
    pos(rot, { x: d.esferas.x, y: d.esferas.y - 50, w: d.esferas.w });
    const rotTexto = document.createElement("span");
    const linha = document.createElement("span");
    linha.className = "digito-linha";
    const linhaCheia = document.createElement("i");
    linha.append(linhaCheia);
    rot.append(rotTexto, linha);

    /* Branqueamento da pele: sobe junto com o tempo pressionado; volta a 0 quando solta */
    const branco = d.branqueamento && !d.desativado
      ? AV.criar(d.branqueamento.asset, d.branqueamento, { decorativo: true }) : null;
    if (branco) { branco.classList.add("digito-branqueamento"); branco.style.opacity = "0"; }

    /* Botão = a área da mancha. O anel de progresso fica dentro dele, centralizado. */
    const b = document.createElement("button");
    b.type = "button";
    b.className = "digito";
    b.dataset.id = d.id;
    b.disabled = d.desativado;
    b.setAttribute("aria-label", d.rotulo);
    pos(b, A);
    const R = 54, VOLTA = 2 * Math.PI * R;
    b.insertAdjacentHTML("beforeend", `<svg class="digito-anel" viewBox="0 0 128 128" aria-hidden="true" focusable="false">
      <circle cx="64" cy="64" r="${R}" class="fundo"/><circle cx="64" cy="64" r="${R}" class="progresso" stroke-dasharray="${VOLTA}" stroke-dashoffset="${VOLTA}"/></svg>`);
    const anel = b.querySelector(".digito-anel"), arco = anel.querySelector(".progresso");

    const barra = document.createElement("div");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-label", "Tempo pressionando");
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", String(d.segundos));
    barra.className = "so-leitor";

    /* Mão que segue o cursor. A ponta do dedo fica no ponto do cursor (topo, centro do asset). */
    const mao = d.desativado ? null : AV.criar(d.asset, { x: 0, y: 0, w: d.mao.w, h: d.mao.h }, { decorativo: true });
    const centro = { x: A.x + A.w / 2, y: A.y + A.h / 2 };
    const porMao = (x, y) => { if (mao) { mao.style.left = px(x - d.mao.w / 2); mao.style.top = px(y); } };
    if (mao) {
      mao.classList.add("digito-mao");
      porMao(centro.x, centro.y);
      const seguir = e => {
        if (!mao.isConnected) { removeEventListener("pointermove", seguir); return; }
        const r = PA.palco.elemento.getBoundingClientRect(), esc = PA.palco.escala();
        porMao((e.clientX - r.left) / esc, (e.clientY - r.top) / esc);
      };
      addEventListener("pointermove", seguir);
    }

    const anunciar = texto => { document.getElementById("anuncio-palco").textContent = texto; };
    let inicio = null, quadro = null, ultimoMarco = 0;
    const pintar = s => {
      const reduzido = reduzirMovimento.matches;
      const feitas = Math.min(N, Math.floor(s / CICLO));          /* voltas completas */
      const fracao = s >= d.segundos ? 1 : (s % CICLO) / CICLO;    /* quanto da volta atual */
      /* Movimento reduzido: o anel anda em passos de 1 s em vez de deslizar */
      const f = reduzido ? Math.floor((s % CICLO)) / CICLO : fracao;
      arco.setAttribute("stroke-dashoffset", String(VOLTA * (1 - (s >= d.segundos ? 1 : f))));
      bolas.forEach((bola, i) => {
        const cheia = i < feitas;
        const davez = i === feitas && s > 0 && s < d.segundos;
        if (cheia && !bola.classList.contains("cheia")) {
          bola.classList.add("cheia");
          if (variante === "piscar" && !reduzido) bola.classList.add("piscando");
        }
        if (!cheia) bola.classList.remove("cheia", "piscando");
        bola.style.setProperty("--enchimento", cheia ? "100%" : (variante === "encher" && davez ? `${f * 100}%` : "0%"));
      });
      const prog = Math.min(1, s / d.segundos);
      rotTexto.textContent = `${Math.min(Math.floor(s), d.segundos)} s / ${d.segundos} s`;
      linhaCheia.style.width = `${prog * 100}%`;
      if (branco) branco.style.opacity = String(reduzido ? Math.floor(prog * 5) / 5 : prog);
      barra.setAttribute("aria-valuenow", String(Math.min(Math.floor(s), d.segundos)));
      const marco = feitas * CICLO;
      if (s > 0 && marco > ultimoMarco) {
        ultimoMarco = marco;
        anunciar(marco >= d.segundos ? `${d.segundos} de ${d.segundos} segundos. Teste concluído.` : `${marco} de ${d.segundos} segundos`);
      }
    };
    const passo = () => {
      const s = (performance.now() - inicio) / 1000;
      pintar(s);
      if (s >= d.segundos) terminar();
    };
    const comecar = () => {
      if (inicio != null || b.disabled) return;
      inicio = performance.now(); ultimoMarco = 0;
      b.classList.add("segurando");
      quadro = setInterval(passo, 40);
    };
    const terminar = () => {
      if (inicio == null) return;
      clearInterval(quadro);
      const s = (performance.now() - inicio) / 1000;
      inicio = null;
      b.classList.remove("segurando");
      pintar(0);
      d.aoSoltar(s);
    };
    b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} comecar(); });
    b.addEventListener("pointerup", terminar);
    b.addEventListener("pointercancel", terminar);
    b.addEventListener("lostpointercapture", terminar);
    b.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); porMao(centro.x, centro.y); comecar(); } });
    b.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); terminar(); } });
    b.addEventListener("focus", () => { if (document.documentElement.dataset.entrada === "teclado") porMao(centro.x, centro.y); });
    b.addEventListener("click", e => e.preventDefault());
    b.addEventListener("blur", terminar);

    /* Teste concluído (close-up): as bolinhas saem com fade, uma vez só */
    if (d.desativado) {
      if (!digitoTerminado && !reduzirMovimento.matches) {
        coluna.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
      } else coluna.style.display = "none";
      rot.style.display = "none";
      digitoTerminado = true;
    } else digitoTerminado = false;
    if (branco) camada.append(branco);
    /* 14/12: contador de segundos visível removido — bolinhas + anel bastam (o leitor de tela segue ouvindo a barra) */
    camada.append(b, coluna, barra);
    pintar(0);
    return mao;   /* quem desenha põe a mão por cima de tudo (ela faz o papel do cursor) */
  }

  /* ---------- Corredor (seleção de caso) · camadas 1 e 2 ----------
     Cada camada do corredor vira um "trilho" comprido que anda para o lado.
     O deslocamento do trilho = posição da câmera × velocidade da camada.
     Como as camadas têm velocidades diferentes (0,5 · 1 · 1,4), surge o parallax.
     Troca de quarto: seta (camada 4), setas ← → do teclado ou arrastar para o lado.
     Com prefers-reduced-motion a troca é instantânea, sem parallax. */
  let corredorVisual = null;     /* onde a câmera está desenhada agora (px, na velocidade 1) */
  let anuncioAnterior = null;
  const DURACAO_TROCA = 650, LIMIAR_ARRASTO = 120;
  const tx = px => `translateX(${-px}px)`;

  function moverTrilhos(trilhos, de, para, animar) {
    trilhos.forEach(tr => {
      const v = Number(tr.dataset.velocidade);
      tr.style.transform = tx(para * v);
      if (animar && de !== para) tr.animate([{ transform: tx(de * v) }, { transform: tx(para * v) }], { duration: DURACAO_TROCA, easing: "cubic-bezier(.25,.8,.25,1)" });
    });
  }

  function desenharCorredor(c) {
    if (!c) { corredorVisual = null; anuncioAnterior = null; return; }
    const alvo = c.atual * c.larguraQuarto;
    const max = (c.total - 1) * c.larguraQuarto;
    const trilhos = c.camadas.map(cam => {
      const trilho = document.createElement("div");
      trilho.className = "corredor-trilho corredor-" + cam.id;
      trilho.dataset.velocidade = cam.velocidade;
      trilho.setAttribute("aria-hidden", "true");
      desenharAssets(trilho, cam.itens);
      CAM[cam.camada].append(trilho);
      return trilho;
    });
    moverTrilhos(trilhos, corredorVisual ?? alvo, alvo, !reduzirMovimento.matches);
    corredorVisual = alvo;

    /* Leitor de tela: anuncia o quarto quando ele muda (na chegada, quem fala é a Enfa. Camila) */
    if (anuncioAnterior !== null && c.anuncio !== anuncioAnterior) document.getElementById("anuncio-palco").textContent = c.anuncio;
    anuncioAnterior = c.anuncio;

    /* Superfície de arrasto: cobre o corredor, abaixo do HUD e do painel */
    const sup = document.createElement("div");
    sup.className = "corredor-arrasto";
    sup.setAttribute("aria-hidden", "true");
    sup.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      const x0 = e.clientX;
      let dx = 0;
      try { sup.setPointerCapture(e.pointerId); } catch {}
      sup.classList.add("arrastando");
      const mover = ev => {
        dx = (ev.clientX - x0) / PA.palco.escala();
        if (reduzirMovimento.matches) return;                 /* sem movimento: só conta o gesto */
        let d = alvo - dx;
        if (d < 0) d /= 3; else if (d > max) d = max + (d - max) / 3;   /* resistência nas pontas */
        moverTrilhos(trilhos, d, d, false);
        corredorVisual = d;
      };
      const soltar = () => {
        sup.removeEventListener("pointermove", mover);
        sup.removeEventListener("pointerup", soltar);
        sup.removeEventListener("pointercancel", soltar);
        sup.classList.remove("arrastando");
        if (dx < -LIMIAR_ARRASTO && c.atual < c.total - 1) c.irPara(c.atual + 1);
        else if (dx > LIMIAR_ARRASTO && c.atual > 0) c.irPara(c.atual - 1);
        else { moverTrilhos(trilhos, corredorVisual, alvo, !reduzirMovimento.matches); corredorVisual = alvo; }   /* volta ao lugar */
      };
      sup.addEventListener("pointermove", mover);
      sup.addEventListener("pointerup", soltar);
      sup.addEventListener("pointercancel", soltar);
    });
    CAM.objetos.append(sup);
  }

  /* Setas ← → do teclado trocam de quarto (fora de campos, do menu do protótipo e de áreas com rolagem) */
  document.addEventListener("keydown", e => {
    const d = ultimaDescricao;
    if (!d || !d.corredor || d.dialogo || d.pausado) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest("select, input, textarea, .proto-menu, .rolagem")) return;
    const c = d.corredor, i = c.atual + (e.key === "ArrowRight" ? 1 : -1);
    if (i < 0 || i >= c.total) return;
    e.preventDefault();
    c.irPara(i);
  });
  let ultimaDescricao = null;
  let tinhaFala = false;
  let gabaritoY = null;          /* onde a ficha-gabarito estava no último desenho (para animar a subida/descida) */
  let digitoTerminado = false;   /* para o fade das bolinhas acontecer só uma vez */

  /* Esc é sempre "voltar" (14/12). Ordem: pausa → consulta → inventário → ficha → painel com Voltar
     → Voltar do HUD → sem nada aberto, numa tela de jogo, abre a pausa.
     Ficha e inventário com foco dentro já tratam o Esc sozinhos (stopPropagation), então não dobra.
     Fala "dispensar" usa o Esc antes (preventDefault) e o menu do protótipo aberto tem prioridade. */
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    const proto = document.getElementById("proto-menu");
    if (!proto.hidden || proto.contains(e.target)) return;
    const d = ultimaDescricao;
    if (!d) return;
    const h = d.hud || {};
    let acao = null;
    if (d.pausado) acao = d.painel && d.painel.voltar ? d.painel.voltar : J.continuar;
    else if (d.consulta) acao = J.fecharConsulta;
    else if (h.inventario && h.inventario.fechar) acao = h.inventario.fechar;
    else if (h.ficha && h.ficha.fechar) acao = h.ficha.fechar;
    else if (d.painel && d.painel.voltar) acao = d.painel.voltar;
    else if (h.voltar) acao = h.voltar;
    else if (h.pausar) acao = J.pausar;
    if (!acao) return;
    e.preventDefault();
    acao();
  });

  /* Painel do caso (à direita da seleção): título em pílula, cartão-prontuário e "Iniciar atendimento".
     Cartão = versão B · Prontuário (escolhida em 01/12): nome completo e linhas "rótulo: valor". */
  function desenharCaso(camada, c) {
    if (!c) return;
    const el = document.createElement("section");
    el.className = "caso-painel";
    el.setAttribute("aria-labelledby", "caso-titulo");
    el.innerHTML = `<h1 class="caso-titulo" id="caso-titulo">${c.titulo}</h1>`;
    const cartao = document.createElement("div");
    cartao.className = "caso-cartao";
    const nome = document.createElement("h2");
    nome.className = "caso-nome";
    nome.textContent = c.nomeCompleto || c.nome;
    if (c.nomeCompleto) nome.insertAdjacentHTML("beforeend", `<span class="caso-apelido">${c.nome}</span>`);
    cartao.append(nome);
    if (c.itens.length) {
      const ul = document.createElement("ul");
      ul.className = "caso-lista";
      ul.setAttribute("aria-label", c.rotuloLista);
      c.itens.forEach(it => {
        const li = document.createElement("li");
        /* Ícones removidos em 14/12 (pedido da Maria): a linha fica só rótulo + valor */
        li.insertAdjacentHTML("beforeend", `<span class="caso-rotulo">${it.rotulo || ""}</span><span class="caso-valor"></span>`);
        li.querySelector(".caso-valor").textContent = it.texto;
        ul.append(li);
      });
      cartao.append(ul);
    }
    if (c.aviso) cartao.insertAdjacentHTML("beforeend", `<p class="caso-aviso" id="caso-aviso"><span class="cadeado" aria-hidden="true">${PA.icone("bloqueado")}</span> ${c.aviso}</p>`);
    const b = botao(Object.assign({}, c.iniciar, { classe: (c.iniciar.classe || "") + " estatico caso-iniciar" }));
    if (c.aviso) b.setAttribute("aria-describedby", "caso-aviso");
    el.append(cartao, b);
    camada.append(el);
  }

  /* Diminui a fonte até o texto caber em UMA linha dentro do banner (como "auto-size" de texto no Figma).
     Roda no próximo quadro, quando o elemento já está na tela e dá para medir. */
  function caberEmUmaLinha(el, minimo = 18) {
    requestAnimationFrame(() => {
      const caixa = el.parentElement;
      if (!caixa || !caixa.isConnected) return;
      const cs = getComputedStyle(caixa);
      const largura = caixa.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);   /* só a área do texto */
      let tam = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > largura && tam > minimo) { tam -= 1; el.style.fontSize = tam + "px"; }
    });
  }

  /* ---------- Camada 3 · HUD ---------- */
  function desenharHud(camada, hud) {
    if (!hud) return;
    const R = PA.roteiro;
    if (hud.titulo) {
      const t = document.createElement("h1");
      t.className = "hud-titulo" + (hud.tituloGrande ? " grande" : "");
      t.style.margin = "0";
      /* Banner do título (ui_banner_titulo, 14/12): texto centralizado, sempre em uma linha só */
      t.innerHTML = `<span class="banner-texto">${hud.titulo}</span>`;
      /* centroX: o título acompanha o conteúdo quando ele se desloca (Bloco 3, inventário aberto) */
      if (hud.centroX != null) t.style.left = px(hud.centroX);   /* centralizado por translateX(-50%) */
      camada.append(t);
      caberEmUmaLinha(t.firstChild);
    }
    /* Status abaixo do título (ui_banner_status, 14/12): antes era o <small> dentro do título */
    if (hud.subtitulo) {
      const s = document.createElement("p");
      s.className = "hud-status" + (hud.statusMenor ? " menor" : "");
      s.setAttribute("role", "status");
      s.innerHTML = `<span class="banner-texto">${hud.subtitulo}</span>`;
      if (hud.centroX != null) s.style.left = px(hud.centroX);
      camada.append(s);   /* o status pode quebrar em 2 linhas; só o título é obrigatoriamente 1 linha */
    }
    /* pause e voltar não ficam aqui: ver controlesFixos(), por cima da sombra da fala */
    if (hud.contador) {
      const c = document.createElement("div");
      c.className = "hud-titulo hud-contador";   /* é o título da investigação: mesmo banner (14/12) */
      c.setAttribute("role", "status");
      c.innerHTML = `<span class="banner-texto">${hud.contador}</span>`;
      camada.append(c);
      caberEmUmaLinha(c.firstChild);
    }
    if (hud.etapas) camada.append(barraEtapas(hud.etapas, hud.centroX));
    if (hud.anuncio != null && hud.anuncio !== ultimoAnuncioHud) {
      if (ultimoAnuncioHud !== null) document.getElementById("anuncio-palco").textContent = hud.anuncio;
      ultimoAnuncioHud = hud.anuncio;
    }
    if (hud.direita) camada.append(botao(Object.assign({ classe: "branco" }, hud.direita), hud.direita.pos || { x: 1100, y: 81, w: 300, h: 48 }   /* centro em y 105, alinhado ao pause e ao título */));
    if (hud.info) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn revela-bege hud-redondo hud-info";   /* só ícone; bege no hover, redondo, só ícone (14/12) */
      b.dataset.id = "hud-info";
      b.setAttribute("aria-label", R.ui.info);
      b.innerHTML = `<span aria-hidden="true">i</span>`;
      b.addEventListener("click", () => J.falar([PA.fala(hud.info)]));
      camada.append(b);
    }
    /* Botões fixos de consulta (ex.: "Pele negra"): abrem um conteúdo por cima e fecham de volta */
    (hud.consultas || []).forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hud-info hud-consulta";
      b.style.top = (270 + i * 110) + "px";
      b.dataset.id = c.id;
      b.setAttribute("aria-label", c.rotuloAria);
      b.setAttribute("aria-haspopup", "dialog");
      b.innerHTML = `<span aria-hidden="true">◐</span>${c.rotulo}`;
      b.addEventListener("click", c.acao);
      camada.append(b);
    });
    if (hud.aba) {
      const b = botao(hud.aba);
      b.className = "hud-aba";
      b.setAttribute("aria-expanded", "false");
      camada.append(b);
    }
    if (hud.ficha) camada.append(ficha(hud.ficha));
    if (hud.inventario) camada.append(PA.inventarioView(hud.inventario));
    if (hud.inclinacao) camada.append(indicadorInclinacao(hud.inclinacao));
    if (hud.dock) {
      const dock = document.createElement("nav");
      dock.className = "hud-dock" + (hud.dockLado === "esquerda" ? " esquerda" : "");
      dock.setAttribute("aria-label", "Ferramentas");
      hud.dock.forEach(i => {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.id = i.id;
        b.className = i.ativo ? "ativo" : "";
        b.disabled = !!i.desativado;
        b.innerHTML = `<span class="ic" aria-hidden="true">${i.icone}</span>${i.rotulo}`;
        b.addEventListener("click", i.acao);
        dock.append(b);
      });
      camada.append(dock);
    }
  }

  /* Barra de etapas (Bloco 3): região atual + etapas com estado feita / atual / a fazer.
     O estado vai em ícone E em texto (não só na cor). */
  let ultimoAnuncioHud = null;
  function barraEtapas(b, centro) {
    const el = document.createElement("section");
    if (centro != null) el.style.left = px(centro - 282);
    el.className = "hud-etapas";
    el.setAttribute("aria-label", b.rotulo);
    /* Estado em texto só para leitor de tela; na tela: atual em destaque, seguintes com opacidade menor, feitas com ✓ */
    /* Na tela: só a etapa atual (em cima) e a próxima (embaixo, com cara de desativada). A última não mostra próxima.
       O leitor de tela recebe a lista completa com o estado de cada etapa. */
    const i = b.itens.findIndex(x => x.estado === "atual");
    const visiveis = b.itens.slice(i, i + 2);
    el.innerHTML = `<p class="so-leitor">${b.itens.map(x => `${x.rotulo}: ${x.textoEstado}`).join(" · ")}</p>
      <ol aria-hidden="true">${visiveis.map((x, k) => `<li class="${k ? "proxima" : "atual"}">${x.rotulo}</li>`).join("")}</ol>`;
    return el;
  }

  /* Ficha de avaliação · Escala de Braden (layout do Figma, 01/12):
     aba vertical com o nome da escala à esquerda + folha com 6 acordeões + "Enviar avaliação".
     Acordeão fechado: "1. Percepção Sensorial / Selecione a opção" (ou a opção escolhida) + chevron para baixo.
     Aberto: chevron para a esquerda e as opções em linhas, cada uma com uma caixinha (radio).
     Fechar a ficha: clicar no nome da escala, arrastar a ficha para a direita ou Esc. */
  const CHEVRON = '<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const LIMIAR_FECHAR = 100;

  function ficha(f) {
    const el = document.createElement("section");
    el.className = "braden";
    el.setAttribute("aria-label", f.titulo);

    const aba = document.createElement("button");
    aba.type = "button";
    aba.className = "braden-aba";
    aba.dataset.id = "ficha-fechar";
    aba.textContent = f.aba;
    aba.setAttribute("aria-label", f.aba + " — fechar a ficha");
    aba.setAttribute("aria-expanded", "true");
    aba.addEventListener("click", e => { if (e.detail === 0) f.fechar(); });   /* teclado (Enter/Espaço) */

    const folha = document.createElement("div");
    folha.className = "braden-folha";
    const lista = document.createElement("div");
    lista.className = "braden-lista";
    f.itens.forEach((it, i) => {
      const item = document.createElement("div");
      item.className = "braden-item" + (it.aberto ? " aberto" : "") + (it.valor ? " preenchido" : "");
      const cab = document.createElement("button");
      cab.type = "button";
      cab.className = "braden-cab";
      cab.dataset.id = it.id;
      cab.setAttribute("aria-expanded", String(it.aberto));
      cab.setAttribute("aria-controls", it.id + "-opcoes");
      const escolhida = it.valor ? it.opcoes[Number(it.valor) - 1] : f.selecione;
      cab.innerHTML = `<span class="t">${it.rotulo}</span><span class="s"></span>${CHEVRON}`;
      cab.querySelector(".s").textContent = escolhida;
      cab.addEventListener("click", () => f.alternar(i));
      item.append(cab);
      if (it.aberto) {
        const ops = document.createElement("div");
        ops.className = "braden-opcoes";
        ops.id = it.id + "-opcoes";
        ops.setAttribute("role", "radiogroup");
        ops.setAttribute("aria-label", it.rotulo);
        it.opcoes.forEach((o, j) => {
          const lab = document.createElement("label");
          lab.className = "braden-opcao";
          const rad = document.createElement("input");
          rad.type = "radio";
          rad.name = it.id;
          rad.value = String(j + 1);
          rad.dataset.id = `${it.id}-${j + 1}`;
          rad.checked = String(it.valor) === String(j + 1);
          rad.addEventListener("change", () => f.aoMudar(i, rad.value));
          const tx = document.createElement("span");
          tx.textContent = o;
          const caixa = document.createElement("span");
          caixa.className = "caixa";
          caixa.setAttribute("aria-hidden", "true");
          lab.append(tx, rad, caixa);
          ops.append(lab);
        });
        item.append(ops);
      }
      lista.append(item);
    });
    const st = document.createElement("span");
    st.className = "so-leitor";
    st.setAttribute("role", "status");
    st.textContent = f.status;
    const enviar = botao(Object.assign({ classe: "estatico primario braden-enviar" }, f.enviar));
    folha.append(lista, st, enviar);
    el.append(aba, folha);

    /* Arrastar para a direita fecha. Começa na aba ou no fundo da folha (não nos controles).
       Um clique curto na aba (sem arrastar) também fecha. */
    el.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      const naAba = e.target === aba;
      if (!naAba && e.target.closest("button, input, label")) return;
      const x0 = e.clientX;
      let dx = 0;
      try { el.setPointerCapture(e.pointerId); } catch {}
      el.classList.add("arrastando");
      const mover = ev => {
        dx = Math.max(0, (ev.clientX - x0) / PA.palco.escala());
        el.style.transform = `translateX(${dx}px)`;
      };
      const soltar = () => {
        el.removeEventListener("pointermove", mover);
        el.removeEventListener("pointerup", soltar);
        el.removeEventListener("pointercancel", soltar);
        el.classList.remove("arrastando");
        if (dx > LIMIAR_FECHAR || (naAba && dx < 6)) { f.fechar(); return; }
        el.style.transform = "";
      };
      el.addEventListener("pointermove", mover);
      el.addEventListener("pointerup", soltar);
      el.addEventListener("pointercancel", soltar);
    });
    el.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); f.fechar(); } });
    return el;
  }

  /* Ficha simples na pasta (14/12): mesmo visual da Escala de Braden (aba + pasta + folhas + clipe),
     sobreposta à direita. Usada na avaliação da ingesta (Bloco 4): instrução, opções com caixinha e "Enviar". */
  function fichaPasta(p) {
    const el = document.createElement("section");
    el.className = "braden pasta-simples";
    el.setAttribute("aria-label", p.titulo);
    const aba = document.createElement("div");
    aba.className = "braden-aba estatica";
    aba.setAttribute("aria-hidden", "true");
    aba.textContent = p.aba;
    const folha = document.createElement("div");
    folha.className = "braden-folha";
    folha.insertAdjacentHTML("beforeend", `<h2 class="pasta-titulo"></h2><p class="pasta-instrucao"></p>`);
    folha.querySelector("h2").textContent = p.titulo;
    folha.querySelector("p").textContent = p.instrucao || "";
    const ops = document.createElement("div");
    ops.className = "braden-opcoes pasta-opcoes";
    ops.setAttribute("role", "radiogroup");
    ops.setAttribute("aria-label", p.instrucao || p.titulo);
    p.opcoes.forEach(o => {
      const lab = document.createElement("label");
      lab.className = "braden-opcao";
      const rad = document.createElement("input");
      rad.type = "radio"; rad.name = "pasta-opcao"; rad.dataset.id = o.id; rad.checked = !!o.marcada;
      rad.addEventListener("change", o.acao);
      const tx = document.createElement("span"); tx.textContent = o.rotulo;
      const caixa = document.createElement("span"); caixa.className = "caixa"; caixa.setAttribute("aria-hidden", "true");
      lab.append(tx, rad, caixa);
      ops.append(lab);
    });
    folha.append(ops, botao(Object.assign({ classe: "estatico primario braden-enviar" }, p.enviar)));
    el.append(...(p.semAba ? [] : [aba]), folha);
    return el;
  }

  /* Ficha-gabarito (layout do Figma, 01/12): mesma aba vertical da ficha (só rótulo),
     coluna "Gabarito" e coluna "Avaliação clínica" lado a lado, com acertos/erros e os pontos de cada uma.
     Linha diferente do gabarito: borda vermelha + "✗" (não depende só da cor). */
  function fichaGabarito(p, emFoco) {
    const el = document.createElement("section");
    el.className = "gabarito-ficha" + (emFoco != null ? " com-foco" : "");
    el.dataset.id = "gabarito-ficha";
    el.tabIndex = -1;
    el.setAttribute("aria-label", p.titulo);
    pos(el, p);
    const coluna = (titulo, campo, extra, pontos, doJogador) => `
      <div class="gab-coluna">
        <div class="gab-cab"><h3>${titulo}</h3>${extra}</div>
        <ul>${p.linhas.map((l, i) => {
          const erro = doJogador && l.errou;
          return `<li class="${[erro && "erro", i === emFoco && "em-foco"].filter(Boolean).join(" ")}"><span class="t">${l.item}</span><b>${l[campo]}</b>${erro ? `<span class="marca" aria-label="${p.rotuloErro}">${p.marcaErro}</span>` : ""}</li>`;
        }).join("")}</ul>
        <p class="gab-pontos">${pontos}</p>
      </div>`;
    el.innerHTML = `<p class="braden-aba estatica" aria-hidden="true">${p.aba}</p>
      <div class="gab-folha">
        <h2 class="so-leitor">${p.titulo}</h2>
        ${coluna(p.colunas[0], "certo", "", p.pontos[0], false)}
        ${coluna(p.colunas[1], "seu", `<span class="so-leitor" role="status">${p.acertos}, ${p.erros}</span>`, p.pontos[1], true)}
        <span class="gab-orelha" aria-hidden="true">${p.aba}</span>
      </div>`;
    if (p.yAnterior != null && p.yAnterior !== p.y && !reduzirMovimento.matches)
      el.animate([{ transform: `translateY(${p.yAnterior - p.y}px)` }, { transform: "none" }], { duration: 350, easing: "cubic-bezier(.2,.8,.3,1)" });
    return el;
  }

  /* ---------- Controles fixos (pause / voltar) ----------
     Ficam na camada 4, POR CIMA da sombra da fala: continuam visíveis e clicáveis durante a fala.
     Opacidade reduzida em repouso e total em hover e foco (tokens). */
  function controlesFixos(hud) {
    if (!hud) return null;
    if (hud.pausar) {
      const b = botao({ id: "hud-pausar", rotulo: `<svg class="ic-pause" viewBox="0 0 24 32" aria-hidden="true"><rect x="1" y="0" width="9" height="32" rx="2"/><rect x="14" y="0" width="9" height="32" rx="2"/></svg>`, rotuloAria: PA.roteiro.pausa.botao, acao: J.pausar });
      b.className = "btn revela-bege hud-redondo hud-icone";   /* só ícone; bege no hover, redondo (14/12) */
      return b;
    }
    if (hud.voltar) {
      const b = PA.componentes.voltar({ id: "hud-voltar", acao: hud.voltar, x: 37, y: 50 });
      b.classList.add("hud-voltar");
      return b;
    }
    return null;
  }

  /* Indicador de inclinação (HUD, Bloco 2): meio transferidor com marcas em 15º, 30º e 90º
     e um ponteiro no ângulo atual. O valor também vai em texto e é anunciado ao mudar. */
  let ultimoAnguloAnunciado = null;
  function indicadorInclinacao(i) {
    const el = document.createElement("div");
    el.className = "hud-inclinacao";
    if (i.x != null) el.style.left = i.x + "px";   /* posição opcional por cena (padrão: CSS, x 40 / y 190) */
    if (i.y != null) el.style.top = i.y + "px";
    /* Bloco 4 (cabeceira): origem "horizontal" → 0º = ponteiro deitado para a direita, sobe conforme a cabeceira sobe */
    const horizontal = i.origem === "horizontal";
    const R = 80, cx = horizontal ? 40 : 125, cy = 95;
    /* Bloco 2: 0º = ponteiro para cima (de frente); quanto mais inclina para a esquerda, mais o ponteiro deita para a esquerda */
    const pt = horizontal
      ? (g, r) => [cx + r * Math.cos(g * Math.PI / 180), cy - r * Math.sin(g * Math.PI / 180)]
      : (g, r) => [cx - r * Math.sin(g * Math.PI / 180), cy - r * Math.cos(g * Math.PI / 180)];
    const marcas = i.marcas.map(g => {
      const [x1, y1] = pt(g, R - 12), [x2, y2] = pt(g, R + 4), [tx, ty] = pt(g, R + 22);
      return `<line class="${g === i.valor ? "atual" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>` +
        `<text class="${g === i.valor ? "atual" : ""}" x="${tx}" y="${ty}">${g}°</text>`;
    }).join("");
    const [px, py] = pt(i.valor || 0, R - 18);
    el.innerHTML = `<p class="rotulo">${i.rotulo}</p>
      <svg viewBox="0 -12 180 118" aria-hidden="true" focusable="false">
        <path class="arco" d="${horizontal ? `M ${cx + R} ${cy} A ${R} ${R} 0 0 0 ${cx} ${cy - R}` : `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy - R}`}"/>${marcas}
        <line class="ponteiro" x1="${cx}" y1="${cy}" x2="${px}" y2="${py}"/><circle cx="${cx}" cy="${cy}" r="6"/>
      </svg>
      <p class="valor${(i.ideal ? i.ideal(i.valor) : i.valor === 30) ? " ideal" : ""}">${i.texto}</p>`;
    if (ultimoAnguloAnunciado !== null && ultimoAnguloAnunciado !== i.valor)
      document.getElementById("anuncio-palco").textContent = i.anuncio;
    ultimoAnguloAnunciado = i.valor;
    return el;
  }

  /* ---------- Camada 4 · escolhas e painéis ---------- */
  function desenharEscolhas(camada, lista = []) {
    lista.forEach(e => camada.append(botao(e, e)));
  }

  /* Rolagem automática (L1-03): desce devagar quando o texto passa da área visível.
     Pausa com o mouse em cima ou com foco; a rolagem manual (roda, arrastar, teclado) continua funcionando
     e a automática volta 2,5 s depois, de onde a pessoa parou. No fim, espera e recomeça do topo.
     Com prefers-reduced-motion ela fica desligada. */
  const reduzirMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  function rolagemAutomatica(el) {
    const VELOCIDADE = 18;                      /* px do palco por segundo */
    let posicao = 0, anterior = null, esperarAte = performance.now() + 2000, emCima = false;
    const pausarPor = ms => { esperarAte = performance.now() + ms; };
    el.addEventListener("pointerenter", () => { emCima = true; });
    el.addEventListener("pointerleave", () => { emCima = false; pausarPor(1000); });
    el.addEventListener("scroll", () => {      /* mexeram na rolagem com a mão: segue de onde pararam */
      if (Math.abs(el.scrollTop - posicao) > 2) { posicao = el.scrollTop; pausarPor(2500); }
    });
    const quadro = agora => {
      if (!el.isConnected) return;               /* a tela foi redesenhada: este laço termina */
      const dt = anterior == null ? 0 : (agora - anterior) / 1000;
      anterior = agora;
      const sobra = el.scrollHeight - el.clientHeight;
      const parado = reduzirMovimento.matches || emCima || el.matches(":focus-within") || agora < esperarAte || sobra <= 2;
      if (!parado) {
        if (posicao >= sobra - 1) {              /* chegou ao fim: espera e volta ao topo */
          posicao = 0; el.scrollTop = 0; pausarPor(3000);
        } else {
          posicao = Math.min(sobra, posicao + VELOCIDADE * dt);
          el.scrollTop = posicao;
          if (posicao >= sobra - 1) pausarPor(3000);
        }
      }
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  }

  function desenharPainel(camada, p) {
    if (!p) return;
    if (!p.semVeu) {
      const v = document.createElement("div");
      v.className = "painel-veu" + (p.classe ? " " + p.classe : "");
      camada.append(v);
    }
    const el = document.createElement("section");
    el.className = "painel";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", p.titulo);
    pos(el, p);
    if (p.centralizado) el.classList.add("centralizado");
    if (p.classe) el.classList.add(p.classe);
    if (p.voltarFora || p.tituloCentro) el.classList.add("titulo-centro");

    if (p.tipo === "pasta") { el.remove(); camada.append(fichaPasta(p)); return; }
    if (p.tipo === "gabarito") {
      el.remove();
      camada.append(fichaGabarito(p, p.emFoco));
      /* Continuar na base da tela, centralizado */
      /* Sombra entre o cenário e a ficha. Com fala, quem escurece é a sombra da fala (mesma cor), então não dobra. */
      if (p.veu) { const v = document.createElement("div"); v.className = "painel-veu"; camada.insertBefore(v, camada.lastChild); }
      if (p.continuar) camada.append(botao(Object.assign({}, p.continuar), { x: 570, y: 722, w: 300, h: 60 }));
      return;
    }

    const h = document.createElement("h2");
    h.textContent = p.titulo;
    const corpo = document.createElement("div");
    corpo.className = "painel-corpo";

    /* Cabeçalho: com "voltar", o botão Voltar (G06) fica à esquerda e o título no centro */
    if (p.voltar && !p.voltarFora) {
      const cab = document.createElement("div");
      cab.className = "painel-cabecalho";
      const espaco = document.createElement("span");
      espaco.setAttribute("aria-hidden", "true");
      cab.append(PA.componentes.voltar({ id: "painel-voltar", acao: p.voltar }), h, espaco);
      corpo.append(cab);
    } else corpo.append(h);

    const conteudo = document.createElement("div");
    conteudo.className = "painel-conteudo";
    (p.paragrafos || []).forEach(t => conteudo.insertAdjacentHTML("beforeend", `<p>${t}</p>`));
    if (p.referencia) conteudo.insertAdjacentHTML("beforeend", `<p class="ref">${p.referencia}</p>`);
    if (p.aviso) conteudo.insertAdjacentHTML("beforeend", `<p class="aviso">${p.aviso}</p>`);
    (p.grupos || []).forEach(g => {
      conteudo.insertAdjacentHTML("beforeend", `<h3>${g.titulo}</h3><table class="comandos"><tbody>${
        g.itens.map(([tecla, faz]) => `<tr><th scope="row"><kbd>${tecla}</kbd></th><td>${faz}</td></tr>`).join("")
      }</tbody></table>`);
    });
    if (conteudo.childElementCount) corpo.append(conteudo);
    if (p.rolagemAutomatica || p.rolagem) {
      el.classList.add("com-rolagem");
      conteudo.classList.add("rolagem");
      conteudo.tabIndex = 0;                     /* dá para focar e rolar com as setas do teclado */
      conteudo.setAttribute("role", "region");
      conteudo.setAttribute("aria-label", p.rolagemAutomatica || p.titulo);
      if (p.rolagemAutomatica) rolagemAutomatica(conteudo);   /* p.rolagem = só rolagem manual (Controles) */
    }

    if (p.acoes && p.acoes.length) {
      const acoes = document.createElement("div");
      acoes.className = "acoes" + (p.vertical ? " vertical" : "");
      p.acoes.forEach(a => acoes.append(botao(Object.assign({}, a, { classe: (a.classe || "") + " estatico" }))));
      corpo.append(acoes);
    }

    if (p.imagem) {
      el.style.gridTemplateColumns = `${p.imagem.w}px 1fr`;
      el.style.columnGap = "28px";
      const img = AV.criar(p.imagem.asset, null);
      img.style.position = "relative";
      img.style.height = px(p.imagem.h);
      el.append(img, corpo);
    } else el.append(corpo);
    camada.append(el);
  }

  /* ---------- Desenho completo ---------- */
  function desenhar() {
    const d = J.descricao();
    const anterior = ultimaDescricao;
    ultimaDescricao = d;
    /* Saída da fala (ex.: fim das boas-vindas): guarda o balão antigo para ele descer depois do redesenho */
    /* REGRA: a última fala de uma sequência sempre sai descendo (ver docs/logica-e-fluxo.md) */
    const saindo = !d.dialogo && (d.saidaFala || tinhaFala) ? [...CAM.dialogo.querySelectorAll(".dialogo, .dialogo-retrato, .dialogo-sombra, .spotlight-frame, .pilula-tom")] : [];
    const ativo = document.activeElement;
    const focoAntes = ativo && PA.palco.elemento.contains(ativo) ? ativo.dataset.id : null;

    Object.values(CAM).forEach(c => { c.replaceChildren(); c.inert = false; });

    if (d.painel && d.painel.tipo === "gabarito") {
      /* Sem fala: ficha centralizada na tela. Com fala: ela sobe para caber acima do balão. */
      d.painel.yAnterior = gabaritoY;
      d.painel.veu = !d.dialogo;
      d.painel.y = d.dialogo ? 24 : Math.round((810 - d.painel.h) / 2) - 40;
      gabaritoY = d.painel.y;
    } else gabaritoY = null;
    if (d.painel && d.painel.tipo === "gabarito") d.painel.emFoco = d.dialogo && d.dialogo.item != null ? d.dialogo.item : null;
    desenharAssets(CAM.cenario, d.cenario);
    desenharCorredor(d.corredor);
    desenharAssets(CAM.objetos, d.objetos);
    desenharHotspots(CAM.objetos, d.hotspots);
    const mao = desenharDigito(CAM.objetos, d.digito) || itemNoCursor(d.cursorItem);
    /* Dígito-pressão: a mão é o cursor no palco inteiro. Item equipado: só sobre a área (ver itemNoCursor) */
    PA.palco.elemento.classList.toggle("cursor-mao", !!mao && !(mao.dataset.sobre && mao.hidden));
    /* Investigação: a dica (toast) vira banner de status e fica ATRÁS do banner do título → vai antes, na camada do HUD (14/12) */
    if (d.investigacao && d.toast) CAM.hud.insertAdjacentHTML("beforeend", `<p class="toast toast-banner" role="status"><span class="banner-texto">${d.toast}</span></p>`);
    desenharHud(CAM.hud, d.hud);
    PA.palco.elemento.classList.toggle("tela-investigacao", !!d.investigacao);

    /* Camada 4: escolhas e painel ficam num grupo; a caixa de diálogo vem por cima */
    const grupo = document.createElement("div");
    grupo.className = "camada";
    grupo.style.position = "absolute";
    if (d.toast && !d.investigacao) grupo.insertAdjacentHTML("beforeend", `<p class="toast" role="status">${d.toast}</p>`);
    if (d.transicao) grupo.insertAdjacentHTML("beforeend", `<h1 class="cartao-transicao" role="status">${d.transicao}</h1>`);
    desenharEscolhas(grupo, d.escolhas);
    desenharCaso(grupo, d.caso);
    PA.priorizacaoView.desenhar(grupo, d.priorizacao);
    PA.relatorioView.desenhar(grupo, d.relatorio);
    /* Painel com véu (Sobre, Configurações...) é modal: o que ficou atrás dele não recebe foco nem clique */
    const sobreposto = !!(d.pausado || d.consulta);   /* pausa e consulta abrem por cima de tudo */
    if (d.painel && !d.painel.semVeu && !sobreposto) [...grupo.children].forEach(el => { el.inert = true; });
    if (!sobreposto) desenharPainel(grupo, d.painel);
    CAM.dialogo.append(grupo);

    /* Sombra da fala (G04): entre a cena e o balão. Fica ACIMA do grupo, a não ser que a cena
       peça para o grupo continuar em destaque (botão que funciona durante a fala, painel que a fala comenta). */
    const pausadoAgora = !!d.pausado;
    if (d.dialogo || d.spotlight) {
      /* Com d.spotlight, a sombra ganha uma janela recortada (componente spotlight-frame) */
      const sombra = d.spotlight ? PA.componentes.spotlightFrame(d.spotlight) : document.createElement("div");
      if (!d.spotlight) sombra.className = "dialogo-sombra";
      sombra.setAttribute("aria-hidden", "true");
      if (d.escolhasDuranteFala || d.destaqueDuranteFala) CAM.dialogo.insertBefore(sombra, grupo);
      else CAM.dialogo.append(sombra);
    }
    const fixo = controlesFixos(d.hud);
    if (fixo) CAM.dialogo.append(fixo);
    /* Tom em pílula (14/12): "Acerto" / "Atenção" / "Alerta crítico" saem da etiqueta do nome
       e viram uma pílula centralizada na borda de cima do balão de fala, em todas as telas.
       Fica abaixo da pausa: o grupo da pausa (z-index 2) cobre a pílula (z-index 1) com o blur. */
    if (d.dialogo && d.dialogo.tom && PA.roteiro.ui.tonsPilula[d.dialogo.tom]) {
      d.dialogo.semTomNaEtiqueta = true;
      const pil = document.createElement("p");
      pil.className = "pilula-tom no-balao";
      pil.dataset.tom = d.dialogo.tom;
      pil.textContent = PA.roteiro.ui.tonsPilula[d.dialogo.tom];
      CAM.dialogo.append(pil);
    }
    const continuar = PA.dialogoView.desenhar(CAM.dialogo, d.dialogo);

    /* A pausa (e a consulta) fica por cima de tudo na camada 4, inclusive do balão de fala */
    if (sobreposto) {
      const grupoPausa = document.createElement("div");
      grupoPausa.className = "camada";
      grupoPausa.style.position = "absolute";
      grupoPausa.style.zIndex = "10";   /* acima do balão (5) e da pílula de tom (7): a pausa cobre tudo — 14/12 */
      desenharPainel(grupoPausa, d.painel);
      CAM.dialogo.append(grupoPausa);
    }

    /* Com fala aberta (e sem pausa), o resto da tela espera */
    const pausado = sobreposto;
    if (continuar && !pausado) {
      CAM.cenario.inert = CAM.objetos.inert = CAM.hud.inert = true;
      if (!d.escolhasDuranteFala) grupo.inert = true;
    }
    const voltarFora = d.painel && d.painel.voltarFora;
    if (fixo && !voltarFora && (sobreposto || (d.painel && !d.painel.semVeu))) fixo.inert = true;   /* com pausa, consulta ou painel modal, espera */
    if (fixo && voltarFora) CAM.dialogo.append(fixo);   /* Voltar fora do painel: fica por cima do véu e clicável */   /* com pausa, consulta ou painel modal, espera */
    if (pausado) {
      CAM.cenario.inert = CAM.objetos.inert = CAM.hud.inert = true;
      grupo.inert = true;
      CAM.dialogo.querySelector(".dialogo")?.setAttribute("inert", "");
      CAM.dialogo.querySelector(".dialogo-retrato")?.setAttribute("inert", "");
    }

    /* Foco: (1) pedido pela cena, (2) Continuar da fala, (3) o mesmo elemento de antes, (4) o primeiro disponível */
    const params = J.parametros();
    const achar = id => id && PA.palco.elemento.querySelector(`[data-id="${CSS.escape(id)}"]:not(:disabled)`);
    let alvo = null;
    if (pausado) alvo = achar(d.painel.foco || "pausa-continuar");
    else if (continuar) alvo = continuar;
    else if (params.foco && achar(params.foco)) { alvo = achar(params.foco); delete params.foco; }
    else if (focoAntes && achar(focoAntes)) alvo = achar(focoAntes);
    else if (d.painel && d.painel.foco) alvo = achar(d.painel.foco);
    const focoPerdido = focoAntes || document.activeElement === document.body || !document.activeElement;
    if (!alvo && focoPerdido) {
      /* Prefere as escolhas da cena (camada 4); depois o resto */
      const livres = sel => [...PA.palco.elemento.querySelectorAll(sel)].find(el => !el.closest("[inert]"));
      alvo = livres("#camada-dialogo button:not(:disabled)") || livres("button:not(:disabled), select");
    }
    if (alvo) alvo.focus({ preventScroll: true });

    if (mao) CAM.dialogo.append(mao);
    saindo.forEach(el => {
      el.inert = true;
      el.classList.add("saindo");
      CAM.dialogo.append(el);
      setTimeout(() => el.remove(), 300);
    });
    /* Entrada da fala: só quando NÃO havia balão antes, a sombra aparece e o balão sobe */
    if (d.dialogo && !tinhaFala) CAM.dialogo.querySelectorAll(".dialogo, .dialogo-retrato, .dialogo-sombra, .spotlight-frame, .pilula-tom").forEach(el => el.classList.add("entrando"));
    tinhaFala = !!d.dialogo;
    PA.telaView.depoisDeDesenhar.forEach(f => f(d));
  }

  return { desenhar, depoisDeDesenhar: [] };
})();
