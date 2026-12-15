/*
  js/viewmodel/cenas-bloco3.js — as cenas do BLOCO 3 ("Limpar e proteger a pele").
  Fluxo (decisões de 13/12):
    b3-intro (fala de entrada: com ou sem o Bloco 2 feito)
    → b3-fralda (arrastar a fralda suja até o Lixo Infectante)
    → b3-higiene (região sacral e depois virilha; cada uma: Limpar → Secar → Creme; "Finalizar etapa")
    → b3-fralda-limpa (arrastar a fralda limpa até o Sr. João) → falas de fechamento → priorização.
  O Sr. João fica sempre em decúbito lateral esquerdo a 30°. As regras ficam em js/model/regras-bloco3.js.
*/
(function () {
  const J = PA.jogo, M = PA.modelo, R3 = PA.regrasBloco3, CN = PA.cenarios;
  const T = () => PA.roteiro.bloco3;

  /* Posições (px do frame 1440×810). Áreas: x,y = centro (como os hotspots). */
  const AREA = {
    fralda: { x: PA.cenarios.CENTRO_LEITO, y: 480, w: 230, h: 170 },
    joao: { x: PA.cenarios.CENTRO_LEITO, y: 465, w: 300, h: 640 },
    lixo: { x: 88, y: 672, w: 128, h: 232 }   /* = obj_lixeira do quarto (canto inferior esquerdo) */
  };
  /* Close da higiene: a região ocupa a maior parte da tela (abaixo da barra de etapas, acima do dock) */
  const CLOSE = { x: 720, y: 470, w: 960, h: 540 };
  /* Com a ficha do inventário aberta (à direita), o close vai para a esquerda e encolhe um pouco:
     a pele e a ficha ficam visíveis ao mesmo tempo */
  const CLOSE_COM_FICHA = { x: 490, y: 470, w: 820, h: 462 };
  const areaClose = p => p.inv ? CLOSE_COM_FICHA : CLOSE;
  const canto = a => ({ x: a.x - a.w / 2, y: a.y - a.h / 2, w: a.w, h: a.h });

  const hudBloco = (info, extra = {}) => Object.assign({ titulo: T().titulo, pausar: true, info, tomEmPilula: true }, extra);

  /* Leito com o Sr. João (imagem conforme a fase), a imagem da região em higiene e o Lixo Infectante fixo */
  function leito() {
    const d = CN.leito({ lixeira: true });
    const joao = d.objetos.find(o => o.asset.startsWith("per_joao_dorsal"));
    /* A arte do Bloco 3 é horizontal: gira 90° para ficar na direção da maca (cabeça na cabeceira) */
    Object.assign(joao, { asset: R3.imagemJoao(), x: PA.cenarios.CENTRO_LEITO - 350, y: 520 - 150, w: 700, h: 300, rotacao: 90 });
    return d;
  }

  /* Close da região em higiene (14/12): o Sr. João na vertical (girado 90°) e com zoom grande,
     de modo que a região (sacral ou virilha) fique no centro do close. Sem lixo nesta cena.
     FOCO = onde fica a região na arte original (fração da largura e da altura) e o comprimento exibido. */
  const FOCO = { sacral: { fx: 0.455, fy: 0.63, L: 2600, ar: 4046 / 1161 }, virilha: { fx: 0.465, fy: 0.5, L: 2600, ar: 4043 / 1494 } };
  /* Área de movimentação (esfregar): só a região, um pouco acima do cóccix até o início do glúteo */
  const AREA_FOCO = { w: 420, h: 360 };   /* 14/12: cobre os glúteos e a região sacral, centrada no close */
  const areaEsfregar = p => { const c = areaClose(p); return { x: c.x, y: c.y, w: AREA_FOCO.w, h: AREA_FOCO.h }; };
  function close(p) {
    const f = FOCO[M.estado.bloco3.regiao] || FOCO.sacral, alvo = areaClose(p);
    const L = f.L, H = L / f.ar, dx = (f.fx - 0.5) * L, dy = (f.fy - 0.5) * H;
    /* giro de 90° no sentido horário: (dx, dy) → (−dy, dx) */
    const cx = alvo.x + dy, cy = alvo.y - dx;
    return {
      cenario: [CN.cheio("bg_higiene_close")],
      /* Duas camadas no mesmo lugar: "antes" embaixo e "depois" por cima, com opacidade = progresso da etapa */
      objetos: (() => {
        const c = R3.camadasRegiao(); if (!c) return [];
        const base = { x: cx - L / 2, y: cy - H / 2, w: L, h: H, rotacao: 90,
          animacao: p.inv && performance.now() - (p.invAbriuEm || 0) < 400 ? "deslizar-esquerda" : null };
        const lista = [Object.assign({ asset: c.base }, base)];
        if (c.topo) lista.push(Object.assign({ asset: c.topo, opacidade: c.opacidade, decorativo: true }, base));
        return lista;
      })()
    };
  }

  /* Dock inferior, no centro: só o Inventário (o lixo fica fixo na tela) */
  function dock(p, ativo, foco) {
    return [{ id: "b3-inventario", icone: PA.icone("inventario"), rotulo: T().inventario, ativo: !!p.inv, desativado: !ativo,
      acao: () => J.atualizar({ inv: true, invAbriuEm: performance.now(), foco }) }];
  }

  /* Ficha do inventário (mesmo componente do Bloco 2), com as duas abas clicáveis */
  function inventario(p, soltar) {
    const X = T(), B2 = PA.roteiro.bloco2, aba = p.aba || "higiene";
    const itens = aba === "higiene"
      ? Object.entries(X.itens).map(([k, it]) => {
          const bloq = !R3.liberado(k);
          const aria = k === "pelicula" ? X.peliculaAria : bloq ? X.travadoAria(it.rotulo) : it.rotulo + (p.item === k ? " (em uso)" : "");
          return { k, rotulo: it.rotulo, asset: it.asset, bloqueado: bloq, rotuloAria: aria };
        })
      : Object.entries(B2.itens).map(([k, it]) => ({ k, rotulo: it.rotulo, asset: it.asset, bloqueado: !!it.bloqueado,
          rotuloAria: it.bloqueado ? B2.bloqueadoAria(it.rotulo) : it.rotulo + (p.item === k ? " (em uso)" : "") }));
    return {
      titulo: X.inventario, aba: X.inventario, abas: X.abas, abaAtiva: aba,
      soClique: true,   /* sem arrastar: clicar equipa o item (decisão de 13/12, 3ª rodada) */
      trocarAba: id => J.atualizar({ aba: id, foco: "aba-" + id }),
      itens: itens.map(it => ({
        id: "item-" + it.k, chave: it.k, rotulo: it.rotulo, asset: it.asset, bloqueado: it.bloqueado, rotuloAria: it.rotuloAria,
        selecionado: p.item === it.k,
        /* Clicar equipa o item (a ficha continua aberta; o ícone passa a seguir o cursor); clicar de novo desequipa */
        escolher: () => p.item === it.k
          ? J.atualizar({ item: null, foco: "item-" + it.k })
          : J.atualizar({ item: it.k, foco: p.alvoTeclado }),
        soltar: destino => soltar(destino, it.k)
      })),
      fechar: () => J.atualizar({ inv: false, foco: "b3-inventario" })
    };
  }

  const rotuloItem = k => (T().itens[k] || PA.roteiro.bloco2.itens[k] || { rotulo: k }).rotulo;

  /* ---------- Intro ---------- */
  J.registrar("b3-intro", {
    grupo: PA.roteiro.blocos.b3, nome: "Introdução",
    entrar() {
      const X = T();
      J.falar(R3.entrada() === "pos-bloco2" ? X.intro : X.introSemBloco2, () => J.ir("b3-fralda"));
    },
    montar() { const d = leito(); d.hud = hudBloco(); return d; }
  });

  /* Troca a imagem do Sr. João na tela sem redesenhar a cena (usado durante o arraste da fralda) */
  function trocarJoao(de, para) {
    const el = document.querySelector(`.asset[data-asset="${de}"]`);
    if (!el) return;
    const novo = PA.assetsView.criar(para, null);
    el.dataset.asset = para;
    if (novo.getAttribute("aria-label")) el.setAttribute("aria-label", novo.getAttribute("aria-label"));
    el.replaceChildren(...novo.childNodes);
    /* Se a imagem ainda estiver carregando, o "novo" recebe a imagem depois: copia quando chegar */
    if (!el.childNodes.length) new MutationObserver((m, obs) => { if (novo.childNodes.length) { el.replaceChildren(...novo.childNodes); obs.disconnect(); } }).observe(novo, { childList: true });
  }

  /* ---------- 1. Fralda suja → Lixo Infectante ---------- */
  J.registrar("b3-fralda", {
    grupo: PA.roteiro.blocos.b3, nome: "Fralda suja no lixo",
    entrar(e, p) {
      p.foco = "b3-fralda-suja";
    },
    montar(e, p) {
      const X = T(), d = leito();
      const descartar = () => {
        R3.descartarFralda();
        J.falar(X.fraldaDescartada, () => J.ir("b3-higiene", { foco: "b3-inventario" }));
      };
      d.hotspots = [
        Object.assign({ id: "b3-fralda-suja", forma: "area", semFundo: true, semVeu: true, rotulo: X.fraldaAria(p.fraldaSel), visto: !!p.fraldaSel,
          acao: () => J.atualizar({ fraldaSel: !p.fraldaSel, foco: p.fraldaSel ? "b3-fralda-suja" : "b3-lixo" }),
          arrastar: { rotulo: X.fraldaSuja, asset: "inv_fralda-suja",
            /* Ao pegar a fralda, o Sr. João já aparece sem fralda e sujo; se soltar fora do lixo, volta a fralda */
            aoIniciar: () => trocarJoao("joa_lateral-esq-30_fralda-suja", "joa_lateral-esq-30_sem-fralda-suja"),
            aoTerminar: destino => { if (destino !== "lixo") trocarJoao("joa_lateral-esq-30_sem-fralda-suja", "joa_lateral-esq-30_fralda-suja"); },
            soltar: destino => { if (destino === "lixo") descartar(); } } }, AREA.fralda),
        Object.assign({ id: "b3-lixo", ponto: "lixo", forma: "area", rotulo: X.lixoAria,
          acao: () => p.fraldaSel ? descartar() : J.falar([X.lixoSemFralda], () => J.atualizar({ foco: "b3-fralda-suja" })) }, AREA.lixo)
      ];
      d.hud = hudBloco(X.infoFralda, { dock: dock(p, false) });
      return d;
    }
  });

  /* ---------- 2. Higiene por região: Limpar → Secar → Creme ---------- */
  J.registrar("b3-higiene", {
    grupo: PA.roteiro.blocos.b3, nome: "Higiene (sacral e virilha)",
    entrar(e, p) {
      p.foco = p.foco || "b3-inventario";
      p.aba = "higiene";
      if (e.bloco3.fase === "fralda") R3.descartarFralda();   /* atalho do menu do protótipo */
    },
    montar(e, p) {
      const X = T(), b = e.bloco3, regiao = X.regioes[b.regiao];
      const pct = () => Math.floor(b.progresso[b.regiao][b.etapa]);
      p.alvoTeclado = "b3-regiao";

      /* Redesenha só quando o progresso muda de faixa (5%), não a cada movimento do mouse */
      const marcar = () => {
        const chave = `${b.regiao}-${b.etapa}-${Math.floor(pct() / 5)}-${R3.estagio()}`;   /* 5%: a transição da arte acompanha */
        if (chave !== p.chaveProgresso) J.atualizar({ chaveProgresso: chave });
      };
      /* Material no lugar: "ok" | recusado (com fala). viaArraste = soltou o item sobre a pele. */
      const validar = (k, viaArraste) => {
        const r = R3.aplicarMaterial(k);
        if (r === "errado") { J.atualizar({ item: null }); J.falar(X.materialErrado[k], () => J.atualizar({ foco: "item-kit", inv: true })); return false; }
        if (r === "outro") { J.atualizar({ item: null }); J.falar(X.outroItem(X.itemCerto[b.etapa]), () => J.atualizar({ inv: true })); return false; }
        if (k === "toalha" && viaArraste) { friccao(); return false; }
        return true;
      };
      const friccao = () => {
        const cobrou = R3.friccao();
        J.atualizar({ chaveProgresso: null });
        if (cobrou) J.falar(X.friccao, () => J.atualizar({ foco: "b3-regiao" }));
      };
      const soltar = (destino, k) => {
        if (destino !== "regiao") return;
        if (validar(k, true)) J.atualizar({ item: k, inv: false, foco: "b3-regiao" });
      };

      const d = close(p);
      d.hotspots = [Object.assign({
          id: "b3-regiao", ponto: "regiao", forma: "area", semFundo: true,   /* 14/12: só o contorno, sem véu branco sobre a pele */
          rotulo: X.regiaoAria(regiao, X.etapas[b.etapa], pct()) + (p.item ? ". " + X.emUso(rotuloItem(p.item)) : ""),
          visto: R3.completa(),
          /* Clique ou Enter: secagem (cada clique seca um pedaço); no teclado, limpar/creme avançam um pedaço */
          acao: ev => {
            if (!p.item) return J.falar([X.selecioneItem], () => J.atualizar({ inv: true, invAbriuEm: performance.now(), foco: "item-kit" }));
            if (!validar(p.item, false)) return;
            const teclado = !ev || ev.detail === 0;
            if (b.etapa === "secar") { R3.secarClique(); return J.atualizar({ chaveProgresso: null, foco: "b3-regiao" }); }
            if (teclado) { R3.passoTeclado(); J.atualizar({ chaveProgresso: null, foco: "b3-regiao" }); }
          },
          /* Mover com o botão pressionado: esfregar (limpar/creme) ou fricção (toalha na secagem) */
          /* Mover o mouse com o clique pressionado sobre a pele: limpa/passa creme.
             Na secagem, só arrastar a toalha PRESSIONADA é fricção; passar por cima não faz nada. */
          esfregar: (dist, vel, pressionado) => {
            if (J.temFala() || !p.item) return;
            if (b.etapa === "secar") { if (pressionado && p.item === "toalha" && !b.escoriacao[b.regiao]) friccao(); return; }
            if (!pressionado) return;   /* limpar e creme: só conta movendo COM o clique pressionado */
            if (!validar(p.item, false)) return;
            if (R3.esfregar(dist, vel) === "rapido") return J.falar(X.rapido, () => J.atualizar({ foco: "b3-regiao" }));
            marcar();
          }
        }, areaEsfregar(p))];

      const ordem = R3.ETAPAS, iAtual = ordem.indexOf(b.etapa);
      const estado = i => i < iAtual ? "feita" : i === iAtual ? "atual" : "afazer";
      d.hud = hudBloco(X.info[b.etapa], {
        centroX: areaClose(p).x,   /* título e etapas alinhados com o close (desloca junto com a ficha aberta) */
        etapas: { rotulo: X.barraEtapas(regiao),
          itens: ordem.map((k, i) => ({ rotulo: X.etapas[k], estado: estado(i), textoEstado: X.estadoEtapa[estado(i)] })) },
        anuncio: X.anuncio(b.etapa, regiao, b.etapa === "secar" ? pct() : Math.floor(pct() / 25) * 25),
        dock: p.inv ? null : dock(p, true, "item-kit"),
        direita: { id: "b3-finalizar", rotulo: R3.ultimaEtapa() ? X.finalizarHigienizacao : X.finalizarEtapa, classe: "destaque",
          /* 14/12: alinhado ao título (mesmo centro em x) e na parte de baixo da tela */
          pos: { x: areaClose(p).x - 170, y: 730, w: 340, h: 56 },
          acao: finalizarEtapa }
      });
      if (p.inv) d.hud.inventario = inventario(p, soltar);
      if (p.item) d.cursorItem = { asset: (X.itens[p.item] || PA.roteiro.bloco2.itens[p.item]).asset, alvo: areaEsfregar(p), sobre: "regiao" };
      return d;

      function finalizarEtapa() {
        const etapaAntes = b.etapa;
        const r = R3.finalizarEtapa();
        if (r === "incompleto") return J.falar(X.incompleto[etapaAntes], () => J.atualizar({ foco: "b3-regiao" }));
        const falas = r === "sem-creme" ? X.semCreme.slice() : [];
        if (b.fase === "fralda-limpa") {
          falas.push(...X.proxima.fraldaLimpa);
          return J.falar(falas, () => J.ir("b3-fralda-limpa", { inv: true, invAbriuEm: performance.now(), aba: "higiene", foco: "item-fraldaLimpa" }));   /* 14/12: já abre com o inventário */
        }
        if (b.etapa === "limpar") falas.push(...X.proxima.virilha);
        else if (b.etapa === "secar") falas.push(...X.proxima.secar, ...X.dicaSecagem);   /* TXT-098 ao começar a secagem */
        else falas.push(...X.proxima.creme);
        J.atualizar({ item: null, chaveProgresso: null });
        J.falar(falas, () => J.atualizar({ foco: "b3-inventario" }));
      }
    }
  });

  /* ---------- 4. Fralda limpa sobre o Sr. João ---------- */
  J.registrar("b3-fralda-limpa", {
    grupo: PA.roteiro.blocos.b3, nome: "Fralda limpa e fechamento",
    entrar(e, p) {
      p.foco = p.foco || "b3-inventario";
      p.aba = "higiene";
      /* Atalho do menu do protótipo: chega aqui com a higiene feita */
      if (e.bloco3.fase === "fralda" || e.bloco3.fase === "higiene") {
        const b = e.bloco3;
        R3.REGIOES.forEach(r => R3.ETAPAS.forEach(t => { b.progresso[r][t] = 100; }));
        b.regiao = "virilha"; b.etapa = "creme"; b.fase = "fralda-limpa";
        b.etapasVistas = R3.ETAPAS.slice();
      }
    },
    montar(e, p) {
      const X = T(), d = leito();
      p.alvoTeclado = "b3-joao";
      const colocar = k => {
        if (k !== "fraldaLimpa") return J.falar(X.outroItem(X.itens.fraldaLimpa.rotulo), () => J.atualizar({ item: null, inv: true }));
        R3.colocarFraldaLimpa();
        J.atualizar({ item: null, inv: false });
        fechar();
      };
      if (e.bloco3.fase === "fralda-limpa") {
        d.hotspots = [Object.assign({ id: "b3-joao", ponto: "joao", forma: "area", rotulo: X.joaoAria,
          semFundo: true, acao: () => p.item ? colocar(p.item) : J.falar([X.selecioneItem], () => J.atualizar({ inv: true, foco: "item-fraldaLimpa" })) }, AREA.joao)];
      }
      d.hud = hudBloco(X.info.fraldaLimpa, {
        dock: p.inv || e.bloco3.fase !== "fralda-limpa" ? null : dock(p, true, "item-fraldaLimpa")
      });
      if (p.inv) d.hud.inventario = inventario(p, (destino, k) => { if (destino === "joao") colocar(k); });
      if (p.item) d.cursorItem = { asset: (X.itens[p.item] || PA.roteiro.bloco2.itens[p.item]).asset, alvo: AREA.joao, sobre: "joao" };
      return d;
    }
  });

  /* 5. Fechamento: TXT-102 (só com creme nas duas regiões) + TXT-105 → priorização */
  function fechar() {
    const X = T(), falas = [];
    if (R3.alivio()) falas.push(X.alivio);
    falas.push(X.fim);
    J.falar(falas, () => { M.marcarFeito("b3"); PA.transicao(() => J.ir("priorizacao")); });
  }
})();
