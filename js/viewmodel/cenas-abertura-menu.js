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
        objetos: [{ asset: "ui_logo", x: 370, y: 190, w: 700, h: 150 }],
        /* Três botões empilhados no centro: o principal em destaque, os outros dois brancos */
        escolhas: [
          { id: "iniciar", rotulo: R.inicio.iniciar, x: 570, y: 400, w: 300, h: 68, classe: "destaque", acao: () => J.ir("abertura-falas") },
          { id: "sobre", rotulo: R.inicio.sobre, x: 570, y: 488, w: 300, h: 56, classe: "branco", acao: () => J.ir("sobre") },
          { id: "configuracoes", rotulo: R.inicio.configuracoes, x: 570, y: 564, w: 300, h: 56, classe: "branco", acao: () => J.ir("configuracoes") }
        ]
      };
    }
  });

  J.registrar("sobre", {
    grupo: "Abertura", nome: "Sobre o jogo",
    montar() {
      const d = J.montarCena("inicio");
      d.painel = {
        tipo: "simples", titulo: R.sobre.titulo, x: 220, y: 90, w: 1000, h: 500,
        voltar: () => J.ir("inicio", { foco: "sobre" }),   /* sem "Fechar": o Voltar (G06) fica à esquerda do título */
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

  /* Configurações (G08): o painel é um componente do sistema (PA.jogo.painelConfiguracoes),
     o mesmo que a pausa abre. Aqui ele aparece por cima da tela inicial. */
  J.registrar("configuracoes", {
    grupo: "Abertura", nome: "Configurações",
    montar() {
      const d = J.montarCena("inicio");
      d.painel = J.painelConfiguracoes(() => J.ir("inicio", { foco: "configuracoes" }));
      return d;
    }
  });

  J.registrar("abertura-falas", {
    grupo: "Abertura", nome: "Boas-vindas (3 falas)",
    /* Saída: o balão desce, o fundo inicial fica 1 s à mostra e a transição bola leva à seleção */
    entrar(e, p) { J.falar(R.abertura.falas, () => sairAbertura(p)); },
    montar(e, p) {
      const base = CN.quartoAbertura();
      return {
        cenario: base.cenario,
        objetos: [{ asset: "ui_logo", x: 370, y: 190, w: 700, h: 150 }],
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
    grupo: "Menu", nome: "Seleção de caso (corredor)",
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
      const SETA = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M6 24h28V10l24 22-24 22V40H6z" fill="var(--cor-acao)" stroke="var(--cor-texto)" stroke-width="3" stroke-linejoin="round"/></svg>';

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
    grupo: "Menu", nome: "Leito do Sr. João (4 falas)",
    entrar() { J.falar(R.leito.falas, () => J.ir("investigacao")); },
    montar() {
      const d = leitoCentrado();
      d.hud = { pausar: true };   /* nas cenas do jogo fica só o pause (o voltar fica no menu) */
      return d;
    }
  });

  /* Sr. João centralizado na cama (14/12): o centro da cama no fundo é x ≈ 691 (medido no print), não 720.
     Só nas cenas do menu; os blocos ainda usam a posição antiga porque as pistas do corpo dependem dela. */
  const leitoCentrado = () => {
    const d = CN.leito(), j = d.objetos.find(o => o.asset === "per_joao_dorsal");
    if (j) j.x = 691 - j.w / 2;
    return d;
  };

  /* Pistas opcionais: posição dos pontos no cenário */
  const PISTAS_LEITO = [
    { k: "bandeja", x: 395, y: 254, w: 160, h: 72 },   /* x/y = CENTRO da área: bandeja da cômoda da esquerda (14/12) */
    { k: "fralda", x: 691, y: 520, w: 180, h: 90 },   /* x/y = CENTRO: fralda do Sr. João centralizado */
    { k: "regua", x: 688, y: 60, w: 724, h: 84 }      /* a régua de gases inteira */
  ];

  J.registrar("investigacao", {
    grupo: "Menu", nome: "Investigação clínica (opcional)",
    /* Tempo da investigação: só registro (quanto tempo a pessoa levou investigando), sem efeito no jogo (C14, 13/12) */
    entrar(e) { if (e.investigacao.inicio == null) e.investigacao.inicio = performance.now(); },
    montar(e) {
      const I = R.investigacao, vistos = e.investigacao.vistos;
      const d = leitoCentrado();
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
          ? { id: "encerrar", rotulo: I.encerrar, classe: "terciario", acao: () => J.ir("investigacao-fim") } : null
      };
      return d;
    }
  });

  /* Transição depois da investigação: cartão "Avaliação concluída" + Continuar embaixo */
  J.registrar("investigacao-fim", {
    grupo: "Menu", nome: "Transição · Avaliação concluída",
    /* "Avaliação concluída" no balão de status (texto centralizado + seta de avançar) */
    entrar(e) {
      const I = e.investigacao;
      if (I.inicio != null && I.segundos == null) I.segundos = Math.round((performance.now() - I.inicio) / 1000);
      J.falar([{ quem: "narrador", texto: R.investigacao.concluida }], () => PA.transicao(() => J.ir("priorizacao")));
    },
    montar() {
      const d = leitoCentrado();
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
    grupo: "Menu", nome: "Priorização (lista de ações)",
    entrar(e, p) {
      if (M.todosFeitos()) J.ir("relatorio-abertura");   /* os 4 blocos feitos → Tela Final */
      else if (!e.ordem.length && !p.semFala) J.falar([R.priorizacao.fala]);
    },
    montar(e, p) {
      const P = R.priorizacao;
      const d = leitoCentrado();
      d.objetos.push({ asset: null, veu: true, x: 0, y: 0, w: 1440, h: 810 });
      d.hud = { titulo: P.titulo, subtitulo: P.instrucao, pausar: true };
      d.priorizacao = {
        textos: P,
        acoes: EXIBICAO.map(b => ({ id: b, rotulo: R.blocos[b], selecionada: p.sel === b, indisponivel: !!e.feito[b] })),
        escolher: b => J.atualizar({ sel: b, foco: "acao-" + b })
      };
      d.escolhas = [{
        id: "iniciar-acao", rotulo: P.iniciar, x: 520, y: 618, w: 400, h: 60,   /* 24 px abaixo da lista (ver .prior no CSS) */
        classe: "primario", desativado: !p.sel || e.feito[p.sel], acao: () => iniciarBloco(p.sel)
      }];
      return d;
    }
  });
})();
