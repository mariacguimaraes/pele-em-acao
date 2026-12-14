/*
  js/view/inventario-view.js — VIEW da ficha do inventário e do "arrastar e soltar".
  • PA.inventarioView(desc) → a ficha (mesmo componente visual da Escala de Braden: aba vertical + folha),
    com as abas de categoria e uma célula por item. Item bloqueado: cadeado + texto, não só cor.
  • PA.arrastar.origem(el, { rotulo, soltar }) → torna um elemento arrastável com o mouse (mãozinha "agarrar").
    Ao soltar, chama soltar(destino): o "data-ponto" do alvo embaixo do cursor, "inventario" se soltou na ficha,
    ou null se soltou em outro lugar. Um clique sem arrastar continua sendo um clique (teclado também funciona).
*/
window.PA = window.PA || {};

PA.arrastar = (function () {
  const LIMIAR = 6;   /* px de movimento antes de virar arraste (abaixo disso é clique) */

  function destinoEm(x, y) {
    const pilha = document.elementsFromPoint(x, y);
    const ponto = pilha.find(n => n.dataset && n.dataset.ponto);
    if (ponto) return ponto.dataset.ponto;
    if (pilha.some(n => n.classList && n.classList.contains("inventario"))) return "inventario";
    return null;
  }

  function origem(el, { rotulo, soltar, asset, aoIniciar, aoTerminar }) {
    el.classList.add("arrastavel");
    el.addEventListener("pointerdown", ev => {
      if (ev.button !== 0 || el.disabled) return;
      const x0 = ev.clientX, y0 = ev.clientY;
      let fantasma = null, ultimoAlvo = null;
      const destacar = alvo => {
        if (ultimoAlvo === alvo) return;
        document.querySelectorAll(".alvo-soltar").forEach(n => n.classList.remove("alvo-soltar"));
        if (alvo && alvo !== "inventario") document.querySelectorAll(`[data-ponto="${alvo}"]`).forEach(n => n.classList.add("alvo-soltar"));
        ultimoAlvo = alvo;
      };
      const mover = e => {
        if (!fantasma) {
          if (Math.hypot(e.clientX - x0, e.clientY - y0) < LIMIAR) return;
          fantasma = document.createElement("div");
          fantasma.className = "arraste-fantasma";
          fantasma.setAttribute("aria-hidden", "true");
          const txt = document.createElement("span");
          txt.className = "fantasma-rotulo";
          txt.textContent = rotulo;
          fantasma.append(txt);
          /* Com asset (ex.: fralda), só o ícone acompanha o cursor */
          if (asset && PA.assetsView) {
            const img = PA.assetsView.criar(asset, null, { decorativo: true });
            img.classList.add("fantasma-asset");
            fantasma.prepend(img);
            fantasma.classList.add("so-icone");
          }
          document.body.append(fantasma);
          document.documentElement.classList.add("arrastando-item");
          if (aoIniciar) aoIniciar();
        }
        e.preventDefault();
        fantasma.style.left = e.clientX + "px";
        fantasma.style.top = e.clientY + "px";
        destacar(destinoEm(e.clientX, e.clientY));
      };
      const fim = e => {
        window.removeEventListener("pointermove", mover);
        window.removeEventListener("pointerup", fim);
        window.removeEventListener("pointercancel", fim);
        if (!fantasma) return;                         /* foi um clique: o "click" normal segue */
        fantasma.remove();
        destacar(null);
        document.documentElement.classList.remove("arrastando-item");
        const destino = e.type === "pointercancel" ? null : destinoEm(e.clientX, e.clientY);
        if (aoTerminar) aoTerminar(destino);
        /* O arraste não pode virar clique no elemento de origem */
        el.addEventListener("click", c => { c.stopImmediatePropagation(); c.preventDefault(); }, { capture: true, once: true });
        soltar(destino);
      };
      window.addEventListener("pointermove", mover);
      window.addEventListener("pointerup", fim);
      window.addEventListener("pointercancel", fim);
    });
  }
  return { origem };
})();

