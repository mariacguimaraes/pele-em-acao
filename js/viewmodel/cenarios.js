/*
  js/viewmodel/cenarios.js — "fundos prontos" reaproveitados por várias cenas.
  Cada função devolve o que vai na camada 1 (cenário) e na camada 2 (objetos),
  com posições em px do frame 1440×810 do Figma.
*/
window.PA = window.PA || {};

PA.cenarios = {
  /* Ocupa o palco inteiro */
  /* Centro da cama no fundo bg_quarto_com-cama (medido em 14/12). O Sr. João e todas as áreas
     de clique no corpo dele usam este valor, em todas as cenas. */
  /* 14/12: o fundo é ampliado 1500 × 844 (4,2%) e sobe 17 px para a cama ficar no centro do palco (x 720).
     Sem a ampliação a cama ficava em x 691. Áreas de clique sobre móveis do fundo usam noFundo(). */
  CENTRO_LEITO: 720,
  FUNDO_LEITO: { x: 0, y: -17, w: 1500, h: 844 },
  /* Converte uma área medida no fundo original (1440 × 810) para o fundo ampliado */
  noFundo: r => { const s = 1500 / 1440; return { x: r.x * s, y: r.y * s - 17, w: r.w * s, h: r.h * s }; },

  cheio: id => ({ asset: id, x: 0, y: 0, w: 1440, h: 810 }),

  quartoAbertura() {
    return { cenario: [PA.cenarios.cheio("bg_inicio")], objetos: [] };
  },

  /* Quarto do Sr. João visto de cima, com os móveis e o paciente */
  leito(opcoes = {}) {
    return {
      cenario: [Object.assign({ asset: "bg_quarto_cima" }, PA.cenarios.FUNDO_LEITO)],
      /* bg_quarto_com-cama já traz régua, bandeja e cômodas: viram só áreas de clique (hotspots).
         Lixeira (lixo infectante) só quando a cena pede (Bloco 3, descarte da fralda) — decisão 14/12.
         O Sr. João centralizado sobre a cama do fundo. */
      objetos: [
        ...(opcoes.lixeira ? [{ asset: "obj_lixeira", x: 24, y: 556, w: 128, h: 232 }] : []),
        /* 14/12 (2): persistência — depois do Bloco 3 (fralda limpa colocada), o Sr. João fica de fralda limpa */
        { asset: PA.modelo && PA.modelo.estado && PA.modelo.estado.bloco3 && PA.modelo.estado.bloco3.fase === "fim" ? "per_joao_dorsal_fralda-limpa" : "per_joao_dorsal", x: PA.cenarios.CENTRO_LEITO - 148, y: 196, w: 296, h: 640 }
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
    const V = { fundo: 0.5, portas: 1 };
    /* Arte entregue (13/12): 2160×1536 → no palco, 810 px de altura e 1139 de largura (sem zoom, proporção original).
       bg_corredor_vao tem um vão transparente (x 285–633, y 112–810 já em escala): o paciente fica ATRÁS dele. */
    const TW = 1139, VAO = { x: 285, y: 112, w: 348, h: 698 };
    const portas = [];
    casos.forEach((c, i) => {
      const tx = i * Q - 139;                        /* centro do vão em x ≈ 320 do quarto (onde ficava a porta) */
      /* paciente um pouco maior que o vão, para não aparecer borda */
      portas.push({ asset: c.paciente, x: tx + VAO.x - 10, y: VAO.y - 20, w: VAO.w + 20, h: VAO.h + 30, decorativo: true });
      portas.push({ asset: "bg_corredor_vao", x: tx, y: 0, w: TW, h: 810, decorativo: true });
      if (c.porta === "fechada")                    /* porta fechada sobreposta ao vão, mesma proporção do paciente */
        portas.push({ asset: "obj_porta_quarto_fechada", x: tx + VAO.x - 4, y: VAO.y - 4, w: VAO.w + 8, h: VAO.h + 8, decorativo: true });
    });
    /* Fundo: bg_corredor_parede repetida, andando na metade da velocidade (parallax) */
    const largura = Q + (n - 1) * Q * V.fundo + TW, fundo = [];
    for (let x = -TW / 2; x < largura; x += TW - 2) fundo.push({ asset: "bg_corredor", x, y: 0, w: TW, h: 810, decorativo: true });
    return [
      { id: "fundo", camada: "cenario", velocidade: V.fundo, itens: fundo },
      { id: "portas", camada: "objetos", velocidade: V.portas, itens: portas }
    ];
  },
  LARGURA_QUARTO: 1440,

  /* Close da região sacral (dígito-pressão). MANCHA_SACRO = onde está a mancha (o alvo do teste). */
  /* 14/12: a mancha, o Sr. João, o título e o spotlight ficam todos no eixo central (x = 720). */
  MANCHA_SACRO: { x: 610, y: 270, w: 220, h: 220 },
  /* Sr. João de costas — arte em alta (Topaz Gigapixel 2×, 2244 × 4296, entregue 14/12).
     Exibida com 1100 px de largura (um pouco mais de zoom que a versão anterior).
     O foco é a região sacral, logo acima da fralda: da fralda aparece só a faixa da cintura.
     SACRO_PONTO = ponto da arte (px do arquivo) que cai no centro da mancha. */
  SACRO_ARTE: { w: 2244, h: 4296 },
  SACRO_LARGURA: 1100,
  SACRO_PONTO: { x: 1122, y: 1440 },
  sacro() {
    const CN = PA.cenarios, M = CN.MANCHA_SACRO, A = CN.SACRO_ARTE, Z = CN.SACRO_LARGURA / A.w;
    const w = Math.round(A.w * Z), h = Math.round(A.h * Z);
    const cx = M.x + M.w / 2, cy = M.y + M.h / 2;
    return {
      /* Lençol ao fundo (as laterais aparecem porque a imagem não ocupa a largura toda) */
      cenario: [CN.cheio("bg_higiene_close"),
                { asset: "bg_sacro_close", x: Math.round(cx - CN.SACRO_PONTO.x * Z), y: Math.round(cy - CN.SACRO_PONTO.y * Z), w, h }],
      objetos: []   /* sem círculo de mancha: o branqueamento aparece durante o teste (tela-view → desenharDigito) */
    };
  }
};
