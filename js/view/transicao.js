/*
  js/view/transicao.js — transição "bola" entre cenários.
  Um círculo escuro nasce no centro do palco e cresce até cobrir tudo; a cena troca por baixo;
  depois o círculo diminui até sumir, revelando o cenário novo.
  Uso (no ViewModel): PA.transicao(() => J.ir("leito"))
  Com prefers-reduced-motion não há animação: a cena só troca.
*/
window.PA = window.PA || {};

PA.transicao = function (trocar, { duracao = 450 } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { trocar(); return; }
  const bola = document.createElement("div");
  bola.className = "transicao-bola";
  bola.setAttribute("aria-hidden", "true");
  PA.palco.elemento.append(bola);
  const grande = "circle(75% at 50% 50%)", zero = "circle(0% at 50% 50%)";
  const crescer = bola.animate([{ clipPath: zero }, { clipPath: grande }], { duration: duracao, easing: "cubic-bezier(.55,0,.45,1)", fill: "forwards" });
  crescer.onfinish = () => {
    trocar();
    setTimeout(() => {   /* espera a cena nova ser desenhada */
      const diminuir = bola.animate([{ clipPath: grande }, { clipPath: zero }], { duration: duracao, easing: "cubic-bezier(.55,0,.45,1)", fill: "forwards" });
      diminuir.onfinish = () => bola.remove();
    }, 60);
  };
};
