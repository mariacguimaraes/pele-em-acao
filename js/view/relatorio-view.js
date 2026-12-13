/*
  js/view/relatorio-view.js — desenha a Tela Final a partir de d.relatorio. Não decide regra nenhuma.
  Estrutura (de cima para baixo, também é a ordem do leitor de tela):
    título + IAS → faixa do desfecho do Sr. João
    → coluna esquerda: domínios e revisão da partida (rola) · coluna direita: selos e bônus
    pé da coluna esquerda: Jogar novamente · Voltar ao início
  Estados de cada selo/bônus: "conquistado" | "bloqueado" (como as variantes de um componente no Figma),
  escritos em texto e não só por cor.
*/
window.PA = window.PA || {};

PA.relatorioView = (function () {
  const el = (tag, classe, texto) => {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  };

  function barra(dom, X) {
    const li = el("li", "rel-dominio" + (dom.valor < 0 ? " negativo" : ""));
    const topo = el("div", "rel-dominio-topo");
    topo.append(el("span", "rel-dominio-nome", dom.nome), el("span", "rel-dominio-valor", `${dom.valor} / ${dom.max}`));
    const trilho = el("div", "rel-trilho");
    trilho.setAttribute("aria-hidden", "true");
    const cheio = el("div", "rel-cheio");
    cheio.style.width = Math.max(0, Math.min(100, (dom.valor / dom.max) * 100)) + "%";
    trilho.append(cheio);
    li.setAttribute("aria-label", X.dominioAria(dom.nome, dom.valor, dom.max));
    li.append(topo, trilho);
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

  function cartao(item, ok, rotuloOk, rotuloNao, detalhe) {
    const li = el("li", "rel-cartao " + (ok ? "ok" : "bloqueado"));
    li.append(PA.assetsView.criar(item.asset, null, { decorativo: true }));
    const txt = el("div", "rel-cartao-texto");
    txt.append(el("span", "rel-cartao-nome", item.nome), el("span", "rel-cartao-estado", ok ? rotuloOk : rotuloNao), el("span", "rel-cartao-detalhe", detalhe));
    li.append(txt);
    return li;
  }

  function desenhar(camada, R) {
    if (!R) return;
    const X = R.textos;
    const painel = el("section", "rel");
    painel.setAttribute("aria-labelledby", "rel-titulo");

    /* Cabeçalho */
    const cab = el("header", "rel-cab");
    const h1 = el("h1", "rel-titulo", X.titulo);
    h1.id = "rel-titulo";
    h1.tabIndex = -1;
    h1.dataset.id = "relatorio-titulo";
    const ias = el("p", "rel-ias");
    ias.append(el("span", "rel-ias-rotulo", X.iasRotulo), el("strong", "rel-ias-valor", X.iasValor(R.ias.valor, R.ias.max)));
    cab.append(h1, ias);

    /* Coluna esquerda */
    const esq = el("div", "rel-col");
    esq.append(el("h2", "rel-h2", X.dominiosTitulo));
    const lista = el("ul", "rel-dominios");
    R.dominios.forEach(d => lista.append(barra(d, X)));
    esq.append(lista);
    if (R.dominios.some(d => d.valor < 0)) esq.append(el("p", "rel-nota", X.negativoNota));
    esq.append(el("h2", "rel-h2", X.revisaoTitulo));
    if (R.revisao.length) {
      const rev = el("ol", "rel-revisao");
      rev.tabIndex = 0;                         /* rola pelo teclado */
      rev.setAttribute("aria-label", X.revisaoAria);
      R.revisao.forEach(e => rev.append(itemRevisao(e, X)));
      esq.append(rev);
    } else esq.append(el("p", "rel-vazio", X.revisaoVazia));

    /* Coluna direita */
    const dir = el("div", "rel-col");
    dir.append(el("h2", "rel-h2", X.selosTitulo));
    const selos = el("ul", "rel-cartoes selos");
    R.selos.forEach(s => selos.append(cartao(s, s.conquistado, X.conquistado, X.bloqueado, s.descricao)));
    dir.append(selos);
    dir.append(el("h2", "rel-h2", X.bonusTitulo));
    const bon = el("ul", "rel-cartoes bonus");
    R.bonus.forEach(b => bon.append(cartao(b, b.liberado, X.conquistado, X.bloqueado, b.condicao)));
    dir.append(bon);

    /* Rodapé */
    const rod = el("footer", "rel-rodape");
    R.acoes.forEach(a => {
      const b = el("button", "btn estatico " + a.classe);
      b.type = "button";
      b.dataset.id = a.id;
      b.textContent = a.rotulo;
      b.addEventListener("click", a.acao);
      rod.append(b);
    });

    /* Desfecho do Sr. João: faixa logo abaixo do título (é a primeira coisa que a pessoa lê depois do IAS) */
    const des = el("section", "rel-desfecho " + R.desfecho.id);
    des.setAttribute("aria-label", X.desfechoTitulo);
    des.append(el("strong", "rel-desfecho-rotulo", `${X.desfechoTitulo} · ${R.desfecho.rotulo}`), el("p", null, R.desfecho.texto));

    const corpo = el("div", "rel-corpo");
    corpo.append(esq, dir);
    esq.append(rod);                          /* botões no pé da coluna esquerda: a direita usa a altura toda */
    painel.append(cab, des, corpo);
    camada.append(painel);
  }

  return { desenhar };
})();
