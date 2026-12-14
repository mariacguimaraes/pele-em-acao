/*
  js/view/dialogo-view.js — o componente "Balão de fala".
  De cima para baixo: o retrato de quem fala, a etiqueta com o nome (sobre a borda superior da caixa)
  e a caixa branca com o texto e o botão de avançar (quadrado laranja com seta).
  Duas variantes (como as "variants" de um componente no Figma), escolhidas por "tipo":
    "fala"   → com retrato e etiqueta, texto à esquerda (personagem falando);
    "status" → sem retrato e sem nome, texto centralizado (narração, status, aviso). O botão de avançar continua.
  A caixa tem SEMPRE o mesmo tamanho e a mesma posição (definidos em css/tokens.css).
  Se o texto não cabe, ele é dividido em páginas: o botão de avançar mostra a próxima página
  e, na última, passa para a próxima fala. A caixa nunca cresce e não empurra nada.
*/
window.PA = window.PA || {};

PA.dialogoView = (function () {
  const R = () => PA.roteiro;
  let chaveAtual = null;   /* qual fala está na caixa */
  let paginas = [];
  let pagina = 0;
  let dispensar = false;   /* fala atual some com qualquer clique ou tecla (sem botão de avançar) */

  /* Fala "dispensar": o primeiro clique em qualquer lugar do palco (ou Enter, Espaço, Esc) fecha o balão */
  const fecharDispensavel = e => {
    if (!dispensar || (e.target.closest && e.target.closest(".proto-menu, .proto-barra"))) return;
    if (e.type === "keydown" && ![" ", "Enter", "Escape"].includes(e.key)) return;
    e.preventDefault();
    dispensar = false;
    PA.jogo.avancarFala();
  };
  document.addEventListener("pointerdown", fecharDispensavel, true);
  document.addEventListener("keydown", fecharDispensavel, true);

  /* Conta se um pedaço de HTML terminou com um <b> aberto */
  const negritoAberto = html => (html.match(/<b>/g) || []).length > (html.match(/<\/b>/g) || []).length;
  const fechar = html => html + (negritoAberto(html) ? "</b>" : "");

  /* Divide o texto em páginas que cabem na área de texto (altura fixa). */
  function paginar(html, alvo) {
    const palavras = html.split(/(\s+)/).filter(p => p !== "");
    const resultado = [];
    let atual = "";
    for (const p of palavras) {
      const tentativa = atual + p;
      alvo.innerHTML = fechar(tentativa);
      if (alvo.scrollHeight > alvo.clientHeight + 1 && atual.trim()) {
        resultado.push(fechar(atual.trimEnd()));
        atual = (negritoAberto(atual) ? "<b>" : "") + p.trimStart();
      } else {
        atual = tentativa;
      }
    }
    if (atual.trim()) resultado.push(fechar(atual.trim()));
    return resultado.length ? resultado : [""];
  }

  /* Seta do botão de avançar (desenhada em SVG, herda a cor do botão) */
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function desenhar(camada, fala) {
    if (!fala) { chaveAtual = null; dispensar = false; return null; }
    const falante = R().falantes[fala.quem] || R().falantes.narrador;
    const frag = document.createDocumentFragment();

    const tipo = fala.tipo || falante.tipo || (falante.avatar ? "fala" : "status");
    const ehFala = tipo === "fala";

    const caixa = document.createElement("section");
    caixa.className = "dialogo";
    caixa.dataset.tipo = tipo;
    caixa.setAttribute("aria-label", ehFala && falante.nome ? "Fala de " + falante.nome : (falante.nome || "Mensagem"));
    if (fala.tom) caixa.dataset.tom = fala.tom;
    dispensar = !!fala.dispensar;

    const etiqueta = document.createElement("p");
    etiqueta.className = "etiqueta";
    etiqueta.textContent = falante.nome;
    if (false) {   /* a etiqueta mostra SÓ o nome de quem fala; o tom vai na pílula (tela-view) */
      const tom = document.createElement("span");
      tom.className = "tom";
      tom.textContent = "· " + (R().ui.tons[fala.tom] || "");
      etiqueta.append(tom);
    }

    const texto = document.createElement("p");
    texto.className = "texto";
    texto.setAttribute("aria-live", "polite");

    const num = document.createElement("span");
    num.className = "pagina";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "avancar";
    btn.dataset.id = "dialogo-continuar";
    btn.setAttribute("aria-label", R().ui.continuar);
    btn.title = R().ui.continuar;
    btn.innerHTML = SETA;

    if (ehFala && falante.nome) caixa.append(etiqueta);
    else if (fala.tom) {
      /* Na variante status não há nome: o tom (acerto/atenção/alerta) vira uma linha centralizada */
      const tomStatus = document.createElement("p");
      tomStatus.className = "tom-status";
      tomStatus.textContent = R().ui.tons[fala.tom] || "";
      caixa.append(tomStatus);
    }
    if (dispensar) {
      caixa.classList.add("sem-avancar");
      caixa.tabIndex = -1;            /* recebe o foco: Enter, Espaço ou Esc fecham */
      caixa.dataset.id = "dialogo-continuar";
      caixa.append(texto);
    } else caixa.append(texto, num, btn);

    /* Uma fala pode trocar o retrato (ex.: Sr. João com dor) com o campo "avatar" */
    const avatar = fala.avatar || falante.avatar;
    if (ehFala && avatar) {
      const retrato = PA.assetsView.criar(avatar, null, { decorativo: true });
      retrato.className = "asset dialogo-retrato";
      frag.append(retrato);
    }
    frag.append(caixa);
    camada.append(frag);

    /* Paginação: só recalcula quando a fala muda */
    if (fala.chave !== chaveAtual) {
      chaveAtual = fala.chave;
      paginas = paginar(fala.texto, texto);
      pagina = 0;
    }
    const mostrar = () => {
      texto.innerHTML = paginas[pagina];
      num.textContent = paginas.length > 1 ? R().ui.pagina(pagina + 1, paginas.length) : "";
    };
    mostrar();
    if (dispensar) return caixa;

    btn.addEventListener("click", () => {
      if (pagina < paginas.length - 1) { pagina++; mostrar(); btn.focus(); }
      else PA.jogo.avancarFala();
    });
    return btn;
  }

  return { desenhar, paginasAtuais: () => paginas.length };
})();
