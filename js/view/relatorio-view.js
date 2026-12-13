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
    esq.append(total, linhas);
    if (R.dominios.some(d => d.valor < 0)) esq.append(el("p", "rel-nota", X.negativoNota));
    esq.append(el("h2", "rel-h3", X.revisaoTitulo));
    if (R.revisao.length) {
      const rev = el("ol", "rel-revisao");
      rev.tabIndex = 0;
      rev.setAttribute("aria-label", X.revisaoAria);
      R.revisao.forEach(e => rev.append(itemRevisao(e, X)));
      esq.append(rev);
    } else esq.append(el("p", "rel-vazio", X.revisaoVazia));

    /* Cartão direito */
    const dir = el("div", "rel-cartao-dir");
    const liberados = R.bonus.filter(b => b.liberado);
    if (liberados.length) {
      dir.append(el("h2", "rel-parabens", X.parabens), el("p", "rel-forte", liberados.length > 1 ? X.desbloqueouVarias : X.desbloqueouUma));
      const lista = el("ul", "rel-recompensas");
      liberados.forEach(b => {
        const li = el("li", "rel-recompensa");
        li.append(PA.assetsView.criar(b.asset, null, { decorativo: true }), el("span", null, b.nome));
        lista.append(li);
      });
      dir.append(lista);
      liberados.forEach(b => dir.append(el("p", null, b.id === "colchao" ? X.explicaColchao : X.explicaPelicula)));
      dir.append(el("p", null, X.proximas));
    } else {
      dir.append(el("h2", "rel-parabens", X.bonusTitulo), el("p", null, X.semRecompensa));
    }

    const des = el("div", "rel-desfecho " + R.desfecho.id);
    des.append(el("strong", null, `${X.desfechoTitulo} · ${R.desfecho.rotulo}`), el("p", null, R.desfecho.texto));
    dir.append(des);

    dir.append(el("h3", "rel-h3", X.selosTitulo));
    const selos = el("ul", "rel-selos");
    R.selos.forEach(s => {
      const li = el("li", "rel-selo " + (s.conquistado ? "ok" : "bloqueado"));
      li.title = s.descricao;
      li.setAttribute("aria-label", `${s.nome}, ${s.conquistado ? X.conquistado : X.bloqueado}. ${s.descricao}`);
      li.append(PA.assetsView.criar(s.asset, null, { decorativo: true }), el("span", "rel-selo-nome", s.nome), el("span", "rel-selo-estado", s.conquistado ? X.conquistado : X.bloqueado));
      selos.append(li);
    });
    dir.append(selos);

    dir.append(el("p", "rel-pe", X.jogueNovamente));
    const rod = el("div", "rel-rodape");
    R.acoes.forEach(a => {
      const b = el("button", "btn estatico " + a.classe);
      b.type = "button";
      b.dataset.id = a.id;
      b.textContent = a.rotulo;
      b.addEventListener("click", a.acao);
      rod.append(b);
    });
    dir.append(rod);

    const corpo = el("div", "rel-corpo");
    corpo.append(esq, dir);
    painel.append(aba, corpo);
    camada.append(painel);
  }

  return { desenhar };
})();
