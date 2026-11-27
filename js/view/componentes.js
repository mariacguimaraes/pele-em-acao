/*
  js/view/componentes.js — componentes reutilizáveis do sistema (como os "Main components" do Figma).
  Cada função devolve um elemento pronto. As telas só escolhem ONDE ele fica e O QUE ele faz.

  voltar({ id, acao, x, y })
    Botão Voltar (G06): círculo com seta de retorno curva e uma base mais escura embaixo (volume).
    Estados: padrão = 50% de opacidade · hover e foco do teclado = 100% · pressionado = afunda na base.
    Cores nos tokens --voltar-fundo, --voltar-base e --voltar-icone (css/tokens.css).
    Sem x/y ele entra no fluxo do pai (ex.: no cabeçalho de um painel).
*/
window.PA = window.PA || {};

PA.componentes = (function () {
  const SETA_VOLTAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M9 14 4 9l5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</svg>";

  function voltar({ id = "voltar", acao, x, y } = {}) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-voltar";
    b.dataset.id = id;
    b.setAttribute("aria-label", "Voltar");
    b.title = "Voltar";
    b.innerHTML = SETA_VOLTAR;
    if (x != null && y != null) { b.style.left = x + "px"; b.style.top = y + "px"; }
    else b.classList.add("no-fluxo");
    if (acao) b.addEventListener("click", acao);
    return b;
  }

  return { voltar };
})();
