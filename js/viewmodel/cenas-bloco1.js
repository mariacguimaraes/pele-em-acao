/*
  js/viewmodel/cenas-bloco1.js — as cenas do BLOCO 1 ("Conhecer o paciente e avaliar a pele").
  Fluxo: intro → Braden (pistas + ficha) → gabarito/devolutiva → inspeção → dígito-pressão → pele negra → volta à priorização.
  As regras (corrigir, pontuar, decidir o resultado) ficam em js/model/regras-bloco1.js.
*/
(function () {
  const J = PA.jogo, M = PA.modelo, RB = PA.regrasBloco1, CN = PA.cenarios;
  const T = () => PA.roteiro.bloco1;   /* textos do bloco */

  /* HUD comum do bloco: título + pausa + (opcional) informações */
  const hudBloco = (titulo, info, extra = {}) => Object.assign({ titulo, pausar: true, info }, extra);
  /* Botão fixo de consulta "Pele negra": visível o tempo todo nas cenas de avaliação da pele */
  /* Botão "Pele negra" removido do jogo (decisão 14/12). O conteúdo continua em roteiro-bloco1.js caso volte. */

  /* ---------- Cena 1 · Introdução ---------- */
  J.registrar("b1-intro", {
    grupo: PA.roteiro.blocos.b1, nome: "Introdução",
    entrar() {
      RB.reiniciarBloco();
      J.falar(T().intro, () => J.ir("b1-braden"));
    },
    montar() {
      const d = CN.leito();
      d.hud = hudBloco(T().titulo);
      return d;
    }
  });

  /* ---------- Cena 1 · Escala de Braden ---------- */
  const PISTAS_BRADEN = [
    /* x/y = centro. Sr. João centralizado na cama (x 691, 14/12) */
    /* 14/12 (2): +29 px — Sr. João e a cama no centro do palco (x 720) */
    [720, 245, 110, 110],                              /* rosto */
    [720, 520, 180, 90],                               /* fralda */
    [[570, 450, 44, 340], [871, 450, 44, 340]],        /* pernas → as duas grades laterais da maca, áreas separadas */
    [[634, 440, 54, 260], [811, 440, 54, 260]],        /* braços */
    [395, 254, 160, 72],                               /* bandeja de comida */
    [829, 650, 60, 130]                                /* sacro / lençol: o lençol ao lado da perna direita */
  ];

  const DESLOCA_FICHA = -180;   /* Sr. João vai de x 691 para 511; a bandeja não encosta no botão Informações */

  J.registrar("b1-braden", {
    grupo: PA.roteiro.blocos.b1, nome: "Escala de Braden",
    montar(e, p) {
      const b = e.bloco1, F = T().ficha;
      const d = CN.leito();
      /* Sem o Lixo Infectante nesta cena (14/12) */
      d.objetos = d.objetos.filter(o => o.asset !== "obj_lixeira");
      /* Ficha aberta: o cenário inteiro desliza para a esquerda (como no inventário do Bloco 3),
         para o Sr. João e todas as pistas ficarem livres ao lado da ficha. */
      const DX = p.ficha ? DESLOCA_FICHA : 0;
      const anima = p.ficha && performance.now() - (p.fichaEm || 0) < 400 ? "deslocar-ficha" : null;
      [...d.cenario, ...d.objetos].forEach(o => { o.x += DX; o.animacao = anima; });
      /* Pista com várias áreas (braços, grades da maca) = um alvo só: hover, foco e clique valem para as duas */
      d.hotspots = T().pistas.map((pista, i) => {
        const multi = Array.isArray(PISTAS_BRADEN[i][0]);
        const areas = (multi ? PISTAS_BRADEN[i] : [PISTAS_BRADEN[i]]).map(([x, y, w, h]) => ({ x: x + DX, y, w, h }));
        return Object.assign(multi ? { partes: areas } : Object.assign({ forma: "area" }, areas[0]), {
          id: "braden-pista-" + i, semFundo: true, rotulo: pista.rotulo, visto: b.pistasVistas.includes(i),
          acao: () => { if (!b.pistasVistas.includes(i)) b.pistasVistas.push(i); J.falar([pista.fala]); }
        });
      });
      d.hud = hudBloco(T().titulo, T().infoBraden);
      d.hud.tituloGrande = true;   /* retângulo do título maior nesta tela (referência 14/12) */
      if (p.ficha) {
        /* Ficha aberta: 6 acordeões (um aberto por vez, p.aberto). Fecha pelo nome da escala,
           arrastando para a direita ou com Esc. */
        const fechar = () => J.atualizar({ ficha: false, aberto: null, foco: "ficha-aba" });
        d.hud.centroX = 453;   /* título entre o pause e a ficha (referência do Figma, 14/12) */
        d.hud.ficha = {
          titulo: F.titulo, aba: F.aba,
          selecione: F.selecione,
          itens: T().braden.map((it, i) => ({ id: "braden-" + i, rotulo: `${i + 1}. ${it.item}`, opcoes: it.opcoes, valor: b.braden[i], aberto: p.aberto === i })),
          alternar: i => J.atualizar({ aberto: p.aberto === i ? null : i, foco: "braden-" + i }),
          aoMudar: (i, v) => { b.braden[i] = v; J.atualizar({ aberto: null, foco: "braden-" + i }); },
          status: F.preenchidos(RB.quantosPreenchidos(), T().braden.length),
          fechar,
          enviar: { id: "ficha-enviar", rotulo: F.enviar, desativado: !RB.fichaCompleta(), acao: () => J.ir("b1-gabarito") }
        };
      } else {
        d.hud.aba = { id: "ficha-aba", rotulo: F.aba, acao: () => J.atualizar({ ficha: true, fichaEm: performance.now(), foco: "braden-0" }) };
      }
      return d;
    }
  });

  /* ---------- Cena 1.1 · Gabarito e devolutiva ---------- */
  /* Fases: intro (falas de envio) → tabela (ficha completa + "Continuar") → feedback (falas da Camila
     por cima da ficha; a linha comentada fica em destaque) → revisar (ficha + "Continuar") → fechamento → inspeção. */
  J.registrar("b1-gabarito", {
    grupo: PA.roteiro.blocos.b1, nome: "Gabarito e devolutiva",
    entrar(e, p) {
      p.fase = "intro";
      J.falar(T().envio, () => {
        const r = RB.enviarBraden();
        J.atualizar({ fase: "tabela", resultado: r, foco: "gabarito-continuar" });
      });
    },
    montar(e, p) {
      const d = CN.leito();
      d.hud = hudBloco(T().titulo);
      if (["tabela", "feedback", "revisar"].includes(p.fase) && p.resultado) {
        const G = T().gabarito, b = e.bloco1, r = p.resultado;
        d.destaqueDuranteFala = true;   /* a fala comenta a ficha: ela fica fora da sombra */
        d.painel = {
          tipo: "gabarito", semVeu: true,
          /* Sem fala: ficha grande. Com a fala da Camila: tamanho padrão, com o balão na frente (14/12) */
          ...(p.fase === "feedback" || p.fase === "fechamento" ? { x: 230, y: 24, w: 980, h: 560 } : { x: 150, y: 16, w: 1140, h: 690 }),
          titulo: G.titulo, aba: T().ficha.aba,
          colunas: [G.colunaGabarito, G.colunaJogador],
          acertos: G.acertos(r.acertos), erros: G.erros(r.erros),
          pontos: [G.pontos(RB.somaGabarito()), G.pontos(RB.somaJogador())],
          linhas: T().braden.map((it, i) => ({
            item: `${i + 1}. ${it.item}`,
            seu: it.opcoes[Number(b.braden[i]) - 1] || "—",
            certo: it.opcoes[it.gabarito - 1],
            errou: b.bradenErros[i]
          })),
          marcaErro: G.marcaErro, rotuloErro: G.rotuloErro,
          continuar: p.fase === "tabela" ? { id: "gabarito-continuar", rotulo: G.continuar, classe: "primario", acao: () => {
              /* Cada fala de erro leva o número do item (item: i): a ficha destaca essa linha enquanto a fala aparece */
              const erros = b.bradenErros;
              const devolutiva = r.erros
                ? T().feedbackErro.map((f, i) => Object.assign({ item: i }, f)).filter((_, i) => erros[i])
                : [T().feedbackAcerto];
              J.atualizar({ fase: "feedback" });
              J.falar(devolutiva, () => J.atualizar({ fase: "revisar", foco: "gabarito-continuar" }));
            } }
            : p.fase === "revisar" ? { id: "gabarito-continuar", rotulo: G.continuar, classe: "primario",
            acao: () => { J.atualizar({ fase: "fechamento" }); J.falar(T().fechamento, () => J.ir("b1-inspecao")); } } : null
        };
      }
      return d;
    }
  });

  /* ---------- Cena 2 · Inspeção das proeminências ósseas ----------
     Cada alvo tem uma ou mais "partes" (os círculos desenhados). Um par = um alvo só:
     hover, foco, clique e "visto" valem para os dois círculos juntos. */
  const PONTOS_INSPECAO = {
    /* Retângulos no formato do corpo do Sr. João (joa_leito_dorsal, centralizado em x 720) */
    /* 14/12 (2): +29 px, alinhados ao Sr. João centralizado na cama (x 720) */
    ombros: [[657, 330, 64, 56], [783, 330, 64, 56]],
    calcanhares: [[661, 770, 56, 40], [779, 770, 56, 40]],
    sacro: [[720, 510, 150, 108]]
  };

  J.registrar("b1-inspecao", {
    grupo: PA.roteiro.blocos.b1, nome: "Inspeção da pele",
    montar(e) {
      const I = T().inspecao, vistos = e.bloco1.inspecaoVistos;
      const d = CN.leito();
      d.hotspots = Object.entries(PONTOS_INSPECAO).map(([k, partes]) => ({
        id: "inspecao-" + k, partes: partes.map(([x, y, w, h]) => ({ x, y, w, h })),
        rotulo: I.pontos[k].rotulo, visto: vistos.includes(k),
        acao: () => { if (!vistos.includes(k)) vistos.push(k); J.falar([I.pontos[k].fala]); }
      }));
      d.hud = hudBloco(I.titulo, I.info);
      if (vistos.includes("sacro")) {
        /* A ferramenta aparece ao ver o sacro, mas só funciona depois de inspecionar TODOS os pontos */
        const tudo = Object.keys(PONTOS_INSPECAO).every(k => vistos.includes(k));
        d.hud.dock = [{ id: "ferramenta-digito", icone: PA.icone("digito-pressao"), rotulo: I.ferramenta, desativado: !tudo, acao: () => J.ir("b1-digito") }];
        d.hud.dockLado = "esquerda";   /* fora do centro, para não cobrir o paciente */
      }
      return d;
    }
  });

  /* ---------- Cena 2 · Dígito-pressão ---------- */
  J.registrar("b1-digito", {
    grupo: PA.roteiro.blocos.b1, nome: "Dígito-pressão",
    entrar(e, p) {
      const D = T().digito, s = M.CONFIG.segundosDigito;
      if (e.bloco1.resultadoDigito) { p.resultado = e.bloco1.resultadoDigito; p.fase = "fim"; return; }
      /* Durante a instrução, um recorte de foco (spotlight) mostra onde pressionar: a mancha */
      p.fase = "instrucao";
      /* dispensar: sem botão de avançar; o balão some no primeiro clique em qualquer lugar */
      J.falar([Object.assign({ dispensar: true }, D.instrucao(s))], () => J.atualizar({ fase: null, foco: "digito" }));
    },
    montar(e, p) {
      const D = T().digito, s = M.CONFIG.segundosDigito;
      const d = CN.sacro();
      const MANCHA = CN.MANCHA_SACRO;
      if (p.fase === "instrucao") d.spotlight = { x: MANCHA.x - 30, y: MANCHA.y - 30, w: MANCHA.w + 60, h: MANCHA.h + 60, raio: 24 };
      if (p.resultado) {
        d.objetos.push(Object.assign({ asset: p.resultado === "branqueia" ? "obj_sacro_mancha_branqueia" : "obj_sacro_mancha_lp1" }, MANCHA));
        /* Teste concluído: close na região avaliada, centrado na mancha (eixo x = 720, igual ao título e à pílula) */
        if (!p.fase) d.spotlight = { x: MANCHA.x - 30, y: MANCHA.y - 30, w: MANCHA.w + 60, h: MANCHA.h + 60, raio: 24 };
      }
      /* tomEmPilula: "Atenção" e "Alerta crítico" aparecem numa pílula abaixo do título, não no nome da Camila */
      d.hud = hudBloco(D.titulo, D.instrucao(s).texto, { tomEmPilula: true });
      d.digito = {
        /* O alvo é a própria mancha. As 5 bolinhas ficam numa coluna à esquerda dela, da mesma altura. */
        id: "digito", alvo: MANCHA,
        /* 5 bolinhas numa linha acima da mancha, centralizadas com o título da cena */
        esferas: { x: 720 - 105, y: 196, w: 210, h: 36 },
        /* Branqueamento: joa_sacral_branqueada vai aparecendo (opacidade 0 → 1) ao longo dos 15 s */
        branqueamento: Object.assign({ asset: "obj_sacro_mancha_branqueia" }, MANCHA),
        mao: { w: 180, h: 330 },   /* 150% (14/12) */
        asset: "obj_mao_luva", rotulo: D.rotuloBotao(s), segundos: s, ciclo: M.CONFIG.cicloDigito || 3,
        variante: PA.variantes.get("esferas"),
        desativado: !!p.resultado,
        aoSoltar: seg => {
          const r = RB.avaliarDigito(seg);
          if (r === "curto") return J.falar([Object.assign({ dispensar: true }, D.soltouCedo(s))], () => J.atualizar({ foco: "digito" }));
          J.atualizar({ resultado: r });
          const falas = (r === "branqueia" ? D.branqueia : D.naoBranqueia).concat(D.humanizacao);
          J.falar(falas, () => J.atualizar({ fase: "fim", foco: "concluir-avaliacao" }));
        }
      };
      /* A pele negra deixou de ser uma etapa: virou consulta (botão fixo no HUD). Aqui o bloco termina. */
      if (p.fase === "fim") {
        /* Centralizado e no fim da tela */
        d.escolhas = [{ id: "concluir-avaliacao", rotulo: D.concluir, x: 530, y: 712, w: 380, h: 68, classe: "destaque",
          acao: () => { M.marcarFeito("b1"); PA.transicao(() => J.ir("priorizacao")); } }];
      }
      return d;
    }
  });

})();
