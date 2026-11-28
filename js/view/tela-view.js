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
      } else camada.append(AV.criar(o.asset, o, { decorativo: o.decorativo }));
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
      b.addEventListener("click", h.acao);
      if (!h.partes) {
        b.className = "hotspot" + (h.visto ? " visto" : "");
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

  /* Dígito-pressão: segurar o clique (ou a barra de espaço/Enter) pelo tempo pedido (15 s).
     O andamento aparece em 3 esferas vazias, uma para cada 5 segundos:
       a esfera da vez pisca 1 vez por segundo (5 vezes) e fica preenchida no 5º segundo.
     Com prefers-reduced-motion: nada pisca; a esfera da vez enche em 5 etapas (1 por segundo).
     O leitor de tela ouve "5 de 15 segundos", "10 de 15 segundos" e o fim do teste. */
  function desenharDigito(camada, d) {
    if (!d) return;
    const POR_ESFERA = d.segundos / 3;
    const esferas = document.createElement("div");
    esferas.className = "digito-esferas";
    esferas.setAttribute("aria-hidden", "true");
    pos(esferas, { x: d.esferasX - 90, y: d.esferasY });
    const bolas = [0, 1, 2].map(() => {
      const s = document.createElement("span");
      s.className = "esfera";
      esferas.append(s);
      return s;
    });
    const rot = document.createElement("div");
    rot.className = "digito-rotulo";
    rot.setAttribute("aria-hidden", "true");
    pos(rot, { x: d.esferasX - 90, y: d.esferasY + 64, w: 180 });

    const b = document.createElement("button");
    b.type = "button";
    b.className = "digito";
    b.dataset.id = d.id;
    b.disabled = d.desativado;
    b.setAttribute("aria-label", d.rotulo);
    b.append(AV.criar(d.asset, { x: 0, y: 0, w: d.w, h: d.h }, { decorativo: true }));
    pos(b, d);

    const barra = document.createElement("div");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-label", "Tempo pressionando");
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", String(d.segundos));
    barra.className = "so-leitor";

    const anunciar = texto => { document.getElementById("anuncio-palco").textContent = texto; };
    let inicio = null, quadro = null, ultimoMarco = 0;
    const pintar = s => {
      const reduzido = reduzirMovimento.matches;
      bolas.forEach((bola, i) => {
        const dentro = s - i * POR_ESFERA;                 /* segundos já passados nesta esfera */
        const cheia = dentro >= POR_ESFERA;
        const davez = s > 0 && dentro >= 0 && !cheia;
        bola.classList.toggle("cheia", cheia);
        bola.classList.toggle("davez", davez && !reduzido);  /* pisca (1×/s) */
        /* Movimento reduzido: enche em etapas de 1 segundo */
        bola.style.setProperty("--enchimento", reduzido && davez ? `${Math.floor(dentro) / POR_ESFERA * 100}%` : (cheia ? "100%" : "0%"));
      });
      rot.hidden = s <= 0;
      rot.textContent = `${Math.min(Math.floor(s), d.segundos)} s / ${d.segundos} s`;
      barra.setAttribute("aria-valuenow", String(Math.min(Math.floor(s), d.segundos)));
      const marco = Math.floor(s / POR_ESFERA) * POR_ESFERA;   /* 5, 10, 15 */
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
      /* As piscadas começam juntas com o 1º segundo de cada esfera */
      quadro = setInterval(passo, 50);
    };
    const terminar = () => {
      if (inicio == null) return;
      clearInterval(quadro);
      const s = (performance.now() - inicio) / 1000;
      inicio = null;
      pintar(0);
      d.aoSoltar(s);
    };
    b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} comecar(); });
    b.addEventListener("pointerup", terminar);
    b.addEventListener("pointercancel", terminar);
    b.addEventListener("lostpointercapture", terminar);
    b.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); comecar(); } });
    b.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); terminar(); } });
    b.addEventListener("click", e => e.preventDefault());
    b.addEventListener("blur", terminar);

    camada.append(b, esferas, rot, barra);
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

  /* Esc fecha a consulta aberta (o foco volta ao botão que a abriu) */
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && ultimaDescricao && ultimaDescricao.consulta && !document.getElementById("proto-menu").contains(e.target)) J.fecharConsulta();
  });

  /* Painel do caso (à direita da seleção): título em pílula, características com ícone e "Iniciar atendimento" */
  function desenharCaso(camada, c) {
    if (!c) return;
    const el = document.createElement("section");
    el.className = "caso-painel";
    el.setAttribute("aria-labelledby", "caso-titulo");
    el.innerHTML = `<h1 class="caso-titulo" id="caso-titulo">${c.titulo}</h1>`;
    const cartao = document.createElement("div");
    cartao.className = "caso-cartao";
    cartao.innerHTML = `<h2 class="caso-nome">${c.nome}</h2>`;
    if (c.itens.length) {
      const ul = document.createElement("ul");
      ul.className = "caso-lista";
      ul.setAttribute("aria-label", c.rotuloLista);
      c.itens.forEach(it => {
        const li = document.createElement("li");
        const ic = AV.criar(it.icone, null, { decorativo: true });
        ic.className = "asset caso-icone";
        const tx = document.createElement("span");
        tx.textContent = it.texto;
        li.append(ic, tx);
        ul.append(li);
      });
      cartao.append(ul);
    }
    if (c.aviso) cartao.insertAdjacentHTML("beforeend", `<p class="caso-aviso" id="caso-aviso"><span aria-hidden="true">🔒</span> ${c.aviso}</p>`);
    const b = botao(Object.assign({}, c.iniciar, { classe: (c.iniciar.classe || "") + " estatico caso-iniciar" }));
    if (c.aviso) b.setAttribute("aria-describedby", "caso-aviso");
    el.append(cartao, b);
    camada.append(el);
  }

  /* ---------- Camada 3 · HUD ---------- */
  function desenharHud(camada, hud) {
    if (!hud) return;
    const R = PA.roteiro;
    if (hud.titulo) {
      const t = document.createElement("h1");
      t.className = "hud-titulo";
      t.style.margin = "0";
      t.innerHTML = hud.titulo + (hud.subtitulo ? `<small>${hud.subtitulo}</small>` : "");
      camada.append(t);
    }
    /* pause e voltar não ficam aqui: ver controlesFixos(), por cima da sombra da fala */
    if (hud.contador) {
      const c = document.createElement("div");
      c.className = "hud-contador";
      c.setAttribute("role", "status");
      c.textContent = hud.contador;
      camada.append(c);
    }
    if (hud.direita) camada.append(botao(Object.assign({ classe: "branco" }, hud.direita), { x: 1069, y: 57, w: 300, h: 50 }));
    if (hud.info) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hud-info";
      b.dataset.id = "hud-info";
      b.innerHTML = `<span aria-hidden="true">i</span>${R.ui.info}`;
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

  function ficha(f) {
    const el = document.createElement("section");
    el.className = "hud-ficha";
    el.setAttribute("aria-label", f.titulo);
    const h = document.createElement("h2");
    h.textContent = f.titulo;
    const itens = document.createElement("div");
    itens.className = "itens";
    f.itens.forEach((it, i) => {
      const lab = document.createElement("label");
      lab.textContent = it.rotulo;
      const sel = document.createElement("select");
      sel.dataset.id = it.id;
      sel.innerHTML = `<option value="">${f.selecione}</option>` +
        it.opcoes.map((o, j) => `<option value="${j + 1}"${String(it.valor) === String(j + 1) ? " selected" : ""}>${o}</option>`).join("");
      sel.addEventListener("change", () => f.aoMudar(i, sel.value));
      lab.append(sel);
      itens.append(lab);
    });
    const rod = document.createElement("div");
    rod.className = "rodape";
    const st = document.createElement("span");
    st.setAttribute("role", "status");
    st.textContent = f.status;
    rod.append(st, botao(Object.assign({ classe: "branco estatico" }, f.minimizar)), botao(Object.assign({ classe: "destaque estatico" }, f.enviar)));
    el.append(h, itens, rod);
    return el;
  }

  /* ---------- Controles fixos (pause / voltar) ----------
     Ficam na camada 4, POR CIMA da sombra da fala: continuam visíveis e clicáveis durante a fala.
     Opacidade reduzida em repouso e total em hover e foco (tokens). */
  function controlesFixos(hud) {
    if (!hud) return null;
    if (hud.pausar) {
      const b = botao({ id: "hud-pausar", rotulo: "❚❚", rotuloAria: PA.roteiro.pausa.botao, acao: J.pausar });
      b.className = "hud-icone";
      return b;
    }
    if (hud.voltar) {
      const b = PA.componentes.voltar({ id: "hud-voltar", acao: hud.voltar, x: 37, y: 50 });
      b.classList.add("hud-voltar");
      return b;
    }
    return null;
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
      v.className = "painel-veu";
      camada.append(v);
    }
    const el = document.createElement("section");
    el.className = "painel";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", p.titulo);
    pos(el, p);

    if (p.tipo === "gabarito") {
      el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px"><h2>${p.titulo}</h2><span role="status"><b>${p.resumo}</b></span></div>
        <table class="gabarito"><thead><tr><th scope="col">${p.colunas[0]}</th><th scope="col">${p.colunas[1]}</th></tr></thead><tbody>
        ${p.linhas.map(l => `<tr><td class="${l.errou ? "erro" : "certo"}"><span class="marca" aria-label="${l.errou ? "errado" : "certo"}">${l.marca}</span>${l.item}<br><b>${l.seu}</b></td><td>${l.item}<br><b>${l.certo}</b></td></tr>`).join("")}
        </tbody></table>`;
      camada.append(el);
      return;
    }

    const h = document.createElement("h2");
    h.textContent = p.titulo;
    const corpo = document.createElement("div");
    corpo.className = "painel-corpo";

    /* Cabeçalho: com "voltar", o botão Voltar (G06) fica à esquerda e o título no centro */
    if (p.voltar) {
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
    if (p.rolagemAutomatica) {
      el.classList.add("com-rolagem");
      conteudo.classList.add("rolagem");
      conteudo.tabIndex = 0;                     /* dá para focar e rolar com as setas do teclado */
      conteudo.setAttribute("role", "region");
      conteudo.setAttribute("aria-label", p.rolagemAutomatica);
      rolagemAutomatica(conteudo);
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
    ultimaDescricao = d;
    const ativo = document.activeElement;
    const focoAntes = ativo && PA.palco.elemento.contains(ativo) ? ativo.dataset.id : null;

    Object.values(CAM).forEach(c => { c.replaceChildren(); c.inert = false; });

    desenharAssets(CAM.cenario, d.cenario);
    desenharCorredor(d.corredor);
    desenharAssets(CAM.objetos, d.objetos);
    desenharHotspots(CAM.objetos, d.hotspots);
    desenharDigito(CAM.objetos, d.digito);
    desenharHud(CAM.hud, d.hud);

    /* Camada 4: escolhas e painel ficam num grupo; a caixa de diálogo vem por cima */
    const grupo = document.createElement("div");
    grupo.className = "camada";
    grupo.style.position = "absolute";
    desenharEscolhas(grupo, d.escolhas);
    desenharCaso(grupo, d.caso);
    PA.priorizacaoView.desenhar(grupo, d.priorizacao);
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
    const continuar = PA.dialogoView.desenhar(CAM.dialogo, d.dialogo);

    /* A pausa (e a consulta) fica por cima de tudo na camada 4, inclusive do balão de fala */
    if (sobreposto) {
      const grupoPausa = document.createElement("div");
      grupoPausa.className = "camada";
      grupoPausa.style.position = "absolute";
      desenharPainel(grupoPausa, d.painel);
      CAM.dialogo.append(grupoPausa);
    }

    /* Com fala aberta (e sem pausa), o resto da tela espera */
    const pausado = sobreposto;
    if (continuar && !pausado) {
      CAM.cenario.inert = CAM.objetos.inert = CAM.hud.inert = true;
      if (!d.escolhasDuranteFala) grupo.inert = true;
    }
    if (fixo && (sobreposto || (d.painel && !d.painel.semVeu))) fixo.inert = true;   /* com pausa, consulta ou painel modal, espera */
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

    PA.telaView.depoisDeDesenhar.forEach(f => f(d));
  }

  return { desenhar, depoisDeDesenhar: [] };
})();
