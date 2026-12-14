/*
  js/data/roteiro-bloco2.js — os TEXTOS do Bloco 2 ("Mudar a posição e ajustar os apoios").
  Falas, rótulos dos botões e do inventário. Nada de regra ou layout aqui.
  Origem: roteiro corrigido da Camila (Bloco 2, Fases A–C) e legado/js/game.js.
  Textos novos da equipe (fora do roteiro, precisam de validação clínica): angulo15, angulo30, coximFora,
  faltaCostas, faltaPanturrilha, fim. O asterisco no fim das falas foi retirado em 13/12.
*/
window.PA = window.PA || {};
PA.roteiro = PA.roteiro || {};
(function () {
const C = PA.fala;
const J = (texto, tom) => ({ quem: "joao", texto, tom });
const N = texto => ({ quem: "narrador", texto });

PA.roteiro.bloco2 = {
  titulo: "Reposicionar paciente",

  /* Intro */
  intro: [
    C("O objetivo principal desta intervenção é não deixar o Sr. João na <b>mesma posição</b> por muito tempo. Vamos revezar de 2 em 2 horas e realizar um rodízio programado entre as posições de <b>decúbito dorsal</b> e <b>inclinações laterais</b> para a esquerda e para a direita."),
    C("É importante não deixar ele deitado totalmente de lado em cima do osso do quadril (90º) e nem com a cabeceira muito alta, senão pode <b>escorregar</b> e sofrer <b>danos</b> causados pelas forças de fricção e cisalhamento contra o lençol."),
    C("Um <b>ângulo de 30º</b> é o ideal para proteger o osso e a pele.")
  ],

  /* Fase A · pedir ajuda e escolher o lado */
  infoVirar: "Peça ajuda a um colega. Use as setas para inclinar o Sr. João (cada seta gira o corpo dele para o lado em que aponta na tela) e, no ângulo que escolher, clique em “Finalizar reposição”. A fratura é no fêmur direito.",
  finalizarReposicao: "Finalizar reposição",
  /* Indicador de inclinação (HUD) */
  inclinacao: "Inclinação",
  inclinacaoValor: g => g ? `${g}°` : "De frente",
  inclinacaoAnuncio: g => g ? `Sr. João inclinado a ${g} graus para a esquerda` : "Sr. João de frente (decúbito dorsal)",
  pedirAjuda: "Pedir ajuda",
  virarEsquerda: "Inclinar o Sr. João para a esquerda dele (direita da tela)",
  virarDireita: "Inclinar o Sr. João para a direita dele (esquerda da tela)",
  ajudaChegou: N("Um colega da equipe de enfermagem chegou para ajudar no reposicionamento."),
  semAjuda: [
    C("O Sr. João está com muita dor no <b>fêmur direito</b> e não consegue nos ajudar.", "erro"),
    C("Fazer esse procedimento sozinho contraria as diretrizes de <b>ergonomia e mecânica corporal</b> adequada do trabalhador, além de elevar exponencialmente o risco de <b>lesões mecânicas</b> por forças de fricção e cisalhamento na pele vulnerável do idoso.", "erro"),
    C("Clique em “<b>Pedir ajuda</b>” para chamarmos o colega da equipe.")
  ],
  fratura: [
    /* Retrato com dor no balão da fala (14/12) */
    Object.assign(J("Ai! Minha <b>perna operada</b>! Não!", "crit"), { avatar: "per_joao_retrato_dor" }),
    C("<b>Atenção!</b> O Sr. João está em pós-operatório cirúrgico recente de fratura de <b>fêmur DIREITO</b>. Reposicioná-lo sobre o lado afetado contraria as diretrizes de segurança, causa <b>dor física</b> extrema e pode comprometer a estabilização cirúrgica do osso.", "crit"),
    C("O guideline recomenda preferencialmente o <b>decúbito lateral esquerdo</b> ou o <b>decúbito dorsal inclinado a 30º</b>. Planeje seu cuidado protegendo a região vulnerável!", "crit")
  ],

  /* Fase B · inventário (apresentação) */
  inventarioIntro: [
    C("Para o posicionamento do Sr. João, temos disponíveis em nossa unidade <b>travesseiros convencionais e coxins de espuma.</b>"),
    C("O nosso desafio clínico consiste em otimizar a aplicação desses recursos combinados, garantindo o correto <b>alinhamento corporal</b>, a <b>descompressão</b> das proeminências ósseas e a <b>eficácia</b> do protocolo preventivo."),
    C("Faça as escolhas certas para acumular pontos e tentar liberar uma <b>tecnologia bônus</b> ao final do jogo!")
  ],

  /* Confirmação do ângulo ("Finalizar reposição") */
  angulo90: [
    C("Cuidado! Nessa posição, todo o peso do paciente está em cima do <b>osso do quadril</b>, aumentando o risco de isquemia compressiva imediata no tecido subjacente. Essa posição acelera a <b>deformação tecidual profunda</b> e a <b>degradação microvascular</b>. Vamos ajustar o ângulo do posicionamento para 30º.", "erro")
  ],
  /* VALIDAR: texto da equipe, fora do roteiro (validação clínica pendente) */
  angulo15: [
    C("Com uma inclinação de apenas 15º, o peso do Sr. João continua sobre a <b>região sacral</b>, que já está sensível. A pressão não é aliviada. Vamos ajustar o ângulo do posicionamento para <b>30º</b>.", "erro")
  ],
  /* VALIDAR: texto da equipe, fora do roteiro (validação clínica pendente) */
  angulo30: [
    C("Isso! A inclinação de <b>30º</b> alivia o sacro sem colocar o peso sobre o quadril. Agora vamos ajustar os <b>apoios</b>.", "ok")
  ],

  /* Fase C · apoios */
  tituloApoios: "Ajustar apoios do paciente",
  finalizarAjustes: "Finalizar ajustes",
  infoApoios: "Abra o inventário e arraste um item até o ponto do corpo: costas (travesseiro, para manter 30º), entre os joelhos e calcanhares (coxim de espuma sob a panturrilha, calcanhares flutuando). Para tirar um apoio, arraste-o de volta. Pelo teclado: escolha o item e depois o ponto; no ponto com apoio, Enter tira o item.",
  selecioneOnde: "Selecione onde quer posicionar o item",
  inventario: "Inventário",
  abas: [{ id: "apoios", rotulo: "Superfícies e apoios" }],
  itens: {
    travesseiro: { rotulo: "Travesseiro", asset: "inv_travesseiro", apoio: "cen_apoio-travesseiro" },
    coxim: { rotulo: "Coxim de espuma", asset: "inv_coxim-espuma", apoio: "cen_apoio-coxim" },
    colchao: { rotulo: "Colchão pneumático", asset: "inv_colchao-pneumatico", bloqueado: true },
    gel: { rotulo: "Coxins de gel", asset: "inv_coxins-gel", bloqueado: true }
  },
  bloqueado: "bloqueado",
  bloqueadoAria: nome => `${nome}: bloqueado. Conquiste o desempenho padrão-ouro para desbloquear este recurso no Relatório Final.`,
  selecioneItem: N("Escolha primeiro um item no inventário."),
  pontos: {
    costas: "Costas",
    joelhos: "Entre os joelhos",
    panturrilha: "Calcanhares"
  },
  pontoAria: (ponto, item) => item ? `${ponto}: ${item} posicionado. Enter tira o item.` : `${ponto}: posicionar o item escolhido`,
  /* VALIDAR: texto da equipe, fora do roteiro (validação clínica pendente) */
  coximFora: [
    C("O <b>coxim de espuma</b> é o apoio dos <b>calcanhares</b>, sob a panturrilha. Nas costas e entre os joelhos, use o <b>travesseiro</b>.", "erro")
  ],
  calcanhar: [
    C("Observe o posicionamento: colocar o travesseiro direto no calcanhar mantém a <b>pressão</b> na área. O correto é apoiar o <b>coxim de espuma</b> sob a <b>panturrilha</b> para que os calcanhares fiquem totalmente suspensos e livres de carga mecânica. <b>Vamos corrigir o apoio das pernas?</b>", "erro")
  ],
  finalizar: "Finalizar reposição",

  /* Fechamento: uma fala por apoio que faltou (o 90º reaproveita a fala do roteiro) */
  /* VALIDAR: texto da equipe, fora do roteiro (validação clínica pendente) */
  faltaCostas: C("Sem apoio nas costas, o Sr. João rola de volta e todo o peso fica sobre o <b>osso do quadril</b>, como numa lateral de 90º. Precisamos manter a inclinação de 30º com um travesseiro ou coxim nas costas.", "erro"),
  faltaJoelhos: J("Enfermeiro, <b>meu joelho está doendo</b>, parece que está um osso batendo no outro!", "erro"),
  /* VALIDAR: texto da equipe, fora do roteiro (validação clínica pendente) */
  faltaPanturrilha: C("Os calcanhares continuam apoiados no colchão. Um apoio sob a <b>panturrilha</b> deixa os calcanhares flutuando.", "erro"),
  acerto: C("Muito bem! O ângulo de 30º é o ideal para proteger o osso e a pele. E os calcanhares flutuando garantem alívio total da pressão!", "ok"),
  /* VALIDAR: texto da equipe, fora do roteiro (validação clínica pendente) */
  fim: C("Reposicionamento registrado. Vamos seguir para a próxima ação.")
};
})();
