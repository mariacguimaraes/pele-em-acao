/*
  js/data/variantes.js — ALTERNATIVAS de design em avaliação (como "variants" que ainda não foram escolhidas).
  Só existem para a Maria comparar e aprovar. Depois da escolha, a variante vencedora vira o padrão
  e as outras saem do código.
    caso    → cartão com os dados do paciente na seleção de caso: "a" | "b" | "c"
    esferas → andamento do dígito-pressão: "piscar" | "encher"
  Como trocar: no menu do protótipo (tecla M) ou pelo endereço, ex.: ?caso=b&esferas=encher
*/
window.PA = window.PA || {};

PA.variantes = (function () {
  const OPCOES = { caso: ["a", "b", "c"], esferas: ["piscar", "encher"] };
  const atual = { caso: "a", esferas: "piscar" };
  const q = new URLSearchParams(location.search);
  Object.keys(OPCOES).forEach(k => {
    let v = q.get(k);
    if (!v) { try { v = localStorage.getItem("pa-variante-" + k); } catch {} }
    if (OPCOES[k].includes(v)) atual[k] = v;
  });
  return {
    OPCOES,
    get: k => atual[k],
    definir(k, v) {
      if (!OPCOES[k].includes(v)) return;
      atual[k] = v;
      try { localStorage.setItem("pa-variante-" + k, v); } catch {}
    }
  };
})();
