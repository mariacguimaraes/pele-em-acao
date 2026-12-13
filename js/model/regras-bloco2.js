/*
  js/model/regras-bloco2.js — as REGRAS do Bloco 2 (reposicionamento), sem nada de tela.
  Mecânica (revisão de 13/12):
    • Sem ajuda, os botões de virar só mostram o aviso (−5, uma vez).
    • Com ajuda, cada clique em "Virar para a esquerda" inclina mais: de frente → 15º → 30º → 90º.
      "Virar para a direita" volta um passo (90º → 30º → 15º → de frente).
      De frente, virar para a direita = lado da fratura: −50, erro crítico; depois da fala ele volta a ficar de frente.
    • "Finalizar reposição" confirma o ângulo: 30º segue para os apoios; 15º ou 90º custam −50 (cada um uma vez)
      e o jogador ajusta de novo.
  Apoios: −5 travesseiro no calcanhar · −50 sem apoio nas costas (rola para 90º, mesma chave do 90º)
          −5 sem apoio entre os joelhos · 0 sem apoio na panturrilha (pergunta em aberto).
  Cada erro é cobrado UMA vez por partida. Qualquer erro do bloco bloqueia o Selo Mestre do Posicionamento.
*/
window.PA = window.PA || {};

PA.regrasBloco2 = (function () {
  const M = PA.modelo;
  const b = () => M.estado.bloco2;
  const PASSOS = [0, 15, 30, 90];

  function erro(chave, pontos, texto, critico = false) {
    if (b().erros.includes(chave)) return false;
    b().erros.push(chave);
    M.penalizar("b2", pontos);
    M.estado.selos.mestre = false;
    if (critico) M.estado.critico = true;
    M.registrarErro({ bloco: "b2", chave, texto, pontos, critico });
    return true;
  }

  const R = {
    PASSOS,
    pedirAjuda() { b().ajuda = true; },

    /* Resultado: "sem-ajuda" | "fratura" | "girou" */
    virar(lado) {
      if (!b().ajuda) { erro("sem-ajuda", M.CONFIG.penalidadeLeve, "Tentou reposicionar o paciente sem pedir ajuda"); return "sem-ajuda"; }
      const i = PASSOS.indexOf(b().angulo);
      if (lado === "esq") { b().angulo = PASSOS[Math.min(i + 1, PASSOS.length - 1)]; return "girou"; }
      if (i > 0) { b().angulo = PASSOS[i - 1]; return "girou"; }
      erro("fratura", M.CONFIG.penalidadeGrave, "Virou o Sr. João sobre o lado da fratura (fêmur direito)", true);
      M.estado.selos.humaniza = false;
      return "fratura";
    },

    /* "Finalizar reposição": "ok" (30º) | "errado" (15º ou 90º) */
    confirmarAngulo() {
      const g = b().angulo;
      if (g === 30) { b().confirmado = true; return "ok"; }
      erro("angulo-" + g, M.CONFIG.penalidadeGrave, `Inclinação de ${g}º (o correto é 30º)`);
      return "errado";
    },

    /* Apoios (revisão 13/12): costas = travesseiro · entre os joelhos = travesseiro ·
       calcanhares (uma área só, sob a panturrilha) = coxim de espuma.
       ponto: "costas" | "joelhos" | "panturrilha". Resultado: "ok" | "calcanhar" | "coxim-fora" */
    colocar(ponto, item) {
      if (ponto === "panturrilha" && item !== "coxim") { erro("calcanhar", M.CONFIG.penalidadeLeve, "Travesseiro direto no calcanhar"); return "calcanhar"; }
      /* O coxim de espuma só serve nos calcanhares; em qualquer outro ponto é recusado.
         Sem desconto por enquanto: o valor está em validação com a Camila (card C17 no Notion). */
      if (item === "coxim" && ponto !== "panturrilha") return "coxim-fora";
      b().apoios[ponto] = item;
      return "ok";
    },
    remover(ponto) { if (ponto in b().apoios) b().apoios[ponto] = null; },

    finalizar() {
      const a = b().apoios, faltas = [];
      if (!a.costas) { faltas.push("costas"); erro("angulo-90", M.CONFIG.penalidadeGrave, "Sem apoio nas costas: o paciente ficou a 90º sobre o quadril"); }
      if (!a.joelhos) { faltas.push("joelhos"); erro("joelhos", M.CONFIG.penalidadeLeve, "Sem apoio entre os joelhos"); }
      if (!a.panturrilha) { faltas.push("panturrilha"); erro("panturrilha", 0, "Calcanhares sem alívio (sem apoio na panturrilha)"); }
      return faltas;
    },

    /* Qual imagem do Sr. João mostrar. ladoErrado = durante a fala da fratura (virado para a direita). */
    imagemJoao(ladoErrado) {
      const e = b();
      if (ladoErrado) return "joa_lateral-dir_30";
      if (!e.angulo) return "per_joao_dorsal";
      if (e.confirmado) {
        const com = ["costas", "joelhos", "panturrilha"].filter(k => e.apoios[k]);
        if (com.length) return "joa_apoios_" + com.join("-");
      }
      return "joa_lateral-esq_" + e.angulo;
    },

    liberaColchao() { return M.estado.pontos.b2 >= 100 && b().erros.length === 0; }
  };
  return R;
})();
