/*
  js/data/casos.js — os CASOS CLÍNICOS da tela de seleção (um quarto do corredor para cada caso).
  Só dados: nada de posição, cor ou regra. Para incluir um caso novo, acrescente um item na lista;
  o corredor ganha mais um quarto sozinho.
    id              → identificador do caso (vai para o estado do jogo ao iniciar)
    disponivel      → false = "Caso disponível em breve" e botão desativado
    nome            → como o caso aparece no painel
    porta           → "aberta" ou "fechada" (qual asset de porta o quarto usa)
    paciente        → ID do asset da pessoa vista pela porta (ver assets/manifest.js)
    caracteristicas → lista do painel; cada item tem um ícone (ID do manifesto), um rótulo e um texto
                      (o rótulo aparece na variante "b" do cartão; proposta, confirmar com a Camila)
*/
window.PA = window.PA || {};

PA.casos = [
  {
    id: "joao",
    disponivel: true,
    nome: "Sr. João",
    nomeCompleto: "João Batista Ferreira",   /* proposta (01/12): confirmar com a Camila */
    porta: "aberta",
    paciente: "per_joao_leito",
    caracteristicas: [
      { icone: "ico_caso_idade", rotulo: "Idade", texto: "75 anos" },
      { icone: "ico_caso_cirurgia", rotulo: "Condição", texto: "Pós-operatório de Fêmur" },
      { icone: "ico_caso_alimentacao", rotulo: "Alimentação", texto: "Baixa ingesta alimentar" },
      { icone: "ico_caso_hipoativo", rotulo: "Estado geral", texto: "Hipoativo" }
    ]
  },
  {
    id: "quarto2",
    disponivel: false,
    nome: "Quarto 2",
    porta: "fechada",
    paciente: "per_paciente2_leito",
    caracteristicas: []
  },
  {
    id: "quarto3",
    disponivel: false,
    nome: "Quarto 3",
    porta: "fechada",
    paciente: "per_paciente3_leito",
    caracteristicas: []
  }
];