PA.inventarioView = function (f) {
  const el = document.createElement("section");
  el.className = "braden inventario";
  el.setAttribute("aria-label", f.titulo);
  el.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); f.fechar(); } });

  const aba = document.createElement("button");
  aba.type = "button";
  aba.className = "braden-aba";
  aba.dataset.id = "inventario-fechar";
  aba.textContent = "Fechar";   /* 14/12: a aba de cima fecha a ficha */
  aba.setAttribute("aria-label", "Fechar " + f.aba);
  aba.setAttribute("aria-expanded", "true");
  aba.addEventListener("click", f.fechar);

  const folha = document.createElement("div");
  folha.className = "braden-folha";
  const abas = document.createElement("div");
  abas.className = "inv-abas";
  abas.setAttribute("role", "tablist");
  f.abas.forEach(a => {
    /* Com f.trocarAba (Bloco 3) as abas são botões; sem ele (Bloco 2), só rótulos */
    const t = document.createElement(f.trocarAba ? "button" : "span");
    t.className = "inv-aba" + (a.id === f.abaAtiva ? " ativa" : "");
    t.setAttribute("role", "tab");
    t.setAttribute("aria-selected", String(a.id === f.abaAtiva));
    t.textContent = a.rotulo;
    if (f.trocarAba) {
      t.type = "button";
      t.dataset.id = "aba-" + a.id;
      t.addEventListener("click", () => f.trocarAba(a.id));
    }
    abas.append(t);
  });
  /* TESTE 14/12: abas como orelhas verticais da pasta (ui_pasta_aba). Ao trocar, a pasta nova desliza por cima. */
  const orelhas = document.createElement("div");
  orelhas.className = "inv-orelhas";
  orelhas.setAttribute("role", "tablist");
  orelhas.setAttribute("aria-label", "Categorias");
  abas.removeAttribute("role");
  abas.setAttribute("aria-hidden", "true");
  f.abas.forEach((a, i) => {
    const o = document.createElement(f.trocarAba ? "button" : "span");
    o.className = "inv-orelha" + (a.id === f.abaAtiva ? " ativa" : "");
    o.setAttribute("role", "tab");
    o.setAttribute("aria-selected", String(a.id === f.abaAtiva));
    o.textContent = a.rotulo;
    if (f.trocarAba) {
      o.type = "button";
      o.dataset.id = "orelha-" + a.id;
      o.addEventListener("click", () => {
        if (a.id === f.abaAtiva) return;
        PA._invFolhaAnterior = folha.cloneNode(true);   /* guarda a pasta atual para ficar embaixo */
        f.trocarAba(a.id);
      });
    }
    orelhas.append(o);
  });
  const lista = document.createElement("ul");
  lista.className = "inv-lista";
  f.itens.forEach(it => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "inv-item" + (it.selecionado ? " sel" : "") + (it.bloqueado ? " bloqueado" : "");
    b.dataset.id = it.id;
    b.disabled = it.bloqueado;
    b.setAttribute("aria-label", it.rotuloAria);
    if (it.selecionado) b.setAttribute("aria-pressed", "true");
    b.innerHTML = (it.asset ? `<span class="inv-icone" aria-hidden="true"></span>` : "") + `<span class="t">${it.rotulo}</span>` + (it.bloqueado ? `<span class="cadeado" aria-hidden="true">${PA.icone("bloqueado")}</span>` : "") +
      (it.selecionado ? `<span class="em-uso" aria-hidden="true">em uso</span>` : "");
    /* Ícone do item (asset do manifesto; placeholder enquanto o arquivo não existe) */
    if (it.asset && PA.assetsView) b.querySelector(".inv-icone").append(PA.assetsView.criar(it.asset, null, { decorativo: true }));
    if (!it.bloqueado) {
      b.addEventListener("click", it.escolher);
      /* Bloco 3: só clique (equipar); sem arrastar e sem a mãozinha */
      if (!f.soClique) PA.arrastar.origem(b, { rotulo: it.rotulo, soltar: it.soltar, asset: it.asset });
    }
    li.append(b);
    lista.append(li);
  });
  folha.append(abas, lista);
  el.append(aba, folha, orelhas);
  const anterior = PA._invFolhaAnterior;
  PA._invFolhaAnterior = null;
  if (anterior) {
    anterior.classList.add("anterior");
    anterior.setAttribute("aria-hidden", "true");
    anterior.querySelectorAll("button").forEach(b => { b.disabled = true; b.tabIndex = -1; });
    el.insertBefore(anterior, folha);
    folha.classList.add("entrando-pasta");
    folha.addEventListener("animationend", () => { anterior.remove(); folha.classList.remove("entrando-pasta"); }, { once: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) anterior.remove();
  }
  return el;
};
