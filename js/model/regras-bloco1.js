/*
  js/model/regras-bloco1.js — as REGRAS do Bloco 1, sem nada de tela.
  - corrigir a Escala de Braden e aplicar as penalidades;
  - decidir o resultado da dígito-pressão (depende da ordem escolhida na priorização).
*/
window.PA = window.PA || {};

PA.regrasBloco1 = (function () {
  const M = PA.modelo;
  const itens = () => PA.roteiro.bloco1.braden;

  return {
    /* Volta o bloco ao começo (usado ao entrar no Bloco 1) */
    reiniciarBloco() {
      const b = M.estado.bloco1;
      if (b.bradenEnviada) return;          /* não apaga uma avaliação já enviada */
      b.pistasVistas = [];
      b.braden = itens().map(() => "");
      b.inspecaoVistos = [];
      b.resultadoDigito = null;
    },

    fichaCompleta() { return M.estado.bloco1.braden.every(v => v !== ""); },
    quantosPreenchidos() { return M.estado.bloco1.braden.filter(v => v !== "").length; },

    /* Soma dos pontos da escala */
    somaJogador() { return M.estado.bloco1.braden.reduce((s, v) => s + Number(v || 0), 0); },
    somaGabarito() { return itens().reduce((s, i) => s + i.gabarito, 0); },

    /*
      Corrige a ficha, indicador por indicador. Função "pura": não muda o estado, só compara.
      A resposta guardada é a PONTUAÇÃO escolhida (1, 2, 3...), e o gabarito também é pontuação.
      Devolve um resultado por indicador, para todo feedback poder dizer acerto/erro de cada um:
        porIndicador: [{ indicador, resposta, gabarito, acertou }]
    */
    corrigirBraden(respostas = M.estado.bloco1.braden) {
      const porIndicador = itens().map((it, i) => {
        const r = Number(respostas[i]);
        const valida = Number.isInteger(r) && r >= 1 && r <= it.opcoes.length;
        return { indicador: it.item, resposta: valida ? r : null, gabarito: it.gabarito, acertou: valida && r === it.gabarito };
      });
      const erros = porIndicador.filter(x => !x.acertou).length;
      return {
        porIndicador,
        acertos: porIndicador.length - erros,
        erros,
        soma: porIndicador.reduce((s, x) => s + (x.resposta || 0), 0),
        somaGabarito: itens().reduce((s, it) => s + it.gabarito, 0),
        pontosPerdidos: erros * M.CONFIG.penalidadeBraden
      };
    },

    /* Envia a ficha. A correção é SEMPRE refeita com as respostas atuais
       (antes ela ficava presa no primeiro envio: o bug da revisão de 27/11).
       A penalidade nos pontos só vale uma vez, no primeiro envio. */
    enviarBraden() {
      const b = M.estado.bloco1;
      const r = PA.regrasBloco1.corrigirBraden();
      b.bradenErros = r.porIndicador.map(x => !x.acertou);
      if (!b.bradenEnviada) {
        M.penalizar("b1", r.pontosPerdidos);
        /* Olhar de Águia agora vem da investigação da Tela 3 (decisão de 24/11, ver regras-relatorio.js) */
        r.porIndicador.forEach(x => { if (!x.acertou) M.registrarErro({ bloco: "b1", chave: "braden", texto: `Escala de Braden, ${x.indicador}: você marcou ${x.resposta ?? "—"}; o correto é ${x.gabarito}`, pontos: M.CONFIG.penalidadeBraden }); });
        b.bradenEnviada = true;
      }
      return r;
    },

    /* Para testes: preenche a ficha com um exemplo que tem 2 erros */
    preencherExemplo() {
      const b = M.estado.bloco1;
      if (b.bradenEnviada) return;
      b.braden = itens().map(it => String(it.gabarito));
      b.braden[0] = "2";
      b.braden[4] = "3";
    },

    /*
      Dígito-pressão. Recebe quantos segundos o jogador segurou.
      Resultado:
        "curto"          → soltou antes do tempo (perde o selo Mão Leve)
        "branqueia"      → Bloco 1 foi a 1ª prioridade: hiperemia reativa
        "nao-branqueia"  → Bloco 1 não foi a 1ª: LP estágio 1 (evento crítico)
    */
    avaliarDigito(segundos) {
      const e = M.estado;
      e.bloco1.tentativasDigito++;
      if (segundos < M.CONFIG.segundosDigito) { e.selos.mao = false; return "curto"; }
      const r = e.ordem[0] === "b1" ? "branqueia" : "nao-branqueia";
      if (r === "nao-branqueia") {
        e.critico = true;
        M.registrarErro({ bloco: "b1", chave: "lp1", texto: "Lesão por pressão estágio 1: a avaliação da pele não foi a primeira ação", critico: true });
      }
      e.bloco1.resultadoDigito = r;
      return r;
    }
  };
})();
