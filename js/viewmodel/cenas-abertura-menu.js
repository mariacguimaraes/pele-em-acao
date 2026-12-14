/*
  js/viewmodel/cenas-abertura-menu.js — as cenas da ABERTURA e do MENU.
  Abertura: tela inicial, "Sobre o jogo", falas de boas-vindas.
  Menu: seleção de caso, leito do Sr. João, investigação (opcional) e priorização.
  Cada cena diz o que aparece em cada camada; os textos vêm de js/data/.
  Posições em px do frame 1440×810 do Figma.
*/
(function () {
  const J = PA.jogo, M = PA.modelo, R = PA.roteiro, CN = PA.cenarios;

  /* ---------------- ABERTURA ---------------- */

  J.registrar("inicio", {
    grupo: "Abertura", nome: "Tela inicial",
    montar() {
      const base = CN.quartoAbertura();
      return {
        cenario: base.cenario,
        objetos: [{ asset: "ui_logo", x: 450, y: 111, w: 540, h: 354 }],
        /* Três botões empilhados no centro: o principal em destaque, os outros dois brancos */
        escolhas: [
          { id: "iniciar", rotulo: R.inicio.iniciar, x: 570, y: 509, w: 300, h: 68, classe: "destaque", acao: () => J.ir("abertura-falas") },
          { id: "sobre", rotulo: R.inicio.sobre, x: 570, y: 597, w: 300, h: 56, classe: "branco", acao: () => J.ir("sobre", { foco: "hud-voltar" }) },
          { id: "controles", rotulo: R.inicio.controles, x: 570, y: 673, w: 300, h: 56, classe: "branco", acao: () => J.ir("controles", { foco: "hud-voltar" }) }
        ]
      };
    }
  });

  /* Sobre o jogo: painel maior, texto centralizado. O Voltar fica fora do painel,
     na mesma posição do botão de pausa (hud.voltar). Esc também volta. */
  J.registrar("sobre", {
    grupo: "Abertura", nome: "Sobre o jogo",
    montar() {
      const d = J.montarCena("inicio");
      d.hud = { voltar: () => J.ir("inicio", { foco: "sobre" }) };
      d.painel = {
        tipo: "simples", titulo: R.sobre.titulo, x: 170, y: 60, w: 1100, h: 690, centralizado: true, voltarFora: true, foco: "hud-voltar",
        paragrafos: [
          ...R.sobre.itens.map(([rot, txt]) => `<b>${rot}:</b> ${txt}`),
          `<span class="subtitulo">${R.sobre.creditosTitulo}</span>`,
          ...R.sobre.creditos.map(([rot, txt]) => `<b>${rot}:</b> ${txt}`)
        ],
        rolagemAutomatica: R.sobre.rotuloRolagem   /* L1-03: o texto rola sozinho se passar da área visível */
      };
      return d;
    }
  });

  /* Controles (antes "Configurações"): o mesmo painel de controles da pausa, por cima da tela inicial.
     O Voltar fica na posição do pause, como no Sobre. */
  J.registrar("controles", {
    grupo: "Abertura", nome: "Controles",
    montar() {
      const d = J.montarCena("inicio");
      const voltar = () => J.ir("inicio", { foco: "controles" });
      d.hud = { voltar };
      d.painel = J.painelControles(voltar);
      return d;
    }
  });

  J.registrar("abertura-falas", {
    grupo: "Abertura", nome: "Boas-vindas",
    /* Saída: o balão desce, o fundo inicial fica 1 s à mostra e a transição bola leva à seleção */
    entrar(e, p) { J.falar(R.abertura.falas, () => sairAbertura(p)); },
    montar(e, p) {
      const base = CN.quartoAbertura();
      return {
        cenario: base.cenario,
        objetos: [{ asset: "ui_logo", x: 450, y: 111, w: 540, h: 354 }],
        saidaFala: p.saindo,
        escolhas: p.saindo ? [] : [{ id: "pular", rotulo: R.abertura.pular, x: 1180, y: 40, w: 220, h: 48, classe: "terciario", acao: () => { J.calar(); sairAbertura(p); } }],
        escolhasDuranteFala: true   /* "Pular abertura" funciona mesmo com a fala aberta */
      };
    }
  });

  function sairAbertura(p) {
    if (p.saindo) return;
    J.atualizar({ saindo: true });
    setTimeout(() => { if (J.parametros() === p) PA.transicao(() => J.ir("selecao")); }, 1000 + 250);   /* 250 ms = descida do balão */
  }

  /* ---------------- MENU ---------------- */

  /* Seleção de caso (L1-04/L1-05): um corredor com um quarto por caso.
     p.quarto = em que quarto a câmera está (0 = primeiro). Os dados vêm de js/data/casos.js. */
  J.registrar("selecao", {
    grupo: "Menu", nome: "Seleção do caso clínico",
    entrar(e, p) {
      p.quarto = p.quarto || 0;
      /* Depois da fala, o foco vai para a ação principal ("Iniciar atendimento") */
      if (!p.semFala) J.falar([R.selecao.fala], () => J.atualizar({ foco: "iniciar-atendimento" }));
      else p.foco = "iniciar-atendimento";
    },
    montar(e, p) {
      const S = R.selecao, casos = PA.casos, n = casos.length;
      const q = Math.max(0, Math.min(n - 1, p.quarto || 0));
      const caso = casos[q];
      const irPara = (i, foco) => J.atualizar({ quarto: Math.max(0, Math.min(n - 1, i)), foco });
      const SETA = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="seta-grad-corredor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--btn3d-laranja-topo)"/><stop offset="1" stop-color="var(--btn3d-laranja-fim)"/></linearGradient></defs><path d="M16 8 Q12 6 12 12 V52 Q12 58 16 56 L54 35 Q58 32 54 29 Z" fill="url(#seta-grad-corredor)"/><path d="M17 13 L49 31" stroke="var(--btn3d-laranja-brilho)" stroke-width="3" stroke-linecap="round" opacity=".9"/></svg>';

      return {
        cenario: [],
        corredor: {
          atual: q, total: n, larguraQuarto: CN.LARGURA_QUARTO,
          camadas: CN.corredor(casos),
          anuncio: S.anuncio(q + 1, n, caso),
          irPara
        },
        hud: { voltar: () => J.ir("inicio", { foco: "iniciar" }) },
        escolhas: [
          /* Seta laranja grande entre a porta e o painel: próximo quarto */
          ...(q < n - 1 ? [{ id: "corredor-proximo", rotulo: SETA, rotuloAria: S.proximo, classe: "seta-corredor", x: 556, y: 360, w: 140, h: 140,
            acao: () => irPara(q + 1, q + 1 === n - 1 ? "corredor-anterior" : "corredor-proximo") }] : []),
          /* A partir do 2º quarto: seta para voltar (a mesma seta, espelhada) */
          ...(q > 0 ? [{ id: "corredor-anterior", rotulo: SETA, rotuloAria: S.anterior, classe: "seta-corredor espelhada", x: 20, y: 380, w: 110, h: 110,
            acao: () => irPara(q - 1, q - 1 === 0 ? "corredor-proximo" : "corredor-anterior") }] : [])
        ],
        caso: {
          titulo: S.titulo,
          nome: caso.nome,
          nomeCompleto: caso.nomeCompleto,
          rotuloLista: S.rotuloLista(caso.nome),
          itens: caso.caracteristicas,
          aviso: caso.disponivel ? null : S.emBreve,
          iniciar: {
            id: "iniciar-atendimento", rotulo: S.iniciar, classe: "primario", desativado: !caso.disponivel,
            acao: caso.disponivel ? () => { M.estado.caso = caso.id; PA.transicao(() => J.ir("leito")); } : null
          }
        }
      };
    }
  });

  J.registrar("leito", {
    grupo: "Introdução ao caso", nome: "Introdução ao paciente",
    entrar() { J.falar(R.leito.falas, () => J.ir("investigacao")); },
    montar() {
      const d = CN.leito();
      d.hud = { pausar: true };   /* nas cenas do jogo fica só o pause (o voltar fica no menu) */
      return d;
    }
  });

  /* Pistas opcionais: posição dos pontos no cenário */
  const PISTAS_LEITO = [
    Object.assign({ k: "bandeja" }, PA.cenarios.noFundo({ x: 395, y: 254, w: 160, h: 72 })),   /* x/y = CENTRO da área: bandeja da cômoda da esquerda (14/12) */
    { k: "fralda", x: PA.cenarios.CENTRO_LEITO, y: 520, w: 180, h: 90 },   /* x/y = CENTRO: fralda do Sr. João centralizado */
    Object.assign({ k: "regua" }, PA.cenarios.noFundo({ x: 688, y: 60, w: 724, h: 84 }))     /* a régua de gases inteira */
  ];

  J.registrar("investigacao", {
    grupo: "Introdução ao caso", nome: "Investigação clínica",
    /* Tempo da investigação: só registro (quanto tempo a pessoa levou investigando), sem efeito no jogo (C14, 13/12) */
    entrar(e) { if (e.investigacao.inicio == null) e.investigacao.inicio = performance.now(); },
    montar(e) {
      const I = R.investigacao, vistos = e.investigacao.vistos;
      const d = CN.leito();
      d.hotspots = PISTAS_LEITO.map(p => ({
        id: "pista-" + p.k, forma: "area", x: p.x, y: p.y, w: p.w, h: p.h,
        rotulo: I.pistas[p.k].rotulo, visto: vistos.includes(p.k),
        acao: () => {
          if (!vistos.includes(p.k)) vistos.push(p.k);
          /* Viu todas as pistas: o botão "Encerrar investigação" some e o jogo segue sozinho depois da fala */
          const todas = vistos.length === PISTAS_LEITO.length;
          J.falar([{ quem: "narrador", texto: I.pistas[p.k].texto }], todas ? () => J.ir("investigacao-fim") : undefined);
        }
      }));
      if (!vistos.length) d.toast = I.dica;
      d.investigacao = true;   /* layout próprio: título embaixo e toast maior (14/12) */
      d.hud = {
        pausar: true,
        contador: I.contador(vistos.length, PISTAS_LEITO.length),
        /* Mesmo estilo do "Pular abertura" (terciário). Some quando todas as pistas já foram vistas. */
        direita: vistos.length < PISTAS_LEITO.length
          ? { id: "encerrar", rotulo: I.encerrar, classe: "revela-bege", acao: () => J.ir("investigacao-fim"),
              pos: { x: 1100, y: 721, w: 300, h: 52 } }   /* embaixo, ao lado do título, no canto direito (14/12) */ : null
      };
      return d;
    }
  });

  /* Transição depois da investigação: cartão "Avaliação concluída" + Continuar embaixo */
  J.registrar("investigacao-fim", {
    grupo: "Introdução ao caso", nome: "Avaliação concluída",
    /* "Avaliação concluída" no balão de status (texto centralizado + seta de avançar) */
    entrar(e) {
      const I = e.investigacao;
      if (I.inicio != null && I.segundos == null) I.segundos = Math.round((performance.now() - I.inicio) / 1000);
      J.falar([{ quem: "narrador", texto: R.investigacao.concluida }], () => PA.transicao(() => J.ir("priorizacao")));
    },
    montar() {
      const d = CN.leito();
      d.hud = { pausar: true };
      return d;
    }
  });

  /* ---------------- PRIORIZAÇÃO ----------------
     Como na primeira versão (os quadradinhos), agora em formato de lista:
     a pessoa clica em UMA ação (a linha inteira é o botão) e confirma com "Iniciar procedimento".
     Cada escolha entra na ordem de prioridade (M.registrarPrioridade). Ao terminar o bloco,
     o jogo volta para esta lista; as ações já feitas ficam indisponíveis. */
  const EXIBICAO = ["b3", "b2", "b4", "b1"];   /* ordem embaralhada de propósito, como na main */

  function iniciarBloco(b) {
    M.registrarPrioridade(b);
    if (b === "b1") return PA.transicao(() => J.ir("b1-intro"));
    if (b === "b2") return PA.transicao(() => J.ir("b2-intro"));
    if (b === "b3") return PA.transicao(() => J.ir("b3-intro"));
    if (b === "b4") return PA.transicao(() => J.ir("b4-intro"));
  }

  J.registrar("priorizacao", {
    grupo: "Introdução ao caso", nome: "Priorização das ações assistenciais",
    entrar(e, p) {
      if (M.todosFeitos()) J.ir("relatorio-abertura");   /* os 4 blocos feitos → Tela Final */
      else if (!e.ordem.length && !p.semFala) J.falar([R.priorizacao.fala]);
    },
    montar(e, p) {
      const P = R.priorizacao;
      const d = CN.leito();
      d.objetos.push({ asset: null, veu: true, x: 0, y: 0, w: 1440, h: 810 });
      d.hud = { titulo: P.titulo, subtitulo: P.instrucao, pausar: true };
      d.priorizacao = {
        textos: P,
        acoes: EXIBICAO.map(b => ({ id: b, rotulo: R.blocos[b], selecionada: p.sel === b, indisponivel: !!e.feito[b] })),
        escolher: b => J.atualizar({ sel: b, foco: "acao-" + b })
      };
      d.escolhas = [{
        id: "iniciar-acao", rotulo: P.iniciar, x: 520, y: 620, w: 400, h: 60,   /* 18 px abaixo da lista (ver .prior no CSS) */
        classe: "primario", desativado: !p.sel || e.feito[p.sel], acao: () => iniciarBloco(p.sel)
      }];
      return d;
    }
  });
})();
