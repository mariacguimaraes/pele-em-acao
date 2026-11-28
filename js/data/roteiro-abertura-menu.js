/*
  js/data/roteiro-abertura-menu.js — os TEXTOS da Abertura e do Menu (seleção de caso, leito, priorização).
  Só texto: nada de posição, cor ou regra. Para corrigir uma fala, mexa só aqui.
  Formato de uma fala: { quem: "camila" | "joao" | "narrador" | "prototipo", texto: "...", tom: "ok" | "erro" | "crit" }
  <b>...</b> deixa a palavra em negrito.
  Origem: falas copiadas de legado/js/game.js (que segue o roteiro "Corrigido").
*/
window.PA = window.PA || {};
PA.roteiro = PA.roteiro || {};

/* Atalho para escrever falas da Enfa. Camila */
PA.fala = (texto, tom) => ({ quem: "camila", texto, tom });

/* Quem fala e em qual variante do balão:
   tipo "fala"   → retrato + etiqueta com o nome + texto à esquerda
   tipo "status" → sem retrato e sem nome, texto centralizado (narração, status, avisos)
   Uma fala também pode escolher a variante sozinha: { quem: "camila", tipo: "status", texto: "..." } */
PA.roteiro.falantes = {
  camila: { nome: "Enfermeira Camila", avatar: "per_camila_retrato", tipo: "fala" },
  joao: { nome: "Sr. João", avatar: "per_joao_retrato", tipo: "fala" },
  narrador: { nome: "", avatar: null, tipo: "status" },
  prototipo: { nome: "Aviso do protótipo", avatar: null, tipo: "status" }
};

/* ---------- Tela 1 · Inicial ---------- */
PA.roteiro.inicio = {
  iniciar: "Iniciar o jogo",
  sobre: "Sobre o jogo",
  configuracoes: "Configurações"
};

PA.roteiro.sobre = {
  titulo: "Sobre o jogo",
  itens: [
    ["Fundamentação", "Guideline Internacional de Prevenção e Tratamento de Lesões por Pressão 2026 (EPUAP, NPIAP, PPPIA)."],
    ["Origem acadêmica", "produto tecnológico da dissertação de Mestrado de Camila Lemos Guimarães, PPG em Enfermagem da EEAN/UFRJ."],
    ["Nota técnica", "linguagem simplificada para a dinâmica do jogo, com termos técnicos preservados."],
    ["Pontuação", "cada bloco começa com 100 pontos; priorizar a avaliação dá +50. Máximo de 450 no Índice de Aproveitamento Simulado (IAS)."]
  ],
  /* Créditos (rolam sozinhos quando passam da área visível). [a confirmar] = falta a informação. */
  creditosTitulo: "Créditos",
  creditos: [
    ["Pesquisa, roteiro e conteúdo clínico", "Camila Lemos Guimarães — Mestrado, PPG em Enfermagem, EEAN/UFRJ."],
    ["Orientação", "[a confirmar]"],
    ["Design, ilustração e desenvolvimento", "[a confirmar]"],
    ["Referência clínica", "Guideline Internacional de Prevenção e Tratamento de Lesões por Pressão 2026 (EPUAP, NPIAP, PPPIA)."]
  ],
  rotuloRolagem: "Informações e créditos do jogo"
};

/* ---------- Abertura (3 falas de boas-vindas) ---------- */
PA.roteiro.abertura = {
  pular: "Pular abertura",
  falas: [
    PA.fala("Olá! Boas-vindas ao <b>Pele em Ação</b>. Este é um espaço para você aprimorar seu raciocínio clínico e aplicar na prática as evidências científicas atualizadas sobre prevenção de lesões por pressão."),
    PA.fala("Aqui você assume o papel do profissional de enfermagem responsável pelo cuidado, cujas decisões garantem a segurança do paciente."),
    PA.fala("Lembre-se: aprenderemos com cada acerto e, principalmente, com cada desafio. O seu objetivo é um cuidado de enfermagem de excelência! <b>Vamos começar?</b>")
  ]
};

/* ---------- Tela 2 · Seleção de caso (corredor) ----------
   Os dados de cada caso (nome, características, se está disponível) ficam em js/data/casos.js. */
PA.roteiro.selecao = {
  titulo: "Selecione o caso clínico",
  fala: PA.fala("Para começarmos, qual caso clínico você deseja estudar hoje?"),
  emBreve: "Caso disponível em breve",
  rotuloLista: nome => `Características do caso: ${nome}`,
  anterior: "Quarto anterior",
  proximo: "Próximo quarto",
  iniciar: "Iniciar atendimento",
  /* Texto que o leitor de tela anuncia ao trocar de quarto */
  anuncio: (i, total, caso) => `Quarto ${i} de ${total}: ${caso.disponivel ? caso.nome + ". " + caso.caracteristicas.map(c => c.texto).join(", ") + "." : "caso disponível em breve."}`
};

