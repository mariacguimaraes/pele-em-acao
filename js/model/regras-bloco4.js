/*
  js/model/regras-bloco4.js — as REGRAS do Bloco 4 ("Cuidar da alimentação e da hidratação"), sem nada de tela.
  Fluxo (decisões de 24/11 e 13/12):
    1. Ingesta: observar as 3 áreas do prato (sem pontos) e marcar a ficha. Certo = "insuficiente". Errar: −25.
    2. Escuta ativa (opcional): pular custa −25.
       Conduta: "ajuda" (certo, +150 Filantropo) · "plantao" (−50) · "meta" (−50). As duas erradas tiram o Selo Humaniza.
    3. Hidratação: régua da cabeceira (0º a 60º, de 15 em 15). Água abaixo de 30º = engasgo: −25 e ERRO CRÍTICO.
       Depois de corrigir, a água é aceita. Hidratação segura: +150 Filantropo (uma vez).
    4. Ramal → encaminhar para a equipe multiprofissional → fim.
  Pontos Filantropo (decisão de 13/12): ficam guardados no estado, mas NÃO entram no IAS nem no relatório.
  Cada erro é cobrado UMA vez por partida.
*/
window.PA = window.PA || {};

PA.regrasBloco4 = (function () {
  const M = PA.modelo;
  const b = () => M.estado.bloco4;

  const AREAS = ["carne", "carne2", "pure", "gelatina"];   /* 4 quadrantes da bandeja (roteiro: carne em dois) */
  const CERTA = "insuficiente";
  /* VALIDAR com a Camila: faixa segura e passos da cabeceira (vêm do legado) */
  const CABECEIRA = { min: 0, max: 60, passo: 15, seguro: 30 };
  const FILANTROPO = 150;

  function erro(chave, pontos, texto, critico = false) {
    if (b().erros.includes(chave)) return false;
    b().erros.push(chave);
    M.penalizar("b4", pontos);
    if (critico) M.estado.critico = true;
    M.registrarErro({ bloco: "b4", chave, texto, pontos, critico });
    return true;
  }
  function filantropo(chave) {
    if (b().filantropo.includes(chave)) return;
    b().filantropo.push(chave);
    M.estado.filantropo += FILANTROPO;
  }

  const R = {
    AREAS, CABECEIRA, FILANTROPO,

    /* 1. Ingesta */
    observar(area) { if (AREAS.includes(area) && !b().observadas.includes(area)) b().observadas.push(area); },
    observouTudo() { return AREAS.every(a => b().observadas.includes(a)); },
    marcar(opcao) { b().marcada = opcao; },
    /* "certa" | "errada" | "incompleto" (falta observar ou marcar) */
    enviarIngesta() {
      const e = b();
      if (!R.observouTudo() || !e.marcada) return "incompleto";
      e.ingestaEnviada = true;
      if (e.marcada === CERTA) return "certa";
      erro("ingesta", M.CONFIG.penalidadeMaterial, `Avaliou a ingesta como "${e.marcada}" (o correto é insuficiente, menos da metade da proteína)`);
      return "errada";
    },

    /* 2. Escuta ativa e conduta */
    ouvir() { b().escutou = true; },
    /* Chamado ao ir para a conduta: se não ouviu, cobra −25 (uma vez). true se cobrou agora. */
    irParaConduta() {
      if (b().escutou) return false;
      return erro("sem-escuta", M.CONFIG.penalidadeMaterial, "Escolheu a conduta sem fazer a escuta ativa");
    },
    escolherConduta(k) {
      const e = b();
      e.conduta = k;
      if (k === "ajuda") { filantropo("ajuda"); return "ok"; }
      M.estado.selos.humaniza = false;
      if (k === "plantao") erro("plantao", M.CONFIG.penalidadeGrave, "Adiou a alimentação para o próximo plantão");
      else erro("meta", M.CONFIG.penalidadeGrave, "Insistiu na meta nutricional em vez de tratar a dor e o conforto");
      return "errado";
    },

    /* 3. Hidratação */
    subir() { b().cabeceira = Math.min(CABECEIRA.max, b().cabeceira + CABECEIRA.passo); b().cabeceiraSubiu = true; },
    descer() { b().cabeceira = Math.max(CABECEIRA.min, b().cabeceira - CABECEIRA.passo); },
    marcasCabeceira() { const m = []; for (let g = CABECEIRA.min; g <= CABECEIRA.max; g += CABECEIRA.passo) m.push(g); return m; },
    seguro(g = b().cabeceira) { return g >= CABECEIRA.seguro; },
    /* "engasgo" | "ok-apos-engasgo" | "ok" */
    oferecerAgua() {
      const e = b();
      if (!R.seguro()) {
        e.engasgou = true;
        erro("engasgo", M.CONFIG.penalidadeMaterial, `Ofereceu água com a cabeceira a ${e.cabeceira}º: engasgo (risco de aspiração)`, true);
        return "engasgo";
      }
      e.hidratado = true;
      filantropo("agua");
      return e.engasgou ? "ok-apos-engasgo" : "ok";
    },

    /* 4. Equipe */
    encaminhar() { b().encaminhado = true; },

    /* Imagens (placeholders até a arte da Yasmin) */
    imagemJoaoCabeceira() { return "joa_cabeceira_" + b().cabeceira; }
  };
  return R;
})();
