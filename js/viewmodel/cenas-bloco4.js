/*
  js/viewmodel/cenas-bloco4.js — as cenas do BLOCO 4 ("Cuidar da alimentação e da hidratação").
  Fluxo (decisões de 24/11 e 13/12):
    b4-intro → b4-bandeja (clicar na bandeja)
    → b4-prato (3 áreas do prato para observar + ficha de ingesta sem porcentagem; "Enviar avaliação")
    → b4-escuta (Escuta Ativa no dock, opcional; "Escolher conduta" sem ouvir custa −25)
    → b4-conduta (3 condutas + "Escolher ação")
    → b4-cabeceira (régua da cabeceira; "Oferecer copo d'água"; abaixo de 30º = engasgo, crítico)
    → b4-equipe (clicar no ramal já aciona a equipe) → priorização.
  As regras ficam em js/model/regras-bloco4.js.
*/
(function () {
  const J = PA.jogo, M = PA.modelo, R4 = PA.regrasBloco4, CN = PA.cenarios;
  const T = () => PA.roteiro.bloco4;

  const hudBloco = (titulo, info, extra = {}) => Object.assign({ titulo, pausar: true, info, tomEmPilula: true }, extra);
  /* Seta triangular laranja (mesmo desenho da seta do corredor/leito), girada: −90 = para cima, 90 = para baixo */
  const setaV = graus => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="seta-grad-b4-${graus}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--btn3d-laranja-topo)"/><stop offset="1" stop-color="var(--btn3d-laranja-fim)"/></linearGradient></defs><g transform="rotate(${graus} 32 32)"><path d="M16 8 Q12 6 12 12 V52 Q12 58 16 56 L54 35 Q58 32 54 29 Z" fill="url(#seta-grad-b4-${graus})"/><path d="M17 13 L49 31" stroke="var(--btn3d-laranja-brilho)" stroke-width="3" stroke-linecap="round" opacity=".9"/></g></svg>`;
  const veu = () => ({ asset: null, veu: true, x: 0, y: 0, w: 1440, h: 810 });

  /* Bandeja na mesa de cabeceira direita (mesma posição de js/viewmodel/cenarios.js). x,y = centro */
  const BANDEJA = PA.cenarios.noFundo({ x: 393, y: 252, w: 190, h: 80 });   /* bandeja sobre a cômoda da esquerda (fundo do quarto) */
  /* Close (14/12, rev.): só a bandeja vista de cima (cen_bandeja_default_cima), sem a cômoda; 4 quadrantes.
     A ficha de ingesta fica sobreposta na pasta, colada à direita, como a Escala de Braden. */
  const PRATO = { x: 100, y: 196, w: 660, h: 444 };
  const q = (fx, fy) => ({ x: PRATO.x + fx * PRATO.w, y: PRATO.y + fy * PRATO.h, w: 0.44 * PRATO.w, h: 0.4 * PRATO.h });
  const AREAS = { carne: q(0.27, 0.26), carne2: q(0.74, 0.26), pure: q(0.27, 0.7), gelatina: q(0.74, 0.7) };

  /* ---------- Intro e bandeja ---------- */
  J.registrar("b4-intro", {
    grupo: PA.roteiro.blocos.b4, nome: "Introdução",
    entrar() { J.falar(T().intro, () => J.ir("b4-bandeja", { foco: "b4-bandeja" })); },
    montar() { const d = CN.leito(); d.hud = hudBloco(T().tituloIngesta); return d; }
  });

  J.registrar("b4-bandeja", {
    grupo: PA.roteiro.blocos.b4, nome: "Avaliação da ingesta",
    entrar(e, p) { p.foco = p.foco || "b4-bandeja"; },
    montar() {
      const X = T(), d = CN.leito();
      d.hotspots = [Object.assign({ id: "b4-bandeja", forma: "area", rotulo: X.bandejaAria, acao: () => J.ir("b4-prato", { foco: "b4-area-carne" }) }, BANDEJA)];
      d.hud = hudBloco(X.tituloIngesta, X.infoBandeja);
      return d;
    }
  });

  /* ---------- 1. Prato (3 áreas) + ficha de ingesta ---------- */
  J.registrar("b4-prato", {
    grupo: PA.roteiro.blocos.b4, nome: "Ficha de avaliação da ingesta",
    entrar(e, p) { p.foco = p.foco || "b4-area-carne"; },
    montar(e) {
      const X = T(), b = e.bloco4, d = CN.leito();
      d.objetos.push(veu(), Object.assign({ asset: "cen_bandeja_cima" }, PRATO));
      d.hotspots = R4.AREAS.map(k => Object.assign({
        id: "b4-area-" + k, forma: "area", visto: b.observadas.includes(k),
        rotulo: X.areaAria(X.areas[k].rotulo, b.observadas.includes(k)),
        acao: () => { R4.observar(k); J.falar([X.areas[k].pista], () => J.atualizar({ foco: proximoFoco(b) })); }
      }, AREAS[k]));
      d.hud = hudBloco(X.tituloIngesta, X.infoPrato);
      d.painel = {
        tipo: "pasta", semVeu: true, titulo: X.ficha, semAba: true, instrucao: X.fichaInstrucao,
        opcoes: Object.entries(X.opcoes).map(([k, rotulo]) => ({
          id: "b4-op-" + k, rotulo, marcada: b.marcada === k,
          acao: () => { R4.marcar(k); J.atualizar({ foco: "b4-op-" + k }); }
        })),
        enviar: { id: "b4-enviar", rotulo: X.enviar, desativado: !b.marcada || R4.AREAS.some(k => !b.observadas.includes(k)), acao: enviar }
      };
      return d;

      function enviar() {
        const r = R4.enviarIngesta();
        if (r === "incompleto") return J.falar([X.observeAntes], () => J.atualizar({ foco: proximoFoco(b) }));
        J.falar(r === "certa" ? X.ingestaCerta : X.ingestaErrada,
          () => J.falar(X.escutaIntro, () => J.ir("b4-escuta", { foco: "b4-escuta-ativa" })));
      }
    }
  });
  /* Depois de observar uma área: a próxima não vista, ou a ficha */
  const proximoFoco = b => { const k = R4.AREAS.find(a => !b.observadas.includes(a)); return k ? "b4-area-" + k : "b4-op-excelente"; };

  /* ---------- 2. Escuta ativa (opcional) ---------- */
  J.registrar("b4-escuta", {
    grupo: PA.roteiro.blocos.b4, nome: "Escuta ativa",
    entrar(e, p) { p.foco = p.foco || "b4-escuta-ativa"; },
    montar(e) {
      const X = T(), b = e.bloco4, d = CN.leito();
      d.hud = hudBloco(X.tituloEscuta, X.infoEscuta, {
        dock: [{ id: "b4-escuta-ativa", icone: PA.icone("escuta-ativa"), rotulo: X.escutaAtiva, ativo: b.escutou, desativado: b.escutou,
          acao: () => { R4.ouvir(); J.falar(X.escuta, () => J.ir("b4-conduta", { foco: "b4-conduta-ajuda" })); } }],
      });
      /* 14/12: "Escolher conduta" na base da tela, centralizado no corpo do Sr. João (Sr. João centralizado no palco, x 720) */
      d.escolhas = [{ id: "b4-ir-conduta", rotulo: X.irConduta, classe: "destaque", x: 570, y: 690, w: 300, h: 60,
        acao: () => R4.irParaConduta()
          ? J.falar(X.semEscuta, () => J.ir("b4-conduta", { foco: "b4-conduta-ajuda" }))
          : J.ir("b4-conduta", { foco: "b4-conduta-ajuda" }) }];
      return d;
    }
  });

  /* ---------- 2b. Intervenção direta ---------- */
  J.registrar("b4-conduta", {
    grupo: PA.roteiro.blocos.b4, nome: "Intervenção direta",
    entrar(e, p) { p.foco = p.foco || "b4-conduta-ajuda"; },
    montar(e, p) {
      const X = T(), d = CN.leito();
      d.objetos.push(veu());
      d.hud = hudBloco(X.tituloConduta, null, { subtitulo: X.instrucaoConduta, statusMenor: true });
      /* A ordem na tela não revela a resposta: a certa fica no meio. 14/12: 3 cards em pé, lado a lado, brancos */
      d.escolhas = ["plantao", "ajuda", "meta"].map((k, i) => {
        const c = X.condutas[k];
        return { id: "b4-conduta-" + k, classe: "branco conduta", selecionado: p.sel === k,
          rotulo: `<b>${c.titulo}</b><span>${c.texto}</span>`, rotuloAria: `${c.titulo}: ${c.texto}`,
          x: 150 + i * 390, y: 262, w: 360, h: 360,   /* 14/12 (2): abaixo do banner de status */ acao: () => J.atualizar({ sel: k, foco: "b4-escolher" }) };
      }).concat([{ id: "b4-escolher", rotulo: X.escolherAcao, classe: "primario", x: 570, y: 650, w: 300, h: 60,
        desativado: !p.sel, acao: () => {
          R4.escolherConduta(p.sel);
          J.falar(X.resultado[p.sel], () => J.falar(X.hidratacaoIntro, () => J.ir("b4-cabeceira", { foco: "b4-subir" })));
        } }]);
      return d;
    }
  });

  /* ---------- 3. Hidratação: régua da cabeceira ---------- */
  J.registrar("b4-cabeceira", {
    grupo: PA.roteiro.blocos.b4, nome: "Hidratação",
    entrar(e, p) { p.foco = p.foco || "b4-subir"; },
    montar(e) {
      const X = T(), b = e.bloco4;
      /* 14/12 (rev. 2): close no busto. Área de segurança = da cabeceira até o quadril (x 0–760 da arte de 1400×775,
         altura inteira, cobre a cabeça a 60º). O painel liso recorta o resto da imagem e fica centralizado no palco;
         fundo liso na cor da parede do corredor, recorte com a borda do painel para o foco ficar no Sr. João. */
      const d = { cenario: [],
        objetos: [{ cor: "#e7f1ee", x: 0, y: 0, w: 1440, h: 810 },   /* 14/12: fundo liso na cor da parede do corredor */
          { asset: R4.imagemJoaoCabeceira(), x: 446, y: 236, w: 549, h: 560,
          moldura: { x: 0, y: 0, w: 1011, h: 560 } }] };
      d.hud = hudBloco(X.tituloHidratacao, X.infoCabeceira, { subtitulo: X.subtituloCabeceira,
        inclinacao: { rotulo: X.cabeceira, valor: b.cabeceira, texto: X.cabeceiraValor(b.cabeceira), anuncio: X.cabeceiraAnuncio(b.cabeceira),
          marcas: R4.marcasCabeceira(), origem: "horizontal", x: 226, y: 298,   /* 15/12: perto do Sr. João, centro alinhado às setas */
          ideal: () => false }   /* não revela a faixa segura */
      });
      d.escolhas = [
        /* 14/12: setas triangulares (as mesmas do ângulo do leito e da seleção do caso), para cima e para baixo */
        { id: "b4-subir", rotulo: setaV(-90), rotuloAria: X.subir, x: 1215, y: 260, w: 110, h: 110, classe: "seta-corredor",
          desativado: b.cabeceira >= R4.CABECEIRA.max, acao: () => { R4.subir(); J.atualizar({ foco: b.cabeceira >= R4.CABECEIRA.max ? "b4-descer" : "b4-subir" }); } },
        { id: "b4-descer", rotulo: setaV(90), rotuloAria: X.descer, x: 1215, y: 410, w: 110, h: 110, classe: "seta-corredor",
          desativado: b.cabeceira <= R4.CABECEIRA.min, acao: () => { R4.descer(); J.atualizar({ foco: b.cabeceira <= R4.CABECEIRA.min ? "b4-subir" : "b4-descer" }); } },
        /* Oferecer copo d'água: coluna da direita, abaixo das setas (com o zoom, o leito ocupa a base da tela) */
        { id: "b4-agua", rotulo: X.oferecerAgua, classe: "destaque", x: 1140, y: 700, w: 260, h: 60,
          desativado: !b.cabeceiraSubiu, acao: agua }   /* 15/12: só libera depois que a cabeceira subiu ao menos uma vez; canto inferior direito */
      ];
      return d;

      function agua() {
        const r = R4.oferecerAgua();
        if (r === "engasgo") return J.falar(X.engasgo, () => J.atualizar({ foco: "b4-subir" }));
        J.falar([X.sede, r === "ok" ? X.hidratacaoOk : X.hidratacaoAposEngasgo],
          () => J.falar(X.equipeIntro, () => J.ir("b4-equipe", { foco: "b4-ramal" })));
      }
    }
  });

  /* ---------- 4. Acionar a equipe ---------- */
  J.registrar("b4-equipe", {
    grupo: PA.roteiro.blocos.b4, nome: "Acionar a equipe",
    entrar(e, p) { p.foco = p.foco || "b4-ramal"; },
    montar(e, p) {
      const X = T(), d = CN.leito();
      /* Decisão de 13/12: sem janela. Clicar no ramal já registra o encaminhamento e mostra a fala de fechamento. */
      d.hud = hudBloco(X.tituloEquipe, X.infoRamal, {
        dock: p.acionado ? null : [{ id: "b4-ramal", icone: PA.icone("ajuda-ramal"), rotulo: X.ramal, acao: () => {
          R4.encaminhar();
          J.atualizar({ acionado: true });
          J.falar(X.fim, () => { M.marcarFeito("b4"); PA.transicao(() => J.ir("priorizacao")); });
        } }]
      });
      return d;
    }
  });
})();
