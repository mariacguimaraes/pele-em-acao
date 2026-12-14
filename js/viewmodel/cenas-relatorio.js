/*
  js/viewmodel/cenas-relatorio.js — a Tela Final (Relatório de desempenho clínico).
  Fluxo:
    relatorio-abertura → fala da Camila (TXT-130) e, se liberados, os bônus (TXT-131/132)
    → relatorio (painel com IAS, domínios, revisão da partida, selos, bônus e desfecho)
  A cena só PREPARA a descrição (d.relatorio). Quem desenha é js/view/relatorio-view.js.
*/
window.PA = window.PA || {};

(function () {
  const J = PA.jogo, M = PA.modelo, RR = PA.regrasRelatorio, CN = PA.cenarios;
  const T = () => PA.roteiro.relatorio;

  J.registrar("relatorio-abertura", {
    grupo: "Relatório final", nome: "Abertura do relatório (falas)",
    entrar() {
      const X = T(), b = RR.bonus();
      const falas = [...X.abertura];
      if (b.colchao) falas.push(X.falaColchao);
      if (b.pelicula) falas.push(X.falaPelicula);
      J.falar(falas, () => J.ir("relatorio", { foco: "relatorio-titulo" }));
    },
    /* Figma "Relatório/ Finalização/ 1 e 2": quarto de frente + pause, falas da Camila */
    montar() { const d = ({ cenario: [CN.cheio("bg_posto")], objetos: [] }); d.hud = { pausar: true }; return d; }
  });

  J.registrar("relatorio", {
    grupo: "Relatório final", nome: "Relatório de desempenho clínico",
    /* Antes do painel: cada selo conquistado aparece em destaque ~3 s (zoom + nome), um depois do outro.
       p.celebra = índice do selo na fila; null = painel liberado. Clicar/Enter pula para o próximo. */
    entrar(e, p) {
      const fila = conquistados();
      if (fila.length && !p.celebrado) { p.celebra = 0; p.foco = "relatorio-celebra"; agendar(); }
      else p.foco = p.foco || "relatorio-titulo";
    },
    montar() {
      const X = T();
      /* Figma "Relatório/ Finalização/ Resultados": quarto de frente + pause + painel "Desempenho do plantão" */
      const d = ({ cenario: [CN.cheio("bg_posto")], objetos: [] });
      d.hud = { pausar: true };
      const selos = RR.selos(), bonus = RR.bonus(), desfecho = RR.desfecho();
      const reiniciar = destino => { M.reiniciar(); J.ir(destino); };
      d.relatorio = {
        textos: X,
        ias: { valor: M.ias(), max: M.CONFIG.totalMaximo },
        dominios: RR.dominios().map(x => Object.assign({ nome: X.dominios[x.id] }, x)),
        revisao: RR.revisao().map(e => Object.assign({ onde: PA.roteiro.blocos[e.bloco] || e.bloco }, e)),
        selos: Object.keys(X.selos).map(k => ({
          id: k, asset: `fin_selo_${ASSET_SELO[k]}_${selos[k] ? "conquistado" : "bloqueado"}`,
          nome: X.selos[k].nome, descricao: X.selos[k].descricao, conquistado: selos[k]
        })),
        bonus: Object.keys(X.bonus).map(k => ({
          id: k, asset: `fin_bonus_${ASSET_BONUS[k]}_${bonus[k] ? "desbloqueado" : "bloqueado"}`,
          nome: X.bonus[k].nome, condicao: X.bonus[k].condicao, liberado: bonus[k]
        })),
        desfecho: Object.assign({ id: desfecho }, X.desfechos[desfecho]),
        acoes: [
          { id: "relatorio-jogar", rotulo: X.jogarNovamente, classe: "destaque", acao: () => reiniciar("selecao") },
          { id: "relatorio-menu", rotulo: X.voltarMenu, classe: "branco", acao: () => reiniciar("inicio") }
        ],
        celebracao: celebracao(X)
      };
      return d;
    }
  });

  /* ---------- Sequência dos selos ---------- */
  const SEGUNDOS_SELO = 3;
  const FADE_MS = 500;   /* mesmo valor de --rel-fade no CSS */
  let timer = null;
  const conquistados = () => { const s = RR.selos(); return Object.keys(T().selos).filter(k => s[k]); };
  function agendar() {
    clearTimeout(timer);
    timer = setTimeout(proximo, SEGUNDOS_SELO * 1000);
  }
  function proximo() {
    const p = J.parametros();
    if (p.celebraSaindo) return;          /* já está no fade final: deixa terminar */
    clearTimeout(timer);
    if (J.cenaAtual() !== "relatorio" || p.celebra == null) return;
    if (p.celebra + 1 < conquistados().length) { J.atualizar({ celebra: p.celebra + 1, foco: "relatorio-celebra" }); agendar(); }
    else if (!p.celebraSaindo) {
      /* Último selo: fade out antes de liberar o painel (pedido de 13/12) */
      J.atualizar({ celebraSaindo: true, foco: "relatorio-celebra" });
      timer = setTimeout(() => {
        if (J.cenaAtual() === "relatorio") J.atualizar({ celebra: null, celebraSaindo: false, celebrado: true, foco: "relatorio-titulo" });
      }, FADE_MS);
    }
  }
  function celebracao(X) {
    const p = J.parametros();
    if (p.celebra == null) return null;
    const k = conquistados()[p.celebra];
    return {
      saindo: !!p.celebraSaindo, chave: k, nome: X.selos[k].nome, anuncio: X.seloConquistado(X.selos[k].nome),
      asset: `fin_selo_${ASSET_SELO[k]}_conquistado`, pular: X.pularCelebracao, acao: proximo
    };
  }

  /* Parte do ID do asset de cada selo/bônus (docs/modelo-nomeacao-assets.md: familia_objeto_variacao_estado) */
  const ASSET_SELO = { aguia: "olhar-de-aguia", mao: "mao-precisa", mestre: "mestre-do-posicionamento", esp: "especialista-em-protecao", humaniza: "humaniza" };
  const ASSET_BONUS = { colchao: "colchao-pneumatico", pelicula: "pelicula-spray" };
})();
