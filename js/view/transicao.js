/*
  js/view/transicao.js — transição "bola" entre cenários.
  1. Um círculo escuro nasce no centro do palco e cresce até cobrir tudo.
  2. Com a tela coberta, a cena troca por baixo.
  3. O círculo some num fade (a cena nova aparece por transparência).
  4. A cena nova fica 1 s só com o cenário; depois entram a sombra e o balão subindo (se houver fala).
  Uso (no ViewModel): PA.transicao(() => J.ir("leito"))
  Com prefers-reduced-motion: sem animação; a cena troca e a fala espera o mesmo 1 s.
*/
window.PA = window.PA || {};

PA.transicao = function (trocar, { crescer = 500, fade = 400, esperaFala = 1000 } = {}) {
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const entrar = () => { PA.jogo.adiarFalas(reduzido ? esperaFala : fade + esperaFala); trocar(); };
  if (reduzido) { entrar(); return; }
  const bola = document.createElement("div");
  bola.className = "transicao-bola";
  bola.setAttribute("aria-hidden", "true");
  PA.palco.elemento.append(bola);
  const a = bola.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }],
    { duration: crescer, easing: "cubic-bezier(.55,0,.45,1)", fill: "forwards" });
  a.onfinish = () => {
    entrar();
    setTimeout(() => {          /* espera a cena nova ser desenhada */
      const f = bola.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fade, easing: "ease-out", fill: "forwards" });
      f.onfinish = () => bola.remove();
    }, 60);
  };
};
