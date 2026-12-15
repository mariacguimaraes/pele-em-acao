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
    segundosDigito: 15,           /* revisão de 27/11: 15 s. Antes: 5 s ("Corrigido") / 3 s (roteiro 2.0) */
    cicloDigito: 3,               /* revisão de 01/12: o círculo fecha a cada 3 s → 5 bolinhas */
    totalMaximo: 450,
    /* Bloco 2 (revisao-pontuacao.md, 24/11 e 13/12) */
    penalidadeGrave: 50,          /* lado da fratura (crítico) · ângulo diferente de 30º (90º ou 15º) */
    penalidadeLeve: 5,            /* virar sem ajuda · travesseiro no calcanhar · sem apoio entre os joelhos */
    /* Bloco 3 (revisao-pontuacao.md): −25 material errado · −50 fricção na secagem · −50 pular o creme */
    /* Bloco 4: −25 ingesta errada · −25 pular a escuta · −25 água com a cabeceira baixa (crítico) · −50 conduta errada */
    penalidadeMaterial: 25
  };

  function criarEstado() {
    return {
      caso: null,                         /* "joao" quando o caso é escolhido */
      ordem: [],                          /* ordem em que os blocos serão/foram feitos, ex.: ["b1","b3","b2","b4"] */
      feito: { b1: false, b2: false, b3: false, b4: false },
      pontos: { prioridade: 0, b1: 100, b2: 100, b3: 100, b4: 100 },
      selos: { aguia: true, mao: true, mestre: true, esp: true, humaniza: true },
      critico: false,                     /* houve um evento crítico (ex.: LP estágio 1) */
      investigacao: { vistos: [], inicio: null, segundos: null },  /* pistas opcionais do leito + tempo gasto (só registro, sem efeito no jogo) */
      historicoErros: [],                 /* cada erro clínico, na ordem em que aconteceu (para a revisão do relatório final) */
      filantropo: 0,                      /* pontos de acolhimento (decisão de 13/12): guardados, mas fora do IAS e do relatório */
      bloco1: {
        pistasVistas: [],                 /* índices das 6 pistas da Braden já clicadas */
        braden: ["", "", "", "", "", ""], /* resposta do jogador em cada item */
        bradenEnviada: false,
        bradenErros: [],                  /* true/false por item, depois de enviar */
        inspecaoVistos: [],               /* alvos vistos: "ombros", "calcanhares", "sacro" (cada par = 1 ponto) */
        tentativasDigito: 0,
        resultadoDigito: null             /* "branqueia" | "nao-branqueia" */
      },
      bloco2: {
        ajuda: false,                     /* pediu ajuda a um colega */
        angulo: 0,                        /* inclinação atual para a esquerda: 0 (de frente) | 15 | 30 | 90 */
        confirmado: false,                /* "Finalizar reposição" aceito com 30º → fase dos apoios */
        apoios: { costas: null, joelhos: null, panturrilha: null },   /* item posicionado em cada ponto */
        erros: []                         /* chaves dos erros já cobrados (cada erro custa só uma vez) */
      },
      bloco3: {
        fase: "fralda",                   /* "fralda" (suja) → "higiene" → "fralda-limpa" → "fim" */
        regiao: "sacral",                 /* região da higiene: "sacral" e depois "virilha" */
        etapa: "limpar",                  /* etapa da região: "limpar" → "secar" → "creme" */
        progresso: {                      /* 0 a 100 em cada etapa de cada região */
          sacral: { limpar: 0, secar: 0, creme: 0 },
          virilha: { limpar: 0, secar: 0, creme: 0 }
        },
        escoriacao: { sacral: false, virilha: false },   /* secou com fricção nesta região */
        semCreme: { sacral: false, virilha: false },     /* finalizou a etapa do creme sem passar */
        etapasVistas: ["limpar"],         /* etapas já alcançadas (destrava toalha e creme no inventário) */
        erros: []                         /* chaves dos erros já cobrados (cada erro custa só uma vez) */
      },
      bloco4: {
        observadas: [],                   /* áreas do prato já observadas: "carne", "pure", "gelatina" */
        marcada: null,                    /* opção da ficha: "excelente" | "adequada" | "insuficiente" */
        ingestaEnviada: false,
        escutou: false,                   /* fez a escuta ativa (opcional) */
        conduta: null,                    /* "ajuda" | "plantao" | "meta" */
        cabeceira: 0,                     /* ângulo da cabeceira: 0 a 60, de 15 em 15 */
        cabeceiraSubiu: false,            /* 15/12: vira true no 1º "subir"; libera "Oferecer copo d'água" */
        engasgou: false,
        hidratado: false,
        encaminhado: false,
        filantropo: [],                   /* chaves dos +150 já dados (cada um só uma vez) */
        erros: []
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

    /* O valor bruto do domínio pode ficar negativo (o relatório mostra assim, decisão de 24/11).
       O IAS é que conta no mínimo 0 por domínio (ver ias()). */
    penalizar(bloco, valor) {
      modelo.estado.pontos[bloco] -= valor;
    },

    /* Guarda um erro clínico para a revisão da partida no relatório final:
       { bloco, chave, texto, pontos, critico } */
    registrarErro(erro) {
      modelo.estado.historicoErros.push(Object.assign({ pontos: 0, critico: false }, erro));
    },

    /* Registra o bloco escolhido na priorização. Começar pelo Bloco 1 vale o bônus. */
    registrarPrioridade(bloco) {
      const e = modelo.estado;
      if (!e.ordem.includes(bloco)) e.ordem.push(bloco);
      if (e.ordem[0] === "b1") e.pontos.prioridade = CONFIG.bonusPrioridade;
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
