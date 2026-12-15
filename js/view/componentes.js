/*
  js/view/componentes.js — componentes reutilizáveis do sistema (como os "Main components" do Figma).
  Cada função devolve um elemento pronto. As telas só escolhem ONDE ele fica e O QUE ele faz.

  voltar({ id, acao, x, y })
    Botão Voltar (G06): círculo com seta de retorno curva e uma base mais escura embaixo (volume).
    Estados: padrão = 50% de opacidade · hover e foco do teclado = 100% · pressionado = afunda na base.
    Cores nos tokens --voltar-fundo, --voltar-base e --voltar-icone (css/tokens.css).
    Sem x/y ele entra no fluxo do pai (ex.: no cabeçalho de um painel).

  spotlightFrame({ x, y, w, h, raio, moldura })
    "Close/foco": uma janela retangular aberta na sombra da fala (G04). Fora da janela, a cena escurece;
    dentro, a imagem de trás aparece sem sombra (efeito máscara), com uma moldura branca.
    Posição e tamanho em px do palco 1440×810. raio = cantos (padrão 18), moldura = false tira a borda.
    Na descrição de uma cena: d.spotlight = { x, y, w, h } (ver docs/logica-e-fluxo.md).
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
    b.className = "btn revela-bege hud-redondo btn-voltar";   /* 15/12: igual ao pause */
    b.dataset.id = id;
    b.setAttribute("aria-label", "Voltar");
    b.title = "Voltar";
    b.innerHTML = SETA_VOLTAR;
    if (x != null && y != null) { b.style.left = x + "px"; b.style.top = y + "px"; }
    else b.classList.add("no-fluxo");
    if (acao) b.addEventListener("click", acao);
    return b;
  }

  function spotlightFrame({ x, y, w, h, raio = 18, moldura = true }) {
    const el = document.createElement("div");
    el.className = "spotlight-frame" + (moldura ? " com-moldura" : "");
    el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px", borderRadius: raio + "px" });
    return el;
  }

  return { voltar, spotlightFrame };
})();
