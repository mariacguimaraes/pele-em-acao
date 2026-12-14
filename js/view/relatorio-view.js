/*
  js/view/relatorio-view.js — desenha a Tela Final a partir de d.relatorio. Não decide regra nenhuma.
  Base visual: Figma "Relatório/ Finalização/ Resultados".
    Painel com aba "Desempenho do plantão", sobre o quarto (o pause continua visível).
    Coluna esquerda: "Você tirou: N pontos" + uma linha por domínio (nome | valor)
                     + Revisão da partida (decisão C10/C13; rola)
    Cartão direito:  "Parabéns!" + recompensas (ou aviso sem recompensa)
                     + desfecho do Sr. João (TXT-133/134) + selos + "Jogue novamente…" + "Voltar para o menu"
  Estados dos selos/bônus: conquistado | bloqueado — escritos em texto, não só por cor.
*/
window.PA = window.PA || {};

PA.relatorioView = (function () {
  const el = (tag, classe, texto) => {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  };

  function linhaDominio(dom, X) {
    const li = el("li", "rel-linha" + (dom.valor < 0 ? " negativo" : ""));
    li.setAttribute("aria-label", X.dominioAria(dom.nome, dom.valor, dom.max));
    li.append(el("span", "rel-linha-nome", dom.nome), el("span", "rel-linha-valor", String(dom.valor)));
    return li;
  }

  function itemRevisao(e, X) {
    const li = el("li", "rel-erro" + (e.critico ? " critico" : ""));
    const topo = el("div", "rel-erro-topo");
    topo.append(el("span", "rel-erro-onde", e.onde));
    if (e.critico) topo.append(el("span", "rel-etiqueta-critico", X.criticoEtiqueta));
    topo.append(el("span", "rel-erro-pontos", X.pontosPerdidos(e.pontos)));
    li.append(topo, el("p", "rel-erro-texto", e.texto));
    return li;
  }

  function desenhar(camada, R) {
    if (!R) return;
    const X = R.textos;
    const painel = el("section", "rel");
    painel.setAttribute("aria-labelledby", "rel-titulo");

    /* Aba */
    const aba = el("h1", "rel-aba", X.titulo);
    aba.id = "rel-titulo";
    aba.tabIndex = -1;
    aba.dataset.id = "relatorio-titulo";

    /* Coluna esquerda */
    const esq = el("div", "rel-esq");
    const total = el("h2", "rel-total", X.voceTirou(R.ias.valor));
    total.setAttribute("aria-label", `${X.voceTirou(R.ias.valor)} de ${R.ias.max}`);
    const linhas = el("ul", "rel-linhas");
    R.dominios.forEach(d => linhas.append(linhaDominio(d, X)));
    /* "Você tirou" fica fixo; o resto da coluna rola (14/12) */
    const rolaEsq = el("div", "rel-rola");
    rolaEsq.tabIndex = 0;
    esq.append(total, rolaEsq);
    rolaEsq.append(linhas);
    if (R.dominios.some(d => d.valor < 0)) rolaEsq.append(el("p", "rel-nota", X.negativoNota));
    rolaEsq.append(el("h2", "rel-h3", X.revisaoTitulo));
    if (R.revisao.length) {
      const rev = el("ol", "rel-revisao");
      rev.tabIndex = 0;
      rev.setAttribute("aria-label", X.revisaoAria);
      R.revisao.forEach(e => rev.append(itemRevisao(e, X)));
      rolaEsq.append(rev);
    } else rolaEsq.append(el("p", "rel-vazio", X.revisaoVazia));

    /* Cartão direito */
    const cartao = el("div", "rel-cartao-dir");
    const dir = el("div", "rel-rola");   /* conteúdo rola; os botões ficam fixos embaixo */
    dir.tabIndex = 0;
    cartao.append(dir);
    const liberados = R.bonus.filter(b => b.liberado);
    if (liberados.length) {
      dir.append(el("h2", "rel-parabens", X.parabens), el("p", "rel-forte", liberados.length > 1 ? X.desbloqueouVarias : X.desbloqueouUma));
      const lista = el("ul", "rel-recompensas");
      liberados.forEach(b => {
        const li = el("li", "rel-recompensa");
        li.append(PA.assetsView.criar(b.asset, null, { decorativo: true }), el("span", null, b.nome));
        lista.append(li);
      });
      dir.append(lista, el("p", null, X.proximas));
    } else {
      dir.append(el("h2", "rel-parabens", X.bonusTitulo), el("p", null, X.semRecompensa));
    }

    const des = el("div", "rel-desfecho " + R.desfecho.id);
    des.append(el("strong", null, `${X.desfechoTitulo} · ${R.desfecho.rotulo}`), el("p", null, R.desfecho.texto));
    dir.append(des);

    dir.append(el("h3", "rel-h3", X.selosTitulo));
    /* Só os selos conquistados (pedido de 13/12) */
    const ganhos = R.selos.filter(s => s.conquistado);
    const selos = el("ul", "rel-selos");
    if (!ganhos.length) dir.append(el("p", "rel-vazio", X.semSelos));
    ganhos.forEach(s => {
      const li = el("li", "rel-selo " + (s.conquistado ? "ok" : "bloqueado"));
      li.title = s.descricao;
      li.setAttribute("aria-label", `${s.nome}, ${s.conquistado ? X.conquistado : X.bloqueado}. ${s.descricao}`);
      li.append(PA.assetsView.criar(s.asset, null, { decorativo: true }), el("span", "rel-selo-nome", s.nome));
      selos.append(li);
    });
    if (ganhos.length) dir.append(selos);

    const rod = el("div", "rel-rodape");
    R.acoes.forEach(a => {
      const b = el("button", "btn estatico " + a.classe);
      b.type = "button";
      b.dataset.id = a.id;
      b.textContent = a.rotulo;
      b.addEventListener("click", a.acao);
      rod.append(b);
    });
    cartao.append(rod);

    const corpo = el("div", "rel-corpo");
    corpo.append(esq, cartao);
    painel.append(aba, corpo);
    camada.append(painel);

    /* Sequência dos selos: sombra por cima do relatório + selo grande com zoom + nome ("taranã").
       Durante a sequência o painel espera (inert). A sombra inteira é um botão: clicar ou Enter pula. */
    const c = R.celebracao;
    if (c) {
      painel.inert = true;
      const camadaSelo = el("button", "rel-celebra" + (c.saindo ? " saindo" : ""));
      camadaSelo.type = "button";
      camadaSelo.dataset.id = "relatorio-celebra";
      camadaSelo.setAttribute("aria-label", `${c.anuncio}. ${c.pular}`);
      const selo = el("div", "rel-celebra-selo");
      selo.dataset.chave = c.chave;
      /* Raios de luz girando atrás do selo (efeito "ganhou!"); decorativo */
      const raios = el("div", "rel-celebra-raios");
      raios.setAttribute("aria-hidden", "true");
      selo.append(raios);
      selo.append(PA.assetsView.criar(c.asset, null, { decorativo: true }), el("span", "rel-celebra-nome", c.nome));
      camadaSelo.append(selo);
      camadaSelo.addEventListener("click", c.acao);
      camada.append(camadaSelo);
      const aviso = document.getElementById("anuncio-palco");
      if (aviso && aviso.textContent !== c.anuncio) aviso.textContent = c.anuncio;
    }
  }

  return { desenhar };
})();
