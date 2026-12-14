/*
  js/main.js — liga tudo e dá a partida.
  1. A View passa a "ouvir" o ViewModel: sempre que algo muda, a tela é redesenhada.
  2. Espera as fontes e as imagens carregarem (a paginação mede o texto; as imagens entram sem placeholder piscando).
  3. Começa na tela inicial — ou na cena pedida no endereço, ex.: index.html?cena=b1-braden
     Outros atalhos de teste: ?placeholders=0 (desliga placeholders) · ?menu=1 (abre o menu do protótipo)
*/
(function () {
  PA.jogo.aoMudar(PA.telaView.desenhar);

  /* Como a pessoa está jogando: "ponteiro" (mouse/toque) ou "teclado". Começa em ponteiro,
     então nenhuma tela abre com o anel azul de foco; a primeira tecla de navegação liga o anel. */
  const raiz = document.documentElement;
  raiz.dataset.entrada = "ponteiro";
  addEventListener("pointerdown", () => { raiz.dataset.entrada = "ponteiro"; }, true);
  addEventListener("keydown", e => {
    if (["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " ", "Escape", "Home", "End"].includes(e.key)) raiz.dataset.entrada = "teclado";
  }, true);

  const q = new URLSearchParams(location.search);
  const comecar = () => {
    if (q.get("placeholders") === "0") PA.menuPrototipo.setPlaceholders(false);
    const cena = q.get("cena");
    if (cena && PA.jogo.existe(cena)) PA.menuPrototipo.pular(cena);
    else PA.jogo.ir("inicio");
    if (q.get("menu") === "1") PA.menuPrototipo.abrir(false);
  };

  /* Espera as fontes e as imagens do manifesto (limite de 4 s, para nunca ficar preso numa rede lenta) */
  const fontes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const limite = new Promise(r => setTimeout(r, 4000));
  Promise.race([Promise.all([fontes, PA.assetsView.preCarregar()]), limite]).then(comecar, comecar);
})();
