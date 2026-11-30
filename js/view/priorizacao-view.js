/*
  js/view/priorizacao-view.js — a tela de Priorização das ações assistenciais.
  Uma lista; cada linha É o botão (como os quadradinhos da primeira versão, agora em lista).
  Clicar seleciona a ação (estado "selecionada", como o "Selected" de um componente no Figma);
  o botão "Iniciar procedimento", desenhado pelo ViewModel, confirma.
  Ações já realizadas aparecem no estado "indisponível" (Disabled): sem hover e sem clique.
*/
window.PA = window.PA || {};

PA.priorizacaoView = (function () {
  function desenhar(camada, P) {
    if (!P) return;
    const lista = document.createElement("ul");
    lista.className = "prior";
    lista.setAttribute("aria-label", P.textos.titulo);
    P.acoes.forEach(a => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "prior-acao";
      b.dataset.id = "acao-" + a.id;
      b.disabled = a.indisponivel;
      b.setAttribute("aria-pressed", String(a.selecionada));
      const t = document.createElement("span");
      t.textContent = a.rotulo;
      b.append(t);
      if (a.indisponivel) b.setAttribute("aria-label", `${a.rotulo} (${P.textos.indisponivel})`);
      b.addEventListener("click", () => P.escolher(a.id));
      li.append(b);
      lista.append(li);
    });
    camada.append(lista);
  }
  return { desenhar };
})();
