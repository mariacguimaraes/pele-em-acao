/*
  js/data/roteiro-bloco4.js — os TEXTOS do Bloco 4 ("Cuidar da alimentação e da hidratação").
  Falas, rótulos dos botões e da ficha. Nada de regra ou layout aqui.
  Origem: inventário de textos do roteiro corrigido (TXT-107 a TXT-129) e legado/js/game.js.
  Decisões de 13/12: ficha sem porcentagem; prato com 3 áreas; cabeceira com régua de ângulo.
  Textos novos da equipe (fora do roteiro, precisam de validação clínica) levam o comentário VALIDAR.
*/
window.PA = window.PA || {};
PA.roteiro = PA.roteiro || {};
(function () {
const C = PA.fala;
const J = (texto, tom) => ({ quem: "joao", texto, tom });
const N = texto => ({ quem: "narrador", texto });

PA.roteiro.bloco4 = {
  titulo: "Cuidar da alimentação e da hidratação",

  /* 1. Avaliação da ingesta */
  tituloIngesta: "Avaliação da ingesta",
  intro: [C("Observe ativamente o cenário. Clique na <b>bandeja</b> para avaliar quanto o Sr. João comeu.")],
  /* VALIDAR: texto da equipe, fora do roteiro */
  infoBandeja: "Clique na bandeja (ou Enter) para ver o prato de perto.",
  bandejaAria: "Bandeja da refeição do Sr. João: ver o prato de perto",
  /* VALIDAR: texto da equipe, fora do roteiro */
  infoPrato: "Clique em cada quadrante da bandeja para observar o que foi consumido. Depois marque a ficha e envie a avaliação.",
  /* Falas do narrador (caixa de status) ficam sem <b>: a caixa centralizada quebra o negrito em outra linha.
     As 3 áreas do prato (asset: retângulo em cima e dois quadrados embaixo). Pistas do roteiro, adaptadas às 3 áreas. */
  areas: {
    /* 4 quadrantes, como no roteiro: carne em dois, purê em um, gelatina em um */
    carne: { rotulo: "Quadrante de cima, à esquerda (carne)", pista: N("A carne, a principal fonte de proteína, está quase intacta.") },
    carne2: { rotulo: "Quadrante de cima, à direita (carne)", pista: N("A carne, a principal fonte de proteína, está quase intacta.") },
    pure: { rotulo: "Quadrante de baixo, à esquerda (purê)", pista: N("O purê foi quase todo consumido.") },
    gelatina: { rotulo: "Quadrante de baixo, à direita (gelatina)", pista: N("A gelatina está intacta.") }
  },
  areaAria: (rotulo, visto) => rotulo + (visto ? " (observado)" : ": observar"),
  ficha: "Ficha de avaliação da ingesta",
  fichaInstrucao: "Selecione o nível de ingesta do paciente.",
  /* Decisão de 13/12: sem porcentagem */
  opcoes: { excelente: "Ingesta excelente", adequada: "Ingesta adequada", insuficiente: "Ingesta insuficiente" },   /* TXT-107 a 109 */
  enviar: "Enviar avaliação",
  /* VALIDAR: texto da equipe, fora do roteiro */
  observeAntes: N("Observe os quatro quadrantes da bandeja antes de enviar a avaliação."),
  ingestaCerta: [   /* TXT-110 */
    C("<b>Avaliação correta!</b> O Sr. João rejeitou mais de 50% da porção proteica oferecida.", "ok"),
    C("Sem o aporte adequado de proteínas a pele perde sua capacidade de resistência e tolerância contra a pressão contínua, tornando-se mais vulnerável às lesões. Esse indicador foi encaminhado ao serviço de Nutrição para o ajuste imediato da dieta.")
  ],
  ingestaErrada: [  /* TXT-111 */
    C("<b>Análise imprecisa.</b> Observe o consumo dos alimentos: o paciente consumiu menos da metade da porção proteica planejada.", "erro"),
    C("Não considerar esse dado é <b>perigoso</b>, pois a baixa ingestão de proteínas reduz a capacidade de regeneração celular e acelera o desgaste da pele sob pressão. O registro correto foi inserido no sistema e notificado à Nutrição.")
  ],

  /* 2. Escuta ativa (opcional, decisão de 24/11) e intervenção direta */
  tituloEscuta: "Escuta ativa",
  escutaIntro: [   /* TXT-112 */
    C("A avaliação do conteúdo do prato nos forneceu informações objetivas sobre a alimentação, mas na enfermagem precisamos entender o <b>contexto</b> de cada paciente."),
    C("Antes de tomar qualquer decisão, utilize a ferramenta de <b>Escuta Ativa</b> para investigar o motivo dessa baixa ingesta.")
  ],
  escutaAtiva: "Escuta ativa",
  /* VALIDAR: texto da equipe, fora do roteiro */
  infoEscuta: "Use a Escuta Ativa para ouvir o Sr. João, ou siga direto para a conduta.",
  irConduta: "Escolher conduta",
  escuta: [   /* TXT-113 e 114 */
    J("Ah, meu filho(a)... É que eu estou com muita <b>dor na perna</b> por causa da cirurgia, e a <b>bandeja ficou longe</b>, eu não conseguia alcançar os talheres direito."),
    J("Além disso, essa comida de hospital não tem gosto de nada... acabei <b>perdendo o apetite</b>.")
  ],
  /* VALIDAR: texto da equipe, fora do roteiro (pular a escuta: −25) */
  semEscuta: [C("Você decidiu a conduta <b>sem ouvir o Sr. João</b>. A escuta ativa revela barreiras como dor e dificuldade de alcançar a bandeja, que mudam o cuidado.", "erro")],

  tituloConduta: "Intervenção direta",
  instrucaoConduta: "Selecione o que achar mais adequado ao cenário do paciente.",
  condutas: {   /* TXT-115 a 117 */
    ajuda: { titulo: "Estimular e Ajudar", texto: "Ajustar a posição do paciente (respeitando a fratura), aproximar a bandeja, oferecer auxílio e estimulação verbal e registrar a queixa de dor para analgesia." },
    plantao: { titulo: "Deixar para o Próximo Plantão", texto: "Registrar em prontuário que o paciente recusou a dieta por dor e orientar a equipe do turno da noite a observar a próxima refeição." },
    meta: { titulo: "Enfatizar a Meta Nutricional", texto: "Explicar ao Sr. João a importância da proteína para a cicatrização e estimular para que ele coma o restante da comida." }
  },
  escolherAcao: "Escolher ação",
  resultado: {
    ajuda: [   /* TXT-118 */
      N("O Sr. João se alimentou um pouco mais!"),
      C("<b>Excelente conduta!</b> A assistência de enfermagem vai além da dimensão técnica; ela identifica barreiras físicas e emocionais.", "ok"),
      C("Ao ajustar o leito, aliviar o desconforto e oferecer apoio, você garantiu o aporte calórico necessário para proteger a integridade tecidual do Sr. João.")
    ],
    plantao: [   /* TXT-119 */
      N("O prato é recolhido intacto. O Sr. João permanece em jejum prolongado e com dor."),
      C("Atrasar a intervenção adequada para promover a alimentação do paciente de alto risco acelera o catabolismo. Sem o aporte proteico imediato nas próximas horas, as células sofrem hipóxia precoce sob a pressão do leito, acelerando o surgimento da lesão. O recomendado é já solucionar a dor e eliminar a barreira mecânica que dificultam a alimentação.", "erro")
    ],
    meta: [   /* TXT-120 */
      N("O Sr. João fica visivelmente agitado, recusa o alimento com irritação e engasga levemente com o purê."),
      C("<b>Conduta inadequada!</b> Forçar a alimentação em um paciente com dor gera <b>estresse</b> e risco de quebra do <b>vínculo terapêutico</b>. A recusa alimentar é um sinal clínico que exige manejo do conforto, não imposição.", "crit")
    ]
  },

  /* 3. Hidratação ativa */
  tituloHidratacao: "Hidratação ativa",
  hidratacaoIntro: [   /* TXT-121 */
    C("Além do suporte nutricional, a <b>estabilidade hídrica</b> é fundamental. O Sr. João precisa de hidratação adequada para preservar a elasticidade e a tolerância do tecido cutâneo."),
    C("Atualmente, ele encontra-se orientado, porém <b>hipoativo</b> e <b>restrito ao leito</b>. Considerando o item de suporte hídrico disponível, quais cuidados de segurança você deve adotar antes de oferecer a água por via oral?")
  ],
  /* VALIDAR: texto da equipe, fora do roteiro. Faixa segura 30º a 45º vem do legado; ângulos em validação com a Camila. */
  /* 14/12: subtítulo da cena. Texto da equipe, adaptado de TXT-121 ("cuidados de segurança antes de oferecer a água");
     não revela a faixa segura. VALIDAR com a Camila. */
  subtituloCabeceira: "Ajuste a cabeceira do Sr. João para que ele possa beber água com segurança.",
  infoCabeceira: "Use os botões para subir ou descer a cabeceira. Quando achar seguro, ofereça o copo d'água.",
  cabeceira: "Cabeceira",
  cabeceiraValor: g => `${g}°`,
  cabeceiraAnuncio: g => `Cabeceira a ${g} graus`,
  subir: "Subir cabeceira",
  descer: "Descer cabeceira",
  oferecerAgua: "Oferecer copo d'água",
  engasgo: [   /* TXT-124 e 125 */
    J("Cof... cof! Argh...", "crit"),
    C("<b>Cuidado!</b> Ele quase aspirou o líquido ingerido para o pulmão. Oferecer água com o paciente deitado e hipoativo é um risco para <b>complicações!</b> Eleve a cabeceira antes de continuar.", "crit")
  ],
  sede: J("Obrigado... estava com muita sede!", "ok"),   /* TXT-122 */
  hidratacaoOk: C("A hidratação oral imediata restabelece o equilíbrio hídrico e preserva a elasticidade da pele, mas não atua sozinha na tolerância do tecido contra a pressão contínua. Para aumentar a resistência tecidual contra as cargas mecânicas provocadas pelo peso do corpo, o organismo necessita de um suporte nutricional calórico-proteico específico. Vamos associar essas duas condutas?", "ok"),   /* TXT-123 */
  hidratacaoAposEngasgo: C("Excelente. No entanto, preste atenção: a hidratação oral restabelece apenas o <b>equilíbrio hídrico inicial</b>. Para restabelecer a integridade e a tolerância cutânea do Sr. João, o tecido necessita do aporte imediato de nutrientes essenciais. Hidratar é o passo inicial, mas o suporte nutricional é indispensável para a eficácia do plano preventivo.", "ok"),   /* TXT-126 */

  /* 4. Acionamento da equipe */
  tituloEquipe: "Acionamento da equipe",
  equipeIntro: [C("O manejo imediato do conforto foi realizado. No entanto, para garantir que o Sr. João receba um plano terapêutico adequado ao seu déficit metabólico, precisamos trabalhar em conjunto. Toque no <b>ramal</b> para acionar o suporte especializado.")],   /* TXT-127 */
  ramal: "Ramal",
  /* VALIDAR: texto da equipe, fora do roteiro */
  infoRamal: "Clique no ramal para acionar a equipe.",
  /* TXT-128 ("Encaminhar o caso…") saiu em 13/12: clicar no ramal já aciona a equipe */
  fim: [   /* TXT-129 */
    N("A equipe multiprofissional foi acionada."),
    C("<b>Perfeito.</b> O acionamento da <b>Equipe Multiprofissional</b> foi registrado.", "ok"),
    C("A parceria com o nutricionista para desenhar o <b>plano dietético</b> e com o médico para a prescrição formal de suplementos <b>hiperproteicos</b> e manejo analgésico é o que garante uma linha de cuidado eficiente para manter a integridade da pele do Sr. João.")
  ]
};
})();
