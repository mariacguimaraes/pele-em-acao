/*
  js/data/roteiro-relatorio.js — os TEXTOS da Tela Final (Relatório de desempenho clínico).
  Nada de regra ou layout aqui.
  Origem: inventário de textos do roteiro corrigido (TXT-130 a TXT-139) e docs/revisao-pontuacao.md (v4, 24/11).
  Textos novos da equipe (fora do roteiro) levam o comentário VALIDAR.
*/
window.PA = window.PA || {};
PA.roteiro = PA.roteiro || {};
(function () {
const C = PA.fala;

PA.roteiro.relatorio = {
  /* TXT-130 — abertura do relatório (Enfa. Camila) */
  abertura: [
    C("<b>Concluímos</b> esta sessão de simulação virtual! A garantia da segurança do paciente baseia-se no gerenciamento ativo dos <b>riscos</b> e na definição correta de <b>prioridades assistenciais.</b>"),
    C("Vamos analisar como as suas <b>avaliações clínicas</b> e <b>tomadas de decisão</b> impactaram diretamente a evolução do quadro da integridade da pele do Sr. João hoje?")
  ],
  /* TXT-131 e TXT-132 — desbloqueio dos bônus (só aparecem se liberados) */
  falaColchao: C("Seu plano de gerenciamento de cargas mecânicas atingiu a <b>excelência técnica</b>. Você acaba de desbloquear o <b>Colchão Pneumático de Alta Tecnologia</b> para as suas próximas simulações! Com ele, a redistribuição de pressão do Sr. João será automatizada.", "ok"),
  falaPelicula: C("O seu manejo do microclima e proteção cutânea do Sr. João foi livre de riscos. Você acaba de desbloquear a <b>Película Protetora em Spray</b> (Barreira Líquida Avançada) para as suas próximas sessões simuladas!", "ok"),

  /* Textos do Figma "Relatório/ Finalização/ Resultados" */
  titulo: "Desempenho do plantão",
  voceTirou: v => `Você tirou: ${v} pontos`,
  parabens: "Parabéns!",
  desbloqueouUma: "Você desbloqueou uma nova recompensa.",
  desbloqueouVarias: "Você desbloqueou novas recompensas.",
  semRecompensa: "Nenhuma tecnologia bônus desbloqueada. Faça 100 pontos em Reposicionamento ou em Manejo do Microclima para liberar.",   /* VALIDAR (vem do legado) */
  explicaColchao: "Seu planejamento do reposicionamento liberou o Colchão Pneumático.",   /* VALIDAR: o Figma só tem o texto da película */
  explicaPelicula: "Seu desempenho no manejo e proteção da pele liberou a Película Protetora em Spray.",
  proximas: "O item estará disponível nas próximas sessões para apoiar seus cuidados com o paciente.",
  jogueNovamente: "Jogue novamente para conquistar novos itens e explorar outros casos clínicos.",
  voltarMenu: "Voltar para o menu",
  /* VALIDAR: rótulos da equipe */
  iasRotulo: "Índice de Aproveitamento Simulado (IAS)",
  iasValor: (v, max) => `${v} de ${max} pontos`,
  dominiosTitulo: "Pontuação por domínio",
  dominios: {
    b1: "Avaliação Diagnóstica",
    b2: "Reposicionamento",
    b3: "Manejo do Microclima",
    b4: "Ingesta e Hidratação",
    prioridade: "Critério de Priorização Assistencial"
  },
  dominioAria: (nome, v, max) => `${nome}: ${v} de ${max} pontos`,
  negativoNota: "Valores negativos aparecem no relatório, mas contam como zero no IAS.",

  /* Revisão da partida (decisão C10/C13): todos os erros, na ordem em que aconteceram */
  revisaoTitulo: "Revisão da partida",
  revisaoVazia: "Nenhum erro clínico nesta partida. Todas as condutas seguiram o protocolo.",
  revisaoAria: "Revisão da partida: lista de erros, role para ver todos",
  criticoEtiqueta: "Erro crítico",
  pontosPerdidos: p => (p ? `−${p} pontos` : "sem desconto"),

  selosTitulo: "Selos",
  conquistado: "conquistado",
  bloqueado: "bloqueado",
  selos: {
    /* Regra nova (24/11): investigação da Tela 3. VALIDAR texto e regra com a Camila (roteiro: "Precisão na Escala de Braden e Ingesta") */
    aguia: { nome: "Olhar de Águia", descricao: "Investigou as três pistas do leito antes de priorizar o cuidado." },
    /* Nome final de 24/11 (antes: Mão Leve). VALIDAR texto */
    mao: { nome: "Mão Precisa", descricao: "Manteve a dígito-pressão pelo tempo correto." },
    mestre: { nome: "Mestre do Posicionamento", descricao: "Acerto do ângulo de 30º e calcanhares livres." },          /* TXT-137 */
    esp: { nome: "Especialista em Proteção", descricao: "Higiene suave com pH neutro e aplicação de barreira." },      /* TXT-138 */
    humaniza: { nome: "Humaniza", descricao: "Evitou a dor do paciente com escuta ativa e condutas ergonômicas." }     /* TXT-139, sem a menção ao perfil */
  },

  bonusTitulo: "Tecnologias bônus",
  bonus: {
    colchao: { nome: "Colchão Pneumático de Alta Tecnologia", condicao: "100 pontos em Reposicionamento" },
    pelicula: { nome: "Película Protetora em Spray", condicao: "100 pontos em Manejo do Microclima" }
  },

  desfechoTitulo: "Evolução do Sr. João",
  /* TXT-133 e TXT-134 */
  desfechos: {
    excelente: { rotulo: "Desfecho excelente", texto: "Graças às suas ações de prevenção, a hiperemia no sacro do Sr. João regrediu. Ele passará a noite confortável após se alimentar e com menos riscos de desenvolver uma lesão por pressão. Excelente trabalho!" },
    inadequado: { rotulo: "Atenção", texto: "Embora você tenha se dedicado ao cuidado do Sr. João, algumas falhas nas medidas de prevenção podem contribuir para a manutenção ou agravamento do dano tecidual. Vamos revisar os protocolos preventivos baseados em evidências e reaplicar esta sessão simulada para o aprimoramento das competências técnicas?" }
  }
};
})();