/* ---------- Tela 3 · O leito do Sr. João ---------- */
PA.roteiro.leito = {
  voltar: "Voltar",
  falas: [
    PA.fala("Este é o Sr. João, de 75 anos. Ele está na nossa enfermaria em pós-operatório estável de <b>correção cirúrgica de fratura no fêmur direito.</b>"),
    PA.fala("Possui Diabetes Mellitus e Hipertensão Arterial. Ao examiná-lo, notei que está orientado, mas bastante <b>hipoativo</b> e <b>emagrecido</b>."),
    PA.fala("Ele usa fralda por incontinência e hoje quase não aceitou a refeição, embora consiga engolir sem problemas. <b>Vamos estruturar o seu plano de cuidados?</b>"),
    PA.fala("Para evitarmos uma lesão por pressão em seu João, <b>o que faremos primeiro?</b>")
  ]
};

/* Investigação clínica opcional (pistas no cenário) */
PA.roteiro.investigacao = {
  encerrar: "Encerrar investigação",
  contador: (n, total) => `Investigação clínica · ${n}/${total} pistas`,
  pistas: {
    bandeja: { rotulo: "Bandeja", texto: "Ingestão menor que 50% das refeições oferecidas" },
    fralda: { rotulo: "Fralda", texto: "Presença de umidade por incontinência urinária" },
    regua: { rotulo: "Régua de gases", texto: "Paciente em ar ambiente, estável." }
  }
};

/* ---------- Tela 4 · Priorização ("menu de priorização") ---------- */
PA.roteiro.blocos = {
  b1: "Conhecer o paciente e avaliar a pele",
  b2: "Mudar a posição e ajustar os apoios",
  b3: "Limpar e proteger a pele",
  b4: "Cuidar da alimentação e da hidratação"
};

PA.roteiro.priorizacao = {
  titulo: "Priorização das ações assistenciais",
  confirmar: "Confirmar prioridades",
  /* Instrução de cada variante da tela (A, B, C) */
  instrucao: {
    a: "Marque a prioridade de cada ação: Alta, Média ou Baixa.",
    b: "Ordene da mais para a menos prioritária: arraste ou use as setas.",
    c: "Coloque as fichas 1, 2 e 3 nas ações que você faria primeiro."
  },
  niveis: [
    { valor: 1, rotulo: "Alta", icone: "⬆" },
    { valor: 2, rotulo: "Média", icone: "➡" },
    { valor: 3, rotulo: "Baixa", icone: "⬇" }
  ],
  subir: rotulo => `Subir: ${rotulo}`,
  descer: rotulo => `Descer: ${rotulo}`,
  posicao: (rotulo, i, n) => `${rotulo}: posição ${i} de ${n}`,
  ficha: n => `Ficha ${n}`,
  fichaNaAcao: (n, rotulo) => `Ficha ${n} colocada em: ${rotulo}`,
  slotVazio: rotulo => `Sem ficha: ${rotulo}. Escolha uma ficha e ative para colocar aqui.`,
  slotCom: (n, rotulo) => `Ficha ${n} em: ${rotulo}. Ative para tirar.`,
  feito: "feito",
  fala: PA.fala("Para garantir a segurança do Sr. João e evitar que a pele dele sofra danos, precisamos agir. Por qual dessas tarefas você vai começar o seu cuidado?"),
  /* Avisos do protótipo (não são falas do jogo) */
  foraDoEscopo: nome => ({ quem: "prototipo", texto: `O bloco “${nome}” ainda não foi migrado para esta versão. Ele foi marcado como concluído para você poder testar a ordem de prioridade. A versão completa continua em /legado/.` }),
  todosFeitos: { quem: "prototipo", texto: "Todos os blocos foram percorridos. Nesta versão o relatório final ainda não foi migrado; você volta para a tela inicial." }
};

/* ---------- Pausa ---------- */
PA.roteiro.pausa = {
  titulo: "Pausado",
  continuar: "Continuar",
  controles: "Controles",
  configuracoes: "Configurações",
  menu: "Sair para o menu",
  botao: "Pausar"
};

/* ---------- Controles (aberto pela pausa) ---------- */
PA.roteiro.controles = {
  titulo: "Controles",
  grupos: [
    { titulo: "Teclado", itens: [
      ["Tab / Shift + Tab", "Ir para o próximo botão / voltar ao anterior"],
      ["Enter ou Espaço", "Ativar o botão em foco e avançar a fala"],
      ["← →", "Trocar de quarto no corredor (seleção de caso)"],
      ["Segurar Espaço ou Enter", "Dígito-pressão: segurar pelo tempo pedido"],
      ["M", "Abrir o menu do protótipo (só nesta versão de teste)"]
    ] },
    { titulo: "Mouse ou toque", itens: [
      ["Clique", "Ativar botões e pontos do cenário"],
      ["Arrastar para o lado", "Trocar de quarto no corredor"],
      ["Segurar o clique", "Dígito-pressão"]
    ] }
  ]
};

/* ---------- Configurações (aberta pela tela inicial e pela pausa) ---------- */
PA.roteiro.configuracoes = {
  titulo: "Configurações",
  aviso: "Em breve: mapeamento de botões e configurações gerais"
};

/* ---------- Rótulos gerais da interface ---------- */
PA.roteiro.ui = {
  continuar: "Continuar",
  info: "Informações",
  pagina: (i, n) => `${i}/${n}`,
  tons: { ok: "✓ Acerto", erro: "⚠ Atenção", crit: "⛔ Alerta crítico" }
};
