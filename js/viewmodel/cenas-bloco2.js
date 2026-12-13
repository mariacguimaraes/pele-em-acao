/*
  js/viewmodel/cenas-bloco2.js — as cenas do BLOCO 2 ("Mudar a posição e ajustar os apoios").
  Fluxo: intro → virar (pedir ajuda + escolher o lado) → apoios (pegada ombro/quadril → inclinação → inventário e pontos) → priorização.
  As regras (pontuar, cobrar cada erro uma vez) ficam em js/model/regras-bloco2.js.
  Pontos de pegada (P5, aprovado em 13/12): ombro e quadril = uma pegada só, que abre a régua 15º/30º/90º;
  costas, entre os joelhos e panturrilha recebem apoio; calcanhar é o ponto "armadilha".
*/
(function () {
  const J = PA.jogo, M = PA.modelo, R2 = PA.regrasBloco2, CN = PA.cenarios;
  const T = () => PA.roteiro.bloco2;

  /* O dock fica à esquerda (como a ferramenta do Bloco 1) para não cobrir as pernas do Sr. João */
  const hudBloco = (info, extra = {}) => Object.assign({ titulo: T().titulo, pausar: true, info, tomEmPilula: true, dockLado: "esquerda" }, extra);

  /* Leito com o Sr. João na posição atual + o colega, se já foi chamado */
  function leito(e) {
    const d = CN.leito();
    const joao = d.objetos.find(o => o.asset === "per_joao_dorsal");
    joao.asset = R2.imagemJoao();
    if (e.bloco2.ajuda) d.objetos.push({ asset: "per_auxiliar", x: 920, y: 220, w: 140, h: 590 });
    /* Apoios já colocados aparecem sobre o corpo */
    Object.entries(e.bloco2.apoios).forEach(([k, item]) => {
      if (!item) return;
      const [x, y] = PONTOS[k];
      d.objetos.push({ asset: T().itens[item].asset, x: x - 55, y: y - 25, w: 110, h: 50 });
    });
    return d;
  }

  /* Centro de cada ponto de apoio (px do frame 1440×810) */
  const PONTOS = { costas: [640, 330], joelhos: [700, 560], panturrilha: [740, 680], calcanhar: [760, 770] };
  /* Pegada única: ombro + quadril (dois círculos, um alvo só) */
  const PEGADA = [[650, 260, 80, 80], [690, 450, 90, 90]];

  /* ---------- Intro ---------- */
  J.registrar("b2-intro", {
    grupo: "Bloco 2", nome: "Intro",
    entrar() { J.falar(T().intro, () => J.ir("b2-virar")); },
    montar(e) { const d = leito(e); d.hud = hudBloco(); return d; }
  });

  /* ---------- Fase A · pedir ajuda e escolher o lado ---------- */
  J.registrar("b2-virar", {
    grupo: "Bloco 2", nome: "Fase A · Pedir ajuda e virar",
    entrar(e, p) { p.foco = e.bloco2.ajuda ? "virar-esq" : "b2-ajuda"; },
    montar(e, p) {
      const d = leito(e), b = e.bloco2;
      d.hud = hudBloco(T().infoVirar, {
        dock: [{ id: "b2-ajuda", icone: "✋", rotulo: T().pedirAjuda, ativo: b.ajuda, desativado: b.ajuda,
          acao: () => { R2.pedirAjuda(); J.falar([T().ajudaChegou], () => J.atualizar({ foco: "virar-esq" })); } }]
      });
      const virar = lado => {
        const r = R2.virar(lado);
        if (r === "sem-ajuda") return J.falar(T().semAjuda, () => J.atualizar({ foco: "b2-ajuda" }));
        if (r === "fratura") return J.falar(T().fratura, () => J.atualizar({ foco: "virar-esq" }));
        J.falar(T().inventarioIntro, () => PA.transicao(() => J.ir("b2-apoios", { fase: "pegada" })));
      };
      /* Mesmas posições do protótipo anterior: esquerda à esquerda da tela, direita à direita */
      d.escolhas = [
        { id: "virar-esq", rotulo: "↶<br><small>" + T().virarEsquerda + "</small>", rotuloAria: T().virarEsquerda, x: 340, y: 330, w: 180, h: 120, classe: "branco", acao: () => virar("esq") },
        { id: "virar-dir", rotulo: "↷<br><small>" + T().virarDireita + "</small>", rotuloAria: T().virarDireita, x: 920, y: 330, w: 180, h: 120, classe: "branco", acao: () => virar("dir") }
      ];
      return d;
    }
  });

  /* ---------- Fase C · pegada, inclinação e apoios ----------
     fase "pegada"  → só o alvo ombro/quadril
     fase "regua"   → régua 15º / 30º / 90º
     fase "apoios"  → inventário + pontos do corpo + "Finalizar reposição" */
  J.registrar("b2-apoios", {
    grupo: "Bloco 2", nome: "Fase C · Inclinação e apoios",
    entrar(e, p) {
      if (!p.fase) p.fase = e.bloco2.angulo === 30 ? "apoios" : "pegada";
      p.foco = p.fase === "apoios" ? "b2-inventario" : "b2-pegada";
    },
    montar(e, p) {
      const d = leito(e), b = e.bloco2, X = T();

      if (p.fase === "pegada" || p.fase === "regua") {
        d.hotspots = [{
          id: "b2-pegada", partes: PEGADA.map(([x, y, w, h]) => ({ x, y, w, h })),
          rotulo: X.pegadaAria, visto: p.fase === "regua",
          acao: () => J.atualizar({ fase: "regua", foco: "angulo-15" })
        }];
        d.hud = hudBloco(X.infoPegada, p.fase === "regua" ? { subtitulo: X.reguaTitulo } : {});
        if (p.fase === "regua") {
          /* Régua de inclinação (H03): 3 alvos. Teclado: Tab entre eles, Enter escolhe. */
          d.escolhas = X.angulos.map((g, i) => ({
            id: "angulo-" + g, rotulo: X.anguloRotulo(g), rotuloAria: X.anguloAria(g),
            x: 1080, y: 230 + i * 100, w: 220, h: 76, classe: "branco", selecionado: b.angulo === g,
            acao: () => {
              const r = R2.inclinar(g);
              if (r === "ok") return J.falar(X.angulo30, () => J.atualizar({ fase: "apoios", inv: true, foco: "item-travesseiro" }));
              J.falar(g === 90 ? X.angulo90 : X.angulo15, () => J.atualizar({ fase: "regua", foco: "angulo-30" }));
            }
          }));
        }
        return d;
      }

      /* fase "apoios" */
      const usar = ponto => {
        if (!p.item) return J.falar([X.selecioneItem], () => J.atualizar({ inv: true, foco: "item-travesseiro" }));
        const r = R2.colocar(ponto, p.item);
        if (r === "calcanhar") return J.falar(X.calcanhar, () => J.atualizar({ foco: "b2-ponto-panturrilha" }));
        J.atualizar({ item: null, foco: "b2-ponto-" + ponto });
      };
      d.hotspots = Object.keys(PONTOS).map(k => {
        const [x, y] = PONTOS[k], item = b.apoios[k];
        return {
          id: "b2-ponto-" + k, x, y, w: 70, h: 70, rotulo: X.pontoAria(X.pontos[k], item && X.itens[item].rotulo),
          visto: !!item, acao: () => usar(k)
        };
      });
      d.hud = hudBloco(X.infoApoios, {
        subtitulo: p.item ? "Em uso: " + X.itens[p.item].rotulo : "",
        dock: [{ id: "b2-inventario", icone: "▤", rotulo: X.inventario, ativo: !!p.inv,
          acao: () => J.atualizar({ inv: !p.inv, foco: p.inv ? "b2-inventario" : "item-travesseiro" }) }],
        direita: { id: "b2-finalizar", rotulo: X.finalizar, classe: "destaque",
          desativado: !Object.values(b.apoios).some(Boolean), acao: finalizar }
      });
      if (p.inv) {
        /* Ficha do inventário: itens disponíveis e bloqueados (com cadeado e texto, não só cor) */
        d.escolhas = Object.entries(X.itens).map(([k, it], i) => ({
          id: "item-" + k,
          rotulo: it.bloqueado ? `🔒 ${it.rotulo} (${X.bloqueado})` : it.rotulo,
          rotuloAria: it.bloqueado ? X.bloqueadoAria(it.rotulo) : it.rotulo,
          x: 1110, y: 200 + i * 92, w: 290, h: 80, classe: "branco",
          selecionado: p.item === k, desativado: !!it.bloqueado,
          acao: () => J.atualizar({ item: k, inv: false, foco: "b2-ponto-costas" })
        }));
      }
      return d;
    }
  });

  function finalizar() {
    const X = T(), faltas = R2.finalizar();
    const falas = faltas.map(f => ({ costas: X.faltaCostas, joelhos: X.faltaJoelhos, panturrilha: X.faltaPanturrilha })[f]);
    if (!falas.length) falas.push(X.acerto);
    falas.push(X.fim);
    J.falar(falas, () => { M.marcarFeito("b2"); PA.transicao(() => J.ir("priorizacao")); });
  }
})();
