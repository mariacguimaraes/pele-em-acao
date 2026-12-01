/*
  js/viewmodel/cenarios.js — "fundos prontos" reaproveitados por várias cenas.
  Cada função devolve o que vai na camada 1 (cenário) e na camada 2 (objetos),
  com posições em px do frame 1440×810 do Figma.
*/
window.PA = window.PA || {};

PA.cenarios = {
  /* Ocupa o palco inteiro */
  cheio: id => ({ asset: id, x: 0, y: 0, w: 1440, h: 810 }),

  quartoAbertura() {
    return { cenario: [PA.cenarios.cheio("bg_quarto")], objetos: [] };
  },

  /* Quarto do Sr. João visto de cima, com os móveis e o paciente */
  leito() {
    return {
      cenario: [PA.cenarios.cheio("bg_quarto_cima")],
      objetos: [
        { asset: "obj_regua_gases", x: 575, y: 60, w: 290, h: 46 },
        { asset: "obj_lixeira", x: 320, y: 300, w: 56, h: 80 },
        { asset: "obj_mesa_cabeceira_esquerda", x: 0, y: 430, w: 300, h: 180 },
        { asset: "obj_mesa_cabeceira_direita", x: 1140, y: 430, w: 300, h: 180 },
        { asset: "obj_bandeja_copo", x: 1170, y: 330, w: 230, h: 70 },
        { asset: "per_joao_dorsal", x: 560, y: 120, w: 320, h: 690 }
      ]
    };
  },

  /* Corredor da seleção de caso: um quarto por caso, lado a lado (cada quarto tem a largura do palco).
     Devolve as CAMADAS do corredor; cada uma anda numa velocidade (parallax):
       fundo (camada 1) · 0,5 → as paredes andam devagar
       portas (camada 2) · 1  → portas e pacientes andam junto com o "chão"
       frente (camada 2)  · 1,4 → pilares em primeiro plano passam mais rápido
     As posições são em px do trilho (o quarto i começa em i × 1440). */
  corredor(casos) {
    const Q = PA.cenarios.LARGURA_QUARTO, n = casos.length;
    const V = { fundo: 0.5, portas: 1, frente: 1.4 };
    const portas = [];
    casos.forEach((c, i) => {
      const x0 = i * Q;
      if (c.porta === "aberta") {
        portas.push({ asset: "obj_porta_quarto_aberta", x: x0 + 150, y: 150, w: 340, h: 560, decorativo: true });
        portas.push({ asset: c.paciente, x: x0 + 190, y: 290, w: 260, h: 300, decorativo: true });
      } else {
        portas.push({ asset: "obj_porta_quarto_fechada", x: x0 + 150, y: 150, w: 340, h: 560, decorativo: true });
        portas.push({ asset: c.paciente, x: x0 + 220, y: 210, w: 200, h: 170, decorativo: true });
        portas.push({ janela: true, x: x0 + 220, y: 210, w: 200, h: 170 });   /* vidro opaco por cima da paciente */
      }
    });
    /* Um pilar entre cada par de quartos: no meio da troca ele passa por x≈600 da tela */
    const frente = [];
    for (let k = 0; k < n - 1; k++) frente.push({ asset: "obj_corredor_pilar", x: 600 + (k + 0.5) * Q * V.frente, y: 0, w: 140, h: 810, decorativo: true });
    return [
      { id: "fundo", camada: "cenario", velocidade: V.fundo, itens: [{ asset: "bg_corredor", x: 0, y: 0, w: Q + (n - 1) * Q * V.fundo, h: 810, decorativo: true }] },
      { id: "portas", camada: "objetos", velocidade: V.portas, itens: portas },
      { id: "frente", camada: "objetos", velocidade: V.frente, itens: frente }
    ];
  },
  LARGURA_QUARTO: 1440,

  /* Close da região sacral (dígito-pressão). MANCHA_SACRO = onde está a mancha (o alvo do teste). */
  MANCHA_SACRO: { x: 620, y: 230, w: 200, h: 200 },
  sacro() {
    return {
      cenario: [PA.cenarios.cheio("bg_sacro_close")],
      objetos: [Object.assign({ asset: "obj_sacro_mancha" }, PA.cenarios.MANCHA_SACRO)]
    };
  }
};
