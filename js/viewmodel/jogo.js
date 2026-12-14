/*
  js/viewmodel/jogo.js — o "maestro" do ViewModel.
  Guarda em que cena estamos, qual fala está na caixa de diálogo e se há um painel aberto.
  Cada cena (nos arquivos cenas-*.js) é registrada aqui com:
    grupo   → "Abertura", "Menu", "Introdução ao caso" ou o nome do bloco (usado no menu do protótipo)
    nome    → nome legível
    entrar  → o que acontece ao chegar na cena (ex.: começar falas)  [opcional]
    montar  → devolve a DESCRIÇÃO da tela: o que vai em cada camada.
  A descrição é como escolher as "variantes" de um componente no Figma:
  a View recebe essa descrição e só desenha. Ela nunca decide regra.
*/
window.PA = window.PA || {};

PA.jogo = (function () {
  const cenas = {};          /* todas as cenas registradas, na ordem do roteiro */
  let cenaId = null;
  let params = {};           /* variáveis da cena atual (ex.: qual botão está selecionado) */
  let dialogo = null;        /* { linhas, i, aoFim, id } */
  let pausado = false;       /* false | "menu" | "controles" | "configuracoes" */
  let focoPausa = "pausa-continuar";
  let consulta = null;       /* id do conteúdo de consulta aberto por cima da cena (ex.: "pele-negra") */
  let contadorFalas = 0;
  const ouvintes = [];
  let agendado = false;
  let falasAte = 0;          /* antes deste instante (ms) a fala não aparece: a cena mostra só o cenário */

  /* Avisa a View que algo mudou (junta vários avisos seguidos em um só desenho) */
  function notificar() {
    if (agendado) return;
    agendado = true;
    queueMicrotask(() => { agendado = false; ouvintes.forEach(f => f()); });
  }

  const jogo = {
    registrar(id, def) { cenas[id] = Object.assign({ id }, def); },
    listarCenas() { return Object.values(cenas); },
    existe(id) { return !!cenas[id]; },
    cenaAtual() { return cenaId; },
    parametros() { return params; },
    aoMudar(f) { ouvintes.push(f); },

    /* Vai para outra cena */
    ir(id, p = {}) {
      if (!cenas[id]) { console.warn("Cena desconhecida:", id); return; }
      cenaId = id;
      params = Object.assign({}, p);
      dialogo = null;
      pausado = false;
      consulta = null;
      const c = cenas[id];
      if (c.entrar) c.entrar(PA.modelo.estado, params);
      notificar();
    },

    /* Muda variáveis da cena atual e redesenha */
    atualizar(p) { if (p) Object.assign(params, p); notificar(); },

    /* Coloca uma sequência de falas na caixa de diálogo.
       aoFim é chamado depois que a última fala é dispensada. */
    falar(linhas, aoFim) {
      dialogo = { linhas: [].concat(linhas), i: 0, aoFim, id: ++contadorFalas };
      notificar();
    },

    /* Chamado pela View quando a última página da fala atual termina */
    avancarFala() {
      if (!dialogo) return;
      dialogo.i++;
      if (dialogo.i >= dialogo.linhas.length) {
        const fim = dialogo.aoFim;
        dialogo = null;
        if (fim) fim();
      }
      notificar();
    },

    temFala() { return !!dialogo; },

    /* Segura a fala por alguns ms (usado depois de uma transição: primeiro o cenário, depois o balão) */
    adiarFalas(ms) { falasAte = performance.now() + ms; setTimeout(notificar, ms + 10); },
    /* Tira a fala da caixa sem chamar o "aoFim" (ex.: Pular abertura) */
    calar() { dialogo = null; notificar(); },

    /* Consulta: abre um conteúdo por cima da cena e fecha de volta SEM mexer no estado da cena
       (a cena não é reiniciada; os parâmetros e a fala continuam onde estavam). */
    abrirConsulta(id) { consulta = id; notificar(); },
    fecharConsulta() {
      const id = consulta;
      consulta = null;
      params.foco = "consulta-" + id;   /* o foco volta para o botão que abriu */
      notificar();
    },

    pausar() { pausado = "menu"; focoPausa = "pausa-continuar"; notificar(); },
    continuar() { pausado = false; notificar(); },
    /* Navega dentro da pausa: "menu", "controles" ou "configuracoes" */
    telaPausa(tela, foco) { pausado = tela; if (foco) focoPausa = foco; notificar(); },

    /* Monta a descrição completa da tela atual (cena + diálogo + pausa) */
    descricao() {
      const c = cenas[cenaId];
      if (!c) return {};
      const d = c.montar(PA.modelo.estado, params) || {};
      d.cenaId = cenaId;
      d.grupo = c.grupo;
      if (dialogo && performance.now() < falasAte) d.falaAdiada = true;
      else if (dialogo) {
        const linha = dialogo.linhas[dialogo.i];
        d.dialogo = Object.assign({ chave: dialogo.id + "-" + dialogo.i }, linha);
      }
      if (pausado) {
        d.painel = jogo.painelPausa(); d.pausado = true;
        /* Controles/Configurações dentro da pausa: some o pause (já está pausado) e o Voltar fica fora do painel, no lugar dele */
        if (d.painel.voltarFora) d.hud = { voltar: d.painel.voltar };
      }
      else if (consulta) { d.painel = jogo.painelConsulta(consulta); d.consulta = consulta; }
      return d;
    },

    /* Monta outra cena sem ir até ela (para reaproveitar um visual) */
    montarCena(id) { return cenas[id].montar(PA.modelo.estado, params) || {}; },

    /* Menu de pausa (G07): botões empilhados. "Controles" e "Configurações" abrem dentro da pausa. */
    painelPausa() {
      if (pausado === "controles") return jogo.painelControles(() => jogo.telaPausa("menu", "pausa-controles"));
      if (pausado === "configuracoes") return jogo.painelConfiguracoes(() => jogo.telaPausa("menu", "pausa-configuracoes"));
      const R = PA.roteiro.pausa;
      return {
        tipo: "simples", titulo: R.titulo, x: 520, y: 140, w: 400, vertical: true, tituloCentro: true, foco: focoPausa,
        acoes: [
          { id: "pausa-continuar", rotulo: R.continuar, classe: "destaque", acao: jogo.continuar },
          { id: "pausa-controles", rotulo: R.controles, classe: "branco", acao: () => jogo.telaPausa("controles") },
          { id: "pausa-configuracoes", rotulo: R.configuracoes, classe: "branco", acao: () => jogo.telaPausa("configuracoes") },
          { id: "pausa-menu", rotulo: R.menu, classe: "branco", acao: () => { PA.modelo.reiniciar(); jogo.ir("inicio"); } }
        ]
      };
    },

    /* Conteúdo de consulta (componente fixo, aberto por um botão do HUD). Esc também fecha. */
    painelConsulta(id) {
      if (id === "pele-negra") {
        const P = PA.roteiro.bloco1.peleNegra;
        return {
          tipo: "simples", x: 120, y: 60, w: 1200, h: 690, titulo: P.titulo,
          imagem: { asset: "ilu_pele_negra_comparativo", w: 460, h: 420 },
          paragrafos: P.paragrafos, referencia: P.referencia, foco: "consulta-fechar",
          acoes: [{ id: "consulta-fechar", rotulo: P.fechar, classe: "destaque", acao: jogo.fecharConsulta }]
        };
      }
      return null;
    },
    consultaAberta() { return consulta; },

    /* Tela de Controles: lista os comandos de teclado e mouse */
    painelControles(aoVoltar) {
      const R = PA.roteiro.controles;
      return { tipo: "simples", titulo: R.titulo, x: 220, y: 60, w: 1000, h: 690, voltar: aoVoltar, voltarFora: true, foco: "hud-voltar", grupos: R.grupos, rolagem: true };
    },

    /* Configurações (G08): componente do sistema, aberto pela tela inicial e pela pausa */
    painelConfiguracoes(aoVoltar) {
      const R = PA.roteiro.configuracoes;
      return { tipo: "simples", titulo: R.titulo, x: 370, y: 180, w: 700, voltar: aoVoltar, voltarFora: true, foco: "hud-voltar", aviso: R.aviso };
    }
  };

  return jogo;
})();
