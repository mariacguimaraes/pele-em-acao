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
    montar() { const d = CN.quartoAbertura(); d.hud = { pausar: true }; return d; }
  });

  J.registrar("relatorio", {
    grupo: "Relatório final", nome: "Relatório de desempenho clínico",
    entrar(e, p) { p.foco = p.foco || "relatorio-titulo"; },
    montar() {
      const X = T();
      /* Figma "Relatório/ Finalização/ Resultados": quarto de frente + pause + painel "Desempenho do plantão" */
      const d = CN.quartoAbertura();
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
        /* Figma: um botão só, "Voltar para o menu" */
        acoes: [{ id: "relatorio-menu", rotulo: X.voltarMenu, classe: "branco", acao: () => reiniciar("inicio") }]
      };
      return d;
    }
  });

  /* Parte do ID do asset de cada selo/bônus (docs/modelo-nomeacao-assets.md: familia_objeto_variacao_estado) */
  const ASSET_SELO = { aguia: "olhar-de-aguia", mao: "mao-precisa", mestre: "mestre-do-posicionamento", esp: "especialista-em-protecao", humaniza: "humaniza" };
  const ASSET_BONUS = { colchao: "colchao-pneumatico", pelicula: "pelicula-spray" };
})();
