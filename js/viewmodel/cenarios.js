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

  /* Close da região sacral (dígito-pressão) */
  sacro() {
    return {
      cenario: [PA.cenarios.cheio("bg_sacro_close")],
      objetos: [{ asset: "obj_sacro_mancha", x: 620, y: 230, w: 200, h: 200 }]
    };
  }
};
