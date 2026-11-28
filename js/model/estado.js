/*
  js/model/estado.js — o MODEL: a "memória" do jogo e as regras gerais de pontuação.
  Aqui não existe HTML nem botão. Só dados (o estado) e funções que mudam esses dados.
  Pense no estado como as propriedades de um componente do Figma: a View só desenha
  o que estiver escrito aqui.
*/
window.PA = window.PA || {};

PA.modelo = (function () {
  /* Constantes de regra (fáceis de ajustar) */
  const CONFIG = {
    pontosPorBloco: 100,
    bonusPrioridade: 50,          /* começar pelo Bloco 1 */
    penalidadeBraden: 25,         /* por item errado na Escala de Braden */
    segundosDigito: 15,           /* revisão de 27/11: 15 s (3 esferas de 5 s). Antes: 5 s ("Corrigido") / 3 s (roteiro 2.0) */
    totalMaximo: 450
  };

  function criarEstado() {
    return {
      caso: null,                         /* "joao" quando o caso é escolhido */
      ordem: [],                          /* ordem em que os blocos serão/foram feitos, ex.: ["b1","b3","b2","b4"] */
      prioridades: null,                  /* resposta da priorização: { b1: 1, b2: 3, ... } (1 = mais prioritária) */
      feito: { b1: false, b2: false, b3: false, b4: false },
      pontos: { prioridade: 0, b1: 100, b2: 100, b3: 100, b4: 100 },
      selos: { aguia: true, mao: true, mestre: true, esp: true, humaniza: true },
      critico: false,                     /* houve um evento crítico (ex.: LP estágio 1) */
      investigacao: { vistos: [] },       /* pistas opcionais do leito */
      bloco1: {
        pistasVistas: [],                 /* índices das 6 pistas da Braden já clicadas */
        braden: ["", "", "", "", "", ""], /* resposta do jogador em cada item */
        bradenEnviada: false,
        bradenErros: [],                  /* true/false por item, depois de enviar */
        inspecaoVistos: [],               /* alvos vistos: "ombros", "calcanhares", "sacro" (cada par = 1 ponto) */
        tentativasDigito: 0,
        resultadoDigito: null             /* "branqueia" | "nao-branqueia" */
      }
    };
  }

  const modelo = {
    CONFIG,
    estado: criarEstado(),

    reiniciar() { modelo.estado = criarEstado(); },

    /* Índice de Aproveitamento Simulado (IAS) */
    ias() {
      const p = modelo.estado.pontos;
      return p.prioridade + ["b1", "b2", "b3", "b4"].reduce((s, b) => s + Math.max(0, p[b]), 0);
    },

    penalizar(bloco, valor) {
      const p = modelo.estado.pontos;
      p[bloco] = Math.max(0, p[bloco] - valor);
    },

    /* Registra o bloco escolhido na priorização. Começar pelo Bloco 1 vale o bônus. */
    registrarPrioridade(bloco) {
      const e = modelo.estado;
      if (!e.ordem.includes(bloco)) e.ordem.push(bloco);
      if (e.ordem[0] === "b1") e.pontos.prioridade = CONFIG.bonusPrioridade;
    },

    /*
      Resposta da tela de Priorização (o MESMO formato nas 3 variantes da tela):
        valores = { b1: número, b2: número, b3: número, b4: número }, em que 1 = mais prioritária.
          Variante A (selos):   Alta = 1 · Média = 2 · Baixa = 3 (pode repetir)
          Variante B (ranking): posição 1, 2, 3, 4 (não repete)
          Variante C (fichas):  ficha 1, 2 ou 3; a ação sem ficha vale 4
        exibicao = a ordem em que as ações aparecem na tela (desempata valores iguais).
      Define a ordem dos blocos e o bônus de começar pelo Bloco 1.
    */
    definirPrioridades(valores, exibicao) {
      const e = modelo.estado;
      e.prioridades = Object.assign({}, valores);
      e.ordem = exibicao.slice().sort((a, b) => (valores[a] - valores[b]) || (exibicao.indexOf(a) - exibicao.indexOf(b)));
      e.pontos.prioridade = e.ordem[0] === "b1" ? CONFIG.bonusPrioridade : 0;
      return e.ordem;
    },

    marcarFeito(bloco) { modelo.estado.feito[bloco] = true; },

    todosFeitos() { return Object.values(modelo.estado.feito).every(Boolean); },

    /* Usado pelo menu do protótipo para testar os dois resultados da dígito-pressão */
    definirBloco1Primeiro(primeiro) {
      const e = modelo.estado;
      e.ordem = e.ordem.filter(b => b !== "b1");
      if (primeiro) e.ordem.unshift("b1");
      else {
        if (!e.ordem.length) { e.ordem.push("b2"); e.feito.b2 = true; }
        e.ordem.push("b1");
      }
      e.pontos.prioridade = e.ordem[0] === "b1" ? CONFIG.bonusPrioridade : 0;
    }
  };

  return modelo;
})();
