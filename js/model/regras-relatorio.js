/*
  js/model/regras-relatorio.js — as REGRAS da Tela Final, sem nada de tela.
  Só LÊ o estado (não muda nada): calcula IAS, domínios, selos, bônus e desfecho.
  Fonte: docs/logica-e-fluxo.md (Pontuação) e docs/revisao-pontuacao.md (v4).
*/
window.PA = window.PA || {};

PA.regrasRelatorio = (function () {
  const M = PA.modelo;

  /* ⏳ Limiar do "IAS alto" (pergunta D/C13 para a Camila). Proposta da equipe: 360 de 450 (80%). */
  const LIMIAR_EXCELENTE = 360;
  /* Pistas da Tela 3 que valem o Selo Olhar de Águia (decisão de 24/11, ⏳ confirmar com a Camila) */
  const PISTAS_AGUIA = ["bandeja", "fralda", "regua"];

  const R = {
    LIMIAR_EXCELENTE, PISTAS_AGUIA,

    /* Valor bruto de cada domínio (pode ser negativo) */
    dominios() {
      const p = M.estado.pontos;
      return [
        { id: "b1", valor: p.b1, max: M.CONFIG.pontosPorBloco },
        { id: "b2", valor: p.b2, max: M.CONFIG.pontosPorBloco },
        { id: "b3", valor: p.b3, max: M.CONFIG.pontosPorBloco },
        { id: "b4", valor: p.b4, max: M.CONFIG.pontosPorBloco },
        { id: "prioridade", valor: p.prioridade, max: M.CONFIG.bonusPrioridade }
      ];
    },

    /* Selos: true = conquistado. Olhar de Águia vem da investigação; os outros, das flags dos blocos. */
    selos() {
      const s = M.estado.selos, vistos = M.estado.investigacao.vistos;
      return {
        aguia: PISTAS_AGUIA.every(k => vistos.includes(k)),
        mao: s.mao,
        mestre: s.mestre,
        esp: s.esp,
        humaniza: s.humaniza
      };
    },

    bonus() {
      return {
        colchao: PA.regrasBloco2.liberaColchao(),
        pelicula: PA.regrasBloco3.liberaPelicula()
      };
    },

    /* "excelente" | "inadequado" */
    desfecho() {
      return M.ias() >= LIMIAR_EXCELENTE && !M.estado.critico ? "excelente" : "inadequado";
    },

    /* Erros na ordem em que aconteceram (cópia, para a tela não mexer no Model) */
    revisao() { return M.estado.historicoErros.map(e => Object.assign({}, e)); }
  };
  return R;
})();
