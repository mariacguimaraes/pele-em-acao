/*
  js/model/regras-bloco2.js — as REGRAS do Bloco 2 (reposicionamento), sem nada de tela.
  Pontuação (docs/revisao-pontuacao.md, decisões de 24/11 e 13/12):
    −50 virar para a DIREITA (lado da fratura) → erro crítico, bloqueia o Selo Mestre e o Humaniza
    −50 inclinar a 90º      · −50 inclinar a 15º  (tudo que não é 30º é posicionamento incorreto)
    −50 terminar sem apoio nas costas (o Sr. João rola para 90º; mesma chave do 90º, cobra uma vez só)
     −5 virar sem ajuda · −5 travesseiro no calcanhar · −5 sem apoio entre os joelhos
      0 sem apoio na panturrilha (só a fala e o Selo Mestre; pergunta em aberto)
  Cada erro é cobrado UMA vez por partida, mesmo que o jogador repita.
  Qualquer erro do bloco bloqueia o Selo Mestre do Posicionamento.
*/
window.PA = window.PA || {};

PA.regrasBloco2 = (function () {
  const M = PA.modelo;
  const b = () => M.estado.bloco2;

  /* Cobra um erro só na primeira vez. Devolve true se foi cobrado agora. */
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
    pedirAjuda() { b().ajuda = true; },

    /* Fase A · virar. Resultado: "sem-ajuda" | "fratura" | "esquerda" */
    virar(lado) {
      const G = M.CONFIG.penalidadeGrave, L = M.CONFIG.penalidadeLeve;
      /* Sem ajuda, vale só o aviso de que o reposicionamento precisa de mais de um profissional
         (o erro da fratura não aparece nesse momento) */
      if (!b().ajuda) { erro("sem-ajuda", L, "Tentou reposicionar o paciente sem pedir ajuda"); return "sem-ajuda"; }
      if (lado === "dir") {
        erro("fratura", G, "Virou o Sr. João sobre o lado da fratura (fêmur direito)", true);
        M.estado.selos.humaniza = false;
        return "fratura";
      }
      b().lado = "esq";
      return "esquerda";
    },

    /* Fase C · inclinação. Resultado: "ok" (30º) | "errado" */
    inclinar(graus) {
      b().angulo = graus;
      if (graus === 30) return "ok";
      erro("angulo-" + graus, M.CONFIG.penalidadeGrave, `Inclinação de ${graus}º (o correto é 30º)`);
      return "errado";
    },

    /* Fase C · apoios. ponto: "costas" | "joelhos" | "panturrilha" | "calcanhar". Resultado: "ok" | "calcanhar" */
    colocar(ponto, item) {
      if (ponto === "calcanhar") {
        erro("calcanhar", M.CONFIG.penalidadeLeve, "Travesseiro direto no calcanhar");
        return "calcanhar";
      }
      b().apoios[ponto] = item;
      return "ok";
    },

    /* Fecha o bloco: devolve a lista do que faltou, na ordem das falas */
    finalizar() {
      const a = b().apoios, faltas = [];
      if (!a.costas) { faltas.push("costas"); erro("angulo-90", M.CONFIG.penalidadeGrave, "Sem apoio nas costas: o paciente ficou a 90º sobre o quadril"); }
      if (!a.joelhos) { faltas.push("joelhos"); erro("joelhos", M.CONFIG.penalidadeLeve, "Sem apoio entre os joelhos"); }
      if (!a.panturrilha) { faltas.push("panturrilha"); erro("panturrilha", 0, "Calcanhares sem alívio (sem apoio na panturrilha)"); }
      return faltas;
    },

    /* Qual imagem do Sr. João mostrar (IDs do manifesto) */
    imagemJoao() {
      const e = b();
      if (!e.lado) return "per_joao_dorsal";
      if (e.angulo !== 30) return "joa_lateral-esq_" + (e.angulo || 30);
      const com = ["costas", "joelhos", "panturrilha"].filter(k => e.apoios[k]);
      return com.length ? "joa_apoios_" + com.join("-") : "joa_lateral-esq_30";
    },

    /* 100 pontos, pediu ajuda (sem erro de ajuda), 30º e calcanhares flutuando → Colchão Pneumático (relatório) */
    liberaColchao() { return M.estado.pontos.b2 >= 100 && b().erros.length === 0; }
  };
  return R;
})();
