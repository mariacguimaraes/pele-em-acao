/*
  js/view/priorizacao-view.js — a tela de Priorização das ações assistenciais, em 3 VARIANTES de View.
  As três recebem a mesma descrição do ViewModel (d.priorizacao) e devolvem a mesma resposta:
  um número por ação (1 = mais prioritária). Só o desenho e o jeito de interagir mudam.
    A · selos     → cada linha tem 3 selos grandes: Alta / Média / Baixa (cor + ícone + texto)
    B · ranking   → lista reordenável: arrastar, ou setas ↑ ↓ do teclado; número grande da posição
    C · fichas    → fichas 1, 2 e 3 numa bandeja; escolha uma e coloque no espaço da ação
  Para trocar: ?prior=a|b|c na URL, ou o seletor no menu do protótipo (tecla M).
*/
window.PA = window.PA || {};

PA.priorizacaoView = (function () {
  const anunciar = texto => { document.getElementById("anuncio-palco").textContent = texto; };
  const el = (tag, classe, html) => { const e = document.createElement(tag); if (classe) e.className = classe; if (html != null) e.innerHTML = html; return e; };

  /* ---------- A · selos Alta / Média / Baixa ---------- */
  function varianteA(lista, P) {
    P.acoes.forEach(a => {
      /* fieldset + radio nativo: as setas do teclado já trocam o selo dentro da linha */
      const linha = el("fieldset", "prior-linha");
      linha.dataset.id = "linha-" + a.id;
      linha.append(el("legend", "prior-rotulo", a.rotulo + (a.feito ? ` <span class="prior-feito">✓ ${P.textos.feito}</span>` : "")));
      const selos = el("div", "prior-selos");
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
        lab.append(r, el("span", "prior-selo-icone", n.icone), el("span", "", n.rotulo));
        lab.querySelector(".prior-selo-icone").setAttribute("aria-hidden", "true");
        selos.append(lab);
      });
      linha.append(selos);
      lista.append(linha);
    });
  }

  /* ---------- B · ranking reordenável ---------- */
  function varianteB(lista, P) {
    const ordenadas = P.acoes.slice().sort((x, y) => x.valor - y.valor);
    const n = ordenadas.length;
    const ol = el("ol", "prior-ranking");
    ol.setAttribute("aria-label", P.textos.titulo);
    ordenadas.forEach((a, i) => {
      const li = el("li", "prior-linha prior-item");
      li.dataset.id = "rank-" + a.id;
      li.tabIndex = P.travado ? -1 : 0;
      li.setAttribute("aria-label", P.textos.posicao(a.rotulo, i + 1, n) + ". Use as setas para cima e para baixo para mover.");
      li.append(el("span", "prior-numero", String(i + 1)), el("span", "prior-alca", "⠿"), el("span", "prior-rotulo", a.rotulo + (a.feito ? ` <span class="prior-feito">✓ ${P.textos.feito}</span>` : "")));
      li.querySelector(".prior-numero").setAttribute("aria-hidden", "true");
      li.querySelector(".prior-alca").setAttribute("aria-hidden", "true");
      const mover = (pos, foco) => {
        if (pos < 1 || pos > n || P.travado) return;
        P.moverPara(a.id, pos);
        anunciar(P.textos.posicao(a.rotulo, pos, n));
        PA.jogo.parametros().foco = foco;          /* o foco fica com quem foi movido */
      };
      const setas = el("span", "prior-setas");
      [["↑", P.textos.subir(a.rotulo), -1], ["↓", P.textos.descer(a.rotulo), 1]].forEach(([s, aria, delta]) => {
        const b = el("button", "btn branco estatico prior-seta", s);
        b.type = "button";
        b.dataset.id = `rank-${a.id}-${delta < 0 ? "subir" : "descer"}`;
        b.setAttribute("aria-label", aria);
        b.disabled = P.travado || (delta < 0 ? i === 0 : i === n - 1);
        b.addEventListener("click", () => mover(i + 1 + delta, b.disabled ? "rank-" + a.id : b.dataset.id));
        setas.append(b);
      });
      li.append(setas);
      li.addEventListener("keydown", e => {
        if (e.target !== li) return;
        if (e.key === "ArrowUp") { e.preventDefault(); mover(i, "rank-" + a.id); }
        if (e.key === "ArrowDown") { e.preventDefault(); mover(i + 2, "rank-" + a.id); }
      });
      /* Arrastar: a linha acompanha o ponteiro; ao soltar, vai para a posição mais próxima */
      li.addEventListener("pointerdown", e => {
        if (P.travado || e.button !== 0 || e.target.closest("button")) return;
        const y0 = e.clientY, passo = li.offsetHeight + 12;
        try { li.setPointerCapture(e.pointerId); } catch {}
        li.classList.add("arrastando");
        let dy = 0;
        const mov = ev => { dy = (ev.clientY - y0) / PA.palco.escala(); li.style.transform = `translateY(${dy}px)`; };
        const sol = () => {
          li.removeEventListener("pointermove", mov); li.removeEventListener("pointerup", sol); li.removeEventListener("pointercancel", sol);
          li.classList.remove("arrastando"); li.style.transform = "";
          const pos = Math.max(1, Math.min(n, i + 1 + Math.round(dy / passo)));
          if (pos !== i + 1) mover(pos, "rank-" + a.id);
        };
        li.addEventListener("pointermove", mov); li.addEventListener("pointerup", sol); li.addEventListener("pointercancel", sol);
      });
      ol.append(li);
    });
    lista.append(ol);
  }

  /* ---------- C · fichas 1, 2, 3 ---------- */
  function varianteC(lista, P) {
    const usadas = Object.fromEntries(P.acoes.filter(a => a.valor != null).map(a => [a.valor, a]));
    const bandeja = el("div", "prior-bandeja");
    bandeja.setAttribute("role", "group");
    bandeja.setAttribute("aria-label", "Fichas de prioridade");
    [1, 2, 3].forEach(n => {
      const f = el("button", "prior-ficha", String(n));
      f.type = "button";
      f.dataset.id = "ficha-" + n;
      f.dataset.ficha = n;
      f.disabled = P.travado;
      f.setAttribute("aria-pressed", String(P.fichaSelecionada === n));
      f.setAttribute("aria-label", P.textos.ficha(n) + (usadas[n] ? ` (em: ${usadas[n].rotulo})` : ""));
      if (usadas[n]) f.classList.add("usada");
      f.addEventListener("click", () => P.selecionarFicha(n));
      /* Arrastar a ficha e soltar sobre o espaço de uma ação também coloca */
      f.addEventListener("pointerup", e => {
        const alvo = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-slot]");
        if (alvo && alvo.dataset.slot) { e.preventDefault(); P.definir(alvo.dataset.slot, n); anunciar(P.textos.fichaNaAcao(n, P.acoes.find(a => a.id === alvo.dataset.slot).rotulo)); }
      });
      f.addEventListener("pointerdown", e => { try { f.releasePointerCapture(e.pointerId); } catch {} });
      bandeja.append(f);
    });
    lista.append(bandeja);
    P.acoes.forEach(a => {
      const linha = el("div", "prior-linha");
      const slot = el("button", "prior-slot" + (a.valor != null ? " ocupado" : ""), a.valor != null ? String(a.valor) : "");
      slot.type = "button";
      slot.dataset.id = "slot-" + a.id;
      slot.dataset.slot = a.id;
      slot.disabled = P.travado;
      slot.setAttribute("aria-label", a.valor != null ? P.textos.slotCom(a.valor, a.rotulo) : P.textos.slotVazio(a.rotulo));
      slot.addEventListener("click", () => {
        if (P.fichaSelecionada) { P.definir(a.id, P.fichaSelecionada); anunciar(P.textos.fichaNaAcao(P.fichaSelecionada, a.rotulo)); }
        else if (a.valor != null) P.definir(a.id, null);
      });
      linha.append(slot, el("span", "prior-rotulo", a.rotulo + (a.feito ? ` <span class="prior-feito">✓ ${P.textos.feito}</span>` : "")));
      lista.append(linha);
    });
  }

  function desenhar(camada, P) {
    if (!P) return;
    const lista = el("section", `prior prior-${P.variante}`);
    lista.setAttribute("aria-label", P.textos.titulo);
    lista.dataset.variante = P.variante;
    ({ a: varianteA, b: varianteB, c: varianteC })[P.variante](lista, P);
    camada.append(lista);
  }

  return { desenhar };
})();
