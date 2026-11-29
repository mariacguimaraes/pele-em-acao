/*
  js/view/priorizacao-view.js — a tela de Priorização das ações assistenciais.
  Cada ação é uma linha com 3 opções de texto: Alta / Média / Baixa (1 = mais prioritária).
  Sem números, sem arrastar e sem botões de ordenar: só escolher uma opção por linha.
  Quando a prioridade já foi confirmada (a pessoa volta a esta tela), a lista fica só
  INDISPONÍVEL: cinza, sem hover e sem cor de seleção — como a variante "Disabled" de um componente.
*/
window.PA = window.PA || {};

PA.priorizacaoView = (function () {
  const el = (tag, classe, html) => { const e = document.createElement(tag); if (classe) e.className = classe; if (html != null) e.innerHTML = html; return e; };

  function desenhar(camada, P) {
    if (!P) return;
    const lista = el("section", "prior" + (P.travado ? " indisponivel" : ""));
    lista.setAttribute("aria-label", P.textos.titulo);
    if (P.travado) lista.setAttribute("aria-disabled", "true");
    P.acoes.forEach(a => {
      /* fieldset + radio nativo: as setas do teclado já trocam a opção dentro da linha */
      const linha = el("fieldset", "prior-linha");
      linha.dataset.id = "linha-" + a.id;
      linha.disabled = P.travado;
      linha.append(el("legend", "prior-rotulo", a.rotulo));
      const opcoes = el("div", "prior-selos");
      P.niveis.forEach(n => {
        const lab = el("label", "prior-selo");
        lab.dataset.nivel = n.valor;
        const r = document.createElement("input");
        r.type = "radio";
        r.name = "prior-" + a.id;
        r.value = n.valor;
        r.checked = a.valor === n.valor;
        r.dataset.id = `selo-${a.id}-${n.valor}`;
        r.disabled = P.travado;
        r.addEventListener("change", () => P.definir(a.id, n.valor));
        lab.append(r, el("span", "", n.rotulo));
        opcoes.append(lab);
      });
      linha.append(opcoes);
      lista.append(linha);
    });
    camada.append(lista);
  }

  return { desenhar };
})();
