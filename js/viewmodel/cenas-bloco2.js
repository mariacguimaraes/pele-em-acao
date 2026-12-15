/*
  js/viewmodel/cenas-bloco2.js — as cenas do BLOCO 2 ("Mudar a posição e ajustar os apoios").
  Fluxo (revisão de 13/12):
    b2-intro → b2-virar (pedir ajuda; virar esq./dir. troca a imagem do Sr. João; indicador de inclinação no HUD;
    "Finalizar reposição" confirma o ângulo) → falas do inventário → b2-apoios (ficha do inventário à direita,
    arrastar o item até o ponto do corpo; arrastar de volta tira) → "Finalizar ajustes" → priorização.
  As regras ficam em js/model/regras-bloco2.js.
*/
(function () {
  const J = PA.jogo, M = PA.modelo, R2 = PA.regrasBloco2, CN = PA.cenarios;
  const T = () => PA.roteiro.bloco2;

  /* Centro de cada ponto de apoio (px do frame 1440×810) */
  /* Os dois calcanhares são UMA área só (o coxim vai entre/sob as pernas) */
  const PONTOS = { costas: [690, 400], joelhos: [676, 590], panturrilha: [716, 720] }   /* −29: Sr. João centralizado na cama (14/12) */;
  /* Área de soltar: nas costas é maior, cobrindo o lado das costas do tronco (14/12 (3): antes era difícil acertar) */
  const ALVO = { costas: [130, 190], joelhos: [70, 70], panturrilha: [70, 70] };
  const TAM_APOIO = { costas: [120, 80], joelhos: [90, 60], panturrilha: [110, 72] };
  const ENTRADA_AUXILIAR_MS = 700;
  const DESLOCA_INV = -180;   /* mesmo deslocamento da ficha de Braden (Bloco 1) */

  const SETA_B2 = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="seta-grad-b2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--btn3d-laranja-topo)"/><stop offset="1" stop-color="var(--btn3d-laranja-fim)"/></linearGradient></defs><path d="M16 8 Q12 6 12 12 V52 Q12 58 16 56 L54 35 Q58 32 54 29 Z" fill="url(#seta-grad-b2)"/><path d="M17 13 L49 31" stroke="var(--btn3d-laranja-brilho)" stroke-width="3" stroke-linecap="round" opacity=".9"/></svg>';
  const hudBloco = (titulo, info, extra = {}) => Object.assign({ titulo, pausar: true, info, tomEmPilula: true }, extra);

  /* Leito com o Sr. João na posição atual, o colega (se chamado) e os apoios já colocados */
  function leito(e, p = {}) {
    const d = CN.leito();
    /* Sem o Lixo Infectante nesta cena (14/12) */
    d.objetos = d.objetos.filter(o => o.asset !== "obj_lixeira");
    const joao = d.objetos.find(o => o.asset.startsWith("per_joao_dorsal"));
    joao.asset = R2.imagemJoao(p.ladoErrado);
    if (e.bloco2.ajuda) {
      /* O colega entra pela direita só no momento em que é chamado */
      const entrando = p.auxiliarAte && performance.now() < p.auxiliarAte;
      d.objetos.push({ asset: "per_auxiliar", x: PA.cenarios.CENTRO_LEITO + 299, y: 160, w: 300, h: 900, animacao: entrando ? "entrar-direita" : null });
    }
    /* 14/12 (2): travesseiro nas costas fica ATRÁS do Sr. João (entre o fundo e ele);
       coxim nos calcanhares troca a arte do Sr. João (joa_leito_esq-30_apoio-calcanhar), sem sobrepor o coxim solto;
       travesseiro entre os joelhos continua sobreposto (ainda não há arte do Sr. João com ele). */
    const ap = e.bloco2.apoios;
    if (ap.panturrilha === "coxim" && joao.asset === "joa_lateral-esq_30") joao.asset = "joa_apoios_panturrilha";
    Object.entries(ap).forEach(([k, item]) => {
      if (!item) return;
      if (k === "panturrilha" && item === "coxim") return;
      const [x, y] = PONTOS[k];
      const it = T().itens[item];
      /* 14/12 (3): travesseiro 2,25× maior (1,5 × 1,5) e atrás do Sr. João (costas e joelhos) */
      const esc = item === "travesseiro" ? 2.25 : 1, [w, h] = TAM_APOIO[k].map(v => v * esc);
      const obj = { asset: it.apoio || it.asset, x: x - w / 2, y: y - h / 2, w, h };
      if (item === "travesseiro") d.objetos.splice(d.objetos.indexOf(joao), 0, obj);
      else d.objetos.push(obj);
    });
    /* O rosto com dor aparece só no retrato do balão (roteiro-bloco2.js), não solto na cena (14/12) */
    return d;
  }

  /* Dock inferior (como no Figma): Pedir ajuda + Inventário */
  function dock(e, p, inventarioAtivo) {
    const b = e.bloco2, X = T();
    return [
      { id: "b2-ajuda", icone: PA.icone("ajuda-ramal"), rotulo: X.pedirAjuda, ativo: b.ajuda, desativado: b.ajuda,
        acao: () => {
          R2.pedirAjuda();
          J.atualizar({ auxiliarAte: performance.now() + ENTRADA_AUXILIAR_MS });
          setTimeout(() => J.falar([X.ajudaChegou], () => J.atualizar({ foco: "virar-esq" })), ENTRADA_AUXILIAR_MS);
        } },
      { id: "b2-inventario", icone: PA.icone("inventario"), rotulo: X.inventario, ativo: !!p.inv, desativado: !inventarioAtivo,
        acao: () => J.atualizar({ inv: true, invEm: performance.now(), foco: "item-travesseiro" }) }
    ];
  }

  /* ---------- Intro ---------- */
  J.registrar("b2-intro", {
    grupo: PA.roteiro.blocos.b2, nome: "Introdução",
    entrar() { J.falar(T().intro, () => J.ir("b2-virar")); },
    montar(e) { const d = leito(e); d.hud = hudBloco(T().titulo); return d; }
  });

  /* ---------- Pedir ajuda, virar e confirmar o ângulo ---------- */
  J.registrar("b2-virar", {
    grupo: PA.roteiro.blocos.b2, nome: "Pedir ajuda e reposicionamento",
    entrar(e, p) { p.foco = e.bloco2.ajuda ? "virar-esq" : "b2-ajuda"; },
    montar(e, p) {
      const d = leito(e, p), b = e.bloco2, X = T();
      d.hud = hudBloco(X.titulo, X.infoVirar, {
        dock: dock(e, p, false),
        inclinacao: { rotulo: X.inclinacao, valor: b.angulo, texto: X.inclinacaoValor(b.angulo), anuncio: X.inclinacaoAnuncio(b.angulo), marcas: [15, 30, 90] },
        direita: { id: "b2-finalizar-reposicao", rotulo: X.finalizarReposicao, classe: "branco", desativado: !b.angulo,
          pos: { x: PA.cenarios.CENTRO_LEITO - 150, y: 720, w: 300, h: 60 },   /* alinhado ao corpo do Sr. João, na base da tela */
          acao: () => {
            if (R2.confirmarAngulo() === "ok")
              return J.falar(X.angulo30.concat(X.inventarioIntro), () => J.ir("b2-apoios", { foco: "b2-inventario" }));
            J.falar(b.angulo === 90 ? X.angulo90 : X.angulo15, () => J.atualizar({ foco: "virar-dir" }));
          } }
      });
      const virar = lado => {
        const r = R2.virar(lado);
        if (r === "sem-ajuda") return J.falar(X.semAjuda, () => J.atualizar({ foco: "b2-ajuda" }));
        if (r === "fratura") {
          /* Mostra o Sr. João virado para a direita durante as falas; no fim ele volta a ficar de frente */
          J.atualizar({ ladoErrado: true });
          return J.falar(X.fratura, () => J.atualizar({ ladoErrado: false, foco: "virar-esq" }));
        }
        J.atualizar({ foco: lado === "esq" ? "virar-esq" : "virar-dir" });
      };
      d.escolhas = [
        /* Só setas (14/12). Visto de cima, a esquerda do paciente fica à DIREITA da tela:
           a seta da direita inclina para a esquerda dele, e vice-versa. */
        { id: "virar-dir", rotulo: SETA_B2, rotuloAria: X.virarDireita, x: PA.cenarios.CENTRO_LEITO - 291, y: 330, w: 110, h: 110, classe: "seta-corredor espelhada", acao: () => virar("dir") },
        { id: "virar-esq", rotulo: SETA_B2, rotuloAria: X.virarEsquerda, x: PA.cenarios.CENTRO_LEITO + 181, y: 330, w: 110, h: 110, classe: "seta-corredor", acao: () => virar("esq") }
      ];
      return d;
    }
  });

  /* ---------- Apoios: ficha do inventário + arrastar até o corpo ---------- */
  J.registrar("b2-apoios", {
    grupo: PA.roteiro.blocos.b2, nome: "Ajustar apoios",
    entrar(e, p) {
      p.foco = p.foco || "b2-inventario";
      /* Atalho do menu do protótipo: chega aqui já com 30º confirmados */
      if (!e.bloco2.confirmado) { e.bloco2.ajuda = true; e.bloco2.angulo = 30; e.bloco2.confirmado = true; }
    },
    montar(e, p) {
      const d = leito(e, p), b = e.bloco2, X = T();
      /* 14/12 (2): inventário aberto → cenário e Sr. João vão para a esquerda, como na ficha de Braden */
      const DX = p.inv ? DESLOCA_INV : 0;
      const anima = p.inv && performance.now() - (p.invEm || 0) < 400 ? "deslocar-ficha" : null;
      [...d.cenario, ...d.objetos].forEach(o => { o.x += DX; if (anima) o.animacao = anima; });

      const colocar = (ponto, item) => {
        const r = R2.colocar(ponto, item);
        if (r === "calcanhar") return J.falar(X.calcanhar, () => J.atualizar({ item: null, foco: "b2-ponto-panturrilha" }));
        if (r === "coxim-fora") return J.falar(X.coximFora, () => J.atualizar({ item: null, foco: "b2-ponto-" + ponto }));
        J.atualizar({ item: null, foco: "b2-ponto-" + ponto });
      };

      d.hotspots = Object.keys(PONTOS).map(k => {
        const [x, y] = PONTOS[k], item = b.apoios[k];
        return {
          id: "b2-ponto-" + k, ponto: k, x: x + DX, y, w: ALVO[k][0], h: ALVO[k][1],
          rotulo: X.pontoAria(X.pontos[k], item && X.itens[item].rotulo), visto: !!item,
          /* Teclado/clique: com item escolhido, coloca; sem item e com apoio, tira; senão, pede o item */
          acao: () => {
            if (p.item) return colocar(k, p.item);
            if (item) { R2.remover(k); return J.atualizar({ foco: "b2-ponto-" + k }); }
            J.falar([X.selecioneItem], () => J.atualizar({ inv: true, foco: "item-travesseiro" }));
          },
          /* Arrastar o apoio de volta (para fora do corpo) tira; até outro ponto, troca de lugar */
          arrastar: item ? {
            rotulo: X.itens[item].rotulo,
            soltar: destino => {
              if (destino === k) return;
              R2.remover(k);
              if (destino && destino !== "inventario") return colocar(destino, item);
              J.atualizar({ foco: "b2-ponto-" + k });
            }
          } : null
        };
      });

      /* Item escolhido (travesseiro, coxim): o ícone acompanha o cursor sobre os pontos do corpo, como a fralda no Bloco 3 */
      if (p.item && X.itens[p.item]) d.cursorItem = { asset: X.itens[p.item].asset, alvo: { x: 720, y: 450 }, sobre: "*" };
      d.hud = hudBloco(X.tituloApoios, X.infoApoios, {
        subtitulo: p.item ? X.selecioneOnde : "",
        /* Com a ficha aberta o dock some (como no Figma) */
        dock: p.inv ? null : dock(e, p, true),
        centroX: p.inv ? PA.cenarios.CENTRO_LEITO + DX : null,   /* título no eixo do Sr. João e dos apoios com o inventário aberto */
        direita: { id: "b2-finalizar", rotulo: X.finalizarAjustes, classe: "destaque",
          pos: p.inv ? { x: 1000, y: 740, w: 340, h: 56 } : { x: 550, y: 730, w: 340, h: 56 },   /* inventário aberto: embaixo da ficha */   /* 14/12: embaixo, como no Bloco 3 — a ficha aberta não cobre */
          desativado: !Object.values(b.apoios).some(Boolean), acao: finalizar }
      });
      if (p.inv) {
        d.hud.inventario = {
          titulo: X.inventario, aba: X.inventario, abas: PA.roteiro.bloco3.abas, abaAtiva: p.aba || "apoios",
          /* Catálogo completo (14/12): a aba "Higiene e barreira" já aparece, com os itens travados até o Bloco 3 */
          trocarAba: id => J.atualizar({ aba: id, foco: "aba-" + id }),
          itens: (p.aba === "higiene"
            ? Object.entries(PA.roteiro.bloco3.itens).map(([k, it]) => ({
                id: "item-" + k, chave: k, rotulo: it.rotulo, asset: it.asset, bloqueado: true,
                rotuloAria: PA.roteiro.bloco3.travadoAria(it.rotulo), selecionado: false, escolher: () => {}, soltar: () => {} }))
            : Object.entries(X.itens).map(([k, it]) => ({
            id: "item-" + k, chave: k, rotulo: it.rotulo, asset: it.asset, bloqueado: !!it.bloqueado,
            rotuloAria: it.bloqueado ? X.bloqueadoAria(it.rotulo) : it.rotulo + (p.item === k ? " (escolhido)" : ""),
            selecionado: p.item === k,
            escolher: () => J.atualizar({ item: p.item === k ? null : k, foco: p.item === k ? "item-" + k : "b2-ponto-costas" }),
            soltar: destino => { if (destino && destino !== "inventario") colocar(destino, k); }
          }))),
          fechar: () => J.atualizar({ inv: false, item: null, foco: "b2-inventario" })
        };
      }
      return d;
    }
  });

  function finalizar() {
    const X = T(), faltas = R2.finalizar();
    const falas = faltas.map(f => ({ costas: X.faltaCostas, joelhos: X.faltaJoelhos, panturrilha: X.faltaPanturrilha })[f]);
    if (!falas.length) falas.push(X.acerto);
    falas.push(X.fim);
    J.atualizar({ inv: false, item: null });
    J.falar(falas, () => { M.marcarFeito("b2"); PA.transicao(() => J.ir("priorizacao")); });
  }
})();
