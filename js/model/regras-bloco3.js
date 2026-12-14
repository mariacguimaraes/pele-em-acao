/*
  js/model/regras-bloco3.js — as REGRAS do Bloco 3 ("Limpar e proteger a pele"), sem nada de tela.
  Fluxo (decisões de 13/12):
    1. Fralda suja → Lixo Infectante.
    2. Higiene por região: primeiro a SACRAL, depois a VIRILHA. Cada região: Limpar → Secar → Creme.
       • Limpar: só o Kit Higiene pH Neutro. Álcool 70%, lenço com fragrância e clorexidina são recusados (−25 cada, uma vez).
         Movimento rápido demais não avança e não custa ponto (só a fala TXT-097).
       • Secar: cliques com a toalha. Arrastar a toalha sobre a pele = fricção (−50, uma vez no bloco) e escoriação.
       • Creme: esfregar o creme de barreira. "Finalizar etapa" sem creme = −50 (uma vez no bloco) e o jogo segue.
       • "Finalizar etapa" com Limpar ou Secar incompleto: só pede para terminar (sem desconto).
    3. Fralda limpa sobre o Sr. João → fechamento.
  Qualquer erro do bloco bloqueia o Selo Especialista em Proteção. 100 pontos liberam a película em spray.
*/
window.PA = window.PA || {};

