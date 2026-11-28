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
    entrar() { J.falar(R.abertura.falas, () => J.ir("selecao")); },
    montar() {
      const base = CN.quartoAbertura();
      return {
        cenario: base.cenario,
        objetos: [{ asset: "ui_logo", x: 370, y: 190, w: 700, h: 150 }],
        escolhas: [{ id: "pular", rotulo: R.abertura.pular, x: 1180, y: 40, w: 220, h: 48, classe: "terciario", acao: () => J.ir("selecao") }],
        escolhasDuranteFala: true   /* "Pular abertura" funciona mesmo com a fala aberta */
      };
    }
  });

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
          rotuloLista: S.rotuloLista(caso.nome),
          itens: caso.caracteristicas,
          aviso: caso.disponivel ? null : S.emBreve,
          iniciar: {
            id: "iniciar-atendimento", rotulo: S.iniciar, classe: "primario", desativado: !caso.disponivel,
            acao: caso.disponivel ? () => { M.estado.caso = caso.id; J.ir("leito"); } : null
          }
        }
      };
    }
  });

  J.registrar("leito", {
    grupo: "Menu", nome: "Leito do Sr. João (4 falas)",
    entrar() { J.falar(R.leito.falas, () => J.ir("investigacao")); },
    montar() {
      const d = CN.leito();
      d.hud = { pausar: true };   /* nas cenas do jogo fica só o pause (o voltar fica no menu) */
      return d;
    }
  });

  /* Pistas opcionais: posição dos pontos no cenário */
  const PISTAS_LEITO = [
    { k: "bandeja", x: 1285, y: 365, w: 190, h: 90 },
    { k: "fralda", x: 720, y: 450, w: 130, h: 80 },
    { k: "regua", x: 720, y: 83, w: 300, h: 60 }
  ];

  J.registrar("investigacao", {
    grupo: "Menu", nome: "Investigação clínica (opcional)",
    montar(e) {
      const I = R.investigacao, vistos = e.investigacao.vistos;
      const d = CN.leito();
      d.hotspots = PISTAS_LEITO.map(p => ({
        id: "pista-" + p.k, x: p.x, y: p.y, w: p.w, h: p.h,
        rotulo: I.pistas[p.k].rotulo, visto: vistos.includes(p.k),
        acao: () => {
          if (!vistos.includes(p.k)) vistos.push(p.k);
          J.falar([{ quem: "narrador", texto: I.pistas[p.k].texto }]);
        }
      }));
      d.hud = {
        pausar: true,
        contador: I.contador(vistos.length, PISTAS_LEITO.length),
        direita: { id: "encerrar", rotulo: I.encerrar, acao: () => J.ir("priorizacao") }
      };
      return d;
    }
  });

  /* ---------------- PRIORIZAÇÃO ----------------
     A lista de ações aparece em 3 variantes de tela, escolhidas por ?prior=a|b|c na URL
     ou no menu do protótipo (PA.dev.priorizacao). As 3 entregam a MESMA resposta ao Model:
     { b1: n, b2: n, b3: n, b4: n } (1 = mais prioritária) → M.definirPrioridades().
     Depois de confirmar, o jogo segue a ordem: Bloco 1 abre; os outros (ainda não migrados) são avisados. */
  const EXIBICAO = ["b3", "b2", "b4", "b1"];   /* ordem embaralhada de propósito, como na main */
  const variante = () => (["a", "b", "c"].includes(PA.dev && PA.dev.priorizacao) ? PA.dev.priorizacao : "a");

  function valoresIniciais(v) {
    if (v === "b") return Object.fromEntries(EXIBICAO.map((b, i) => [b, i + 1]));   /* ranking já começa completo */
    return Object.fromEntries(EXIBICAO.map(b => [b, null]));
  }
  function podeConfirmar(v, valores) {
    const vals = EXIBICAO.map(b => valores[b]);
    if (v === "c") return [1, 2, 3].every(n => vals.includes(n));
    return vals.every(x => x != null);
  }
  function respostaFinal(v, valores) {
    /* Na variante C, a ação sem ficha fica por último (4) */
    return Object.fromEntries(EXIBICAO.map(b => [b, valores[b] != null ? valores[b] : 4]));
  }

  function seguirOrdem() {
    const e = M.estado, P = R.priorizacao;
    const prox = e.ordem.find(b => !e.feito[b]);
    if (!prox) return J.falar([P.todosFeitos], () => { M.reiniciar(); J.ir("inicio"); });
    if (prox === "b1") return J.ir("b1-intro");
    /* Blocos 2–4 ainda não foram migrados: aviso do protótipo e segue para o próximo */
    J.falar([P.foraDoEscopo(R.blocos[prox])], () => { M.marcarFeito(prox); seguirOrdem(); });
  }

  J.registrar("priorizacao", {
    grupo: "Menu", nome: "Priorização (lista · variantes A/B/C)",
    entrar(e, p) {
      p.variante = variante();
      p.valores = e.prioridades ? Object.assign({}, e.prioridades) : valoresIniciais(p.variante);
      if (e.prioridades) seguirOrdem();
      else if (!p.semFala) J.falar([R.priorizacao.fala]);
    },
    montar(e, p) {
      const P = R.priorizacao, v = p.variante, valores = p.valores, travado = !!e.prioridades;
      const d = CN.leito();
      d.objetos.push({ asset: null, veu: true, x: 0, y: 0, w: 1440, h: 810 });
      d.hud = { titulo: P.titulo, subtitulo: travado ? "" : P.instrucao[v], pausar: true };
      const mudar = novo => J.atualizar({ valores: Object.assign({}, valores, novo) });
      d.priorizacao = {
        variante: v, travado,
        acoes: EXIBICAO.map(b => ({ id: b, rotulo: R.blocos[b], valor: valores[b], feito: e.feito[b] })),
        niveis: P.niveis, textos: P,
        fichaSelecionada: p.fichaSel || null,
        /* A e C: dar um valor a uma ação. Na C a ficha é única: sai de onde estava. */
        definir: (acao, n) => {
          const novo = { [acao]: n };
          if (v === "c" && n != null) EXIBICAO.forEach(b => { if (b !== acao && valores[b] === n) novo[b] = null; });
          J.atualizar({ valores: Object.assign({}, valores, novo), fichaSel: null, foco: v === "c" ? "slot-" + acao : undefined });
        },
        selecionarFicha: n => J.atualizar({ fichaSel: p.fichaSel === n ? null : n }),
        /* B: mover no ranking (setas ou arrastar) */
        moverPara: (acao, pos) => {
          const lista = EXIBICAO.slice().sort((x, y) => valores[x] - valores[y]).filter(b => b !== acao);
          lista.splice(Math.max(0, Math.min(lista.length, pos - 1)), 0, acao);
          mudar(Object.fromEntries(lista.map((b, i) => [b, i + 1])));
        }
      };
      if (!travado) d.escolhas = [{
        id: "confirmar-prioridades", rotulo: P.confirmar, x: 520, y: 572, w: 400, h: 60,
        classe: "primario", desativado: !podeConfirmar(v, valores),
        acao: () => { M.definirPrioridades(respostaFinal(v, valores), EXIBICAO); J.atualizar({}); seguirOrdem(); }
      }];
      return d;
    }
  });
})();