PA.regrasBloco3 = (function () {
  const M = PA.modelo;
  const b = () => M.estado.bloco3;

  const REGIOES = ["sacral", "virilha"];
  const ETAPAS = ["limpar", "secar", "creme"];
  const MATERIAIS_ERRADOS = ["alcool", "lenco", "clorexidina"];
  /* Ajustes da mecânica (fáceis de mudar) */
  const AJUSTE = {
    pxPor100: 2400,      /* px de movimento (no frame 1440×810) para limpar/passar creme de 0 a 100% */
    velocidadeMax: 2.4,  /* px por ms: acima disso é "rápido demais" (mesmo valor do legado) */
    passoTeclado: 25,    /* cada Enter na região avança 25% */
    cliquesSecar: 6      /* cliques de toalha para secar 100% */
  };
  const ESTAGIOS = { limpar: 4, secar: 3, creme: 3 };

  function erro(chave, pontos, texto) {
    if (b().erros.includes(chave)) return false;
    b().erros.push(chave);
    M.penalizar("b3", pontos);
    M.estado.selos.esp = false;
    M.registrarErro({ bloco: "b3", chave, texto, pontos });
    return true;
  }

  const prog = () => b().progresso[b().regiao];

  const R = {
    REGIOES, ETAPAS, AJUSTE, ESTAGIOS, MATERIAIS_ERRADOS,

    /* Qual fala abre o bloco: depois do Bloco 2 (TXT-089) ou sem ele (texto da equipe) */
    entrada() { return M.estado.feito.b2 ? "pos-bloco2" : "sem-bloco2"; },

    /* 1. Fralda suja no Lixo Infectante */
    descartarFralda() {
      if (b().fase !== "fralda") return false;
      b().fase = "higiene";
      return true;
    },

    /* Material aplicado na região durante a LIMPEZA. "ok" | "errado" | "outro" (item de outra etapa) */
    aplicarMaterial(item) {
      const e = b();
      if (e.fase !== "higiene") return "outro";
      if (e.etapa === "limpar") {
        if (MATERIAIS_ERRADOS.includes(item)) {
          erro("material-" + item, M.CONFIG.penalidadeMaterial, `Higiene com material inadequado (${item})`);
          return "errado";
        }
        return item === "kit" ? "ok" : "outro";
      }
      if (e.etapa === "secar") return item === "toalha" ? "ok" : "outro";
      return item === "creme" ? "ok" : "outro";
    },

    /* Esfregar (limpar ou creme). dist = px percorridos; vel = px/ms.
       "rapido" (não avança, sem desconto) | "ok" */
    esfregar(dist, vel) {
      const e = b();
      if (e.etapa === "secar") return "ok";
      if (vel > AJUSTE.velocidadeMax) return "rapido";
      prog()[e.etapa] = Math.min(100, prog()[e.etapa] + dist / AJUSTE.pxPor100 * 100);
      return "ok";
    },
    /* Pelo teclado: um Enter = um pedaço */
    passoTeclado() {
      const e = b();
      if (e.etapa === "secar") return R.secarClique();
      prog()[e.etapa] = Math.min(100, prog()[e.etapa] + AJUSTE.passoTeclado);
    },

    /* Secagem por clique (compressão) */
    secarClique() {
      if (b().etapa !== "secar") return;
      const v = prog().secar + 100 / AJUSTE.cliquesSecar;
      prog().secar = v > 99.9 ? 100 : v;   /* evita 99,999… por arredondamento */
    },
    /* Arrastar a toalha sobre a pele: fricção. true se cobrou agora. */
    friccao() {
      if (b().etapa !== "secar") return false;
      b().escoriacao[b().regiao] = true;
      return erro("friccao", M.CONFIG.penalidadeGrave, "Secou a pele com fricção (arrastou a toalha): escoriação");
    },

    completa(etapa = b().etapa) { return prog()[etapa] >= 100; },
    /* 1..N conforme o progresso (limpar: 4 estágios; secar e creme: 3) */
    estagio(etapa = b().etapa, regiao = b().regiao) {
      const n = ESTAGIOS[etapa], p = b().progresso[regiao][etapa];
      return Math.min(n, 1 + Math.floor(p / 100 * (n - 1) + 1e-9));
    },
    ultimaEtapa() { return b().regiao === "virilha" && b().etapa === "creme"; },

    /* "Finalizar etapa": "incompleto" | "sem-creme" | "ok"
       Depois de "ok"/"sem-creme" o estado já está na etapa seguinte (ou na fase da fralda limpa). */
    finalizarEtapa() {
      const e = b();
      if (e.fase !== "higiene") return "incompleto";
      let r = "ok";
      if (e.etapa !== "creme" && !R.completa()) return "incompleto";
      if (e.etapa === "creme" && !R.completa()) {
        e.semCreme[e.regiao] = true;
        erro("sem-creme", M.CONFIG.penalidadeGrave, "Finalizou a higiene sem o creme de barreira (risco de dermatite associada à incontinência)");
        r = "sem-creme";
      }
      const i = ETAPAS.indexOf(e.etapa);
      if (i < ETAPAS.length - 1) e.etapa = ETAPAS[i + 1];
      else if (e.regiao === "sacral") { e.regiao = "virilha"; e.etapa = "limpar"; }
      else e.fase = "fralda-limpa";
      if (!e.etapasVistas.includes(e.etapa)) e.etapasVistas.push(e.etapa);
      return r;
    },

    /* Itens com cadeado até chegar a etapa de cada um */
    liberado(item) {
      const e = b();
      if (item === "pelicula") return false;
      if (item === "toalha") return e.etapasVistas.includes("secar");
      if (item === "creme") return e.etapasVistas.includes("creme");
      if (item === "fraldaLimpa") return e.fase === "fralda-limpa" || e.fase === "fim";
      return true;
    },

    colocarFraldaLimpa() {
      if (b().fase !== "fralda-limpa") return false;
      b().fase = "fim";
      return true;
    },

    /* TXT-102 só se passou o creme nas duas regiões */
    alivio() { return !b().semCreme.sacral && !b().semCreme.virilha; },

    /* Imagens */
    imagemJoao() {
      const f = b().fase;
      if (f === "fralda") return "joa_lateral-esq-30_fralda-suja";
      if (f === "fim") return "joa_lateral-esq-30_fralda-limpa";
      /* 14/12: higiene feita → pele limpa (ainda avermelhada); antes disso, sem fralda, suja, úmida e avermelhada */
      if (f === "fralda-limpa") return "joa_lateral-esq-30_sem-fralda-limpa";
      return "joa_lateral-esq-30_sem-fralda-suja";
    },
    imagemRegiao() {
      const e = b();
      if (e.fase !== "higiene") return null;
      const nome = { limpar: "limpeza", secar: "secagem", creme: "creme" }[e.etapa];
      /* 14/12: sem arte de escoriação, a imagem não troca (a fricção continua registrada como erro) */
      return `joa_higiene-${e.regiao}_${nome}_${R.estagio()}`;
    },
    /* Close em transição (14/12): a arte "depois" aparece por cima da "antes", com opacidade = progresso (0 a 1).
       Ao terminar a higiene (fase da fralda limpa), o close fica na arte final (creme). */
    camadasRegiao() {
      const e = b(), r = e.regiao;
      if (e.fase === "fralda-limpa" || e.fase === "fim") return { base: `joa_higiene-${r}_creme`, topo: null, opacidade: 0 };
      if (e.fase !== "higiene") return null;
      const par = { limpar: ["suja", "limpeza"], secar: ["limpeza", "secagem"], creme: ["secagem", "creme"] }[e.etapa];
      return { base: `joa_higiene-${r}_${par[0]}`, topo: `joa_higiene-${r}_${par[1]}`,
               opacidade: Math.max(0, Math.min(1, e.progresso[r][e.etapa] / 100)) };
    },

    /* Bônus do relatório final: 100 pontos no bloco */
    liberaPelicula() { return M.estado.pontos.b3 >= 100 && b().erros.length === 0; }
  };
  return R;
})();
