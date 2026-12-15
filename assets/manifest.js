/*
  assets/manifest.js — a lista única de todas as imagens do jogo.
  Cada item tem:
    id          → nome único (é por ele que o código chama o asset)
    arquivo     → onde o arquivo final deve ser salvo (dentro de assets/img/)
    alt         → texto alternativo (o que um leitor de tela fala)
    tela        → em que tela(s) aparece
    placeholder → como desenhar enquanto o arquivo não existe (forma + rótulo)
  Como trocar um placeholder pela arte final: salve o arquivo com o MESMO caminho de "arquivo".
  Na próxima vez que a página abrir, a imagem aparece sozinha. Não precisa mexer no código.
  Formas de placeholder: retangulo, circulo, pessoa, pele, texto, fundo, icone.
  Regra de nomes: ver docs/modelo-nomeacao-assets.md (padrão familia_objeto_variacao_estado).
*/
window.PA = window.PA || {};

PA.assets = {
  /* ---------- Cenários (camada 1) ---------- */
  "bg_quarto": {
    arquivo: "assets/img/cenarios/bg_quarto.png",
    alt: "Quarto hospitalar claro, em tons de azul-claro e branco.",
    tela: "Abertura, Seleção de caso",
    placeholder: { forma: "fundo", rotulo: "bg_quarto · Fundo do quarto hospitalar" }
  },
  "bg_quarto_cima": {
    arquivo: "assets/img/cenarios/bg_quarto_cima.png",
    alt: "Quarto do Sr. João visto de cima, com o leito no centro.",
    tela: "Leito, Priorização, Bloco 1",
    placeholder: { forma: "fundo", rotulo: "bg_quarto_cima · Quarto visto de cima" }
  },
  "bg_sacro_close": {
    arquivo: "assets/img/cenarios/bg_sacro_close.png",
    alt: "Close (ocupa a tela) da região sacral do Sr. João.",
    tela: "Bloco 1 · Dígito-pressão",
    placeholder: { forma: "fundo", rotulo: "bg_sacro_close · Close da região sacral" }
  },

  /* Corredor da seleção de caso (L1-05). Ele é mais largo que o palco: 1440 + 720 px por quarto extra,
     porque a camada do fundo anda na metade da velocidade das portas (parallax).
     IDs propostos; referências antigas entre parênteses (ver Perguntas em aberto). */
  "bg_corredor": {
    arquivo: "assets/img/cenarios/bg_corredor.png",
    alt: "Corredor do hospital, com portas de quartos lado a lado.",
    tela: "Seleção de caso (camada de fundo do corredor)",
    placeholder: { forma: "fundo", rotulo: "bg_corredor · Corredor do hospital (ref. CEN-11)" }
  },

  /* ---------- Personagens (camadas 2 e 4) ---------- */
  "per_camila_retrato": {
    arquivo: "assets/img/personagens/per_camila_retrato.png",
    alt: "Enfermeira Camila, guia do plantão, sorrindo.",
    tela: "Todas as falas da Enfa. Camila",
    placeholder: { forma: "pessoa", rotulo: "per_camila_retrato · Enfa. Camila" }
  },
  "per_joao_retrato": {
    arquivo: "assets/img/personagens/per_joao_retrato.png",
    alt: "Sr. João, idoso de cabelos brancos.",
    tela: "Falas do Sr. João",
    placeholder: { forma: "pessoa", rotulo: "per_joao_retrato · Sr. João" }
  },
  "per_joao_dorsal": {
    arquivo: "assets/img/personagens/per_joao_dorsal.png",
    alt: "Sr. João deitado de costas no leito, emagrecido, com fralda à mostra.",
    tela: "Leito, Priorização, Bloco 1",
    placeholder: { forma: "pessoa", rotulo: "per_joao_dorsal · Sr. João em decúbito dorsal (fralda)" }
  },

  "per_joao_dorsal_fralda-limpa": {
    arquivo: "assets/img/personagens/joa_leito_dorsal_fralda-limpa.webp",
    alt: "Sr. João deitado de costas no leito, com fralda limpa.",
    tela: "Leito depois do Bloco 3 (ex.: Bloco 4)",
    placeholder: { forma: "pessoa", rotulo: "per_joao_dorsal_fralda-limpa" }
  },

  "per_joao_leito": {
    arquivo: "assets/img/personagens/per_joao_leito.png",
    alt: "Sr. João deitado no leito, visto pela porta aberta.",
    tela: "Seleção de caso (quarto 1)",
    placeholder: { forma: "pessoa", rotulo: "per_joao_leito · Sr. João no leito (ref. CEN-09-1)" }
  },
  "per_paciente2_leito": {
    arquivo: "assets/img/personagens/per_paciente2_leito.png",
    alt: "Outra paciente no leito, vista através da janela opaca da porta.",
    tela: "Seleção de caso (quarto 2)",
    placeholder: { forma: "pessoa", rotulo: "per_paciente2_leito · Paciente 2 (ref. A04)" }
  },

  "per_paciente3_leito": {
    arquivo: "assets/img/personagens/per_paciente-b.webp",
    alt: "Outro paciente no leito.",
    tela: "Seleção de caso (quarto 3)",
    placeholder: { forma: "pessoa", rotulo: "per_paciente3_leito · Paciente 3" }
  },
  "per_joao_retrato_dor": {
    arquivo: "assets/img/personagens/joa_busto_dor.webp",
    alt: "Sr. João com expressão de dor.",
    tela: "Bloco 2 (alerta crítico da fratura e falta de ajuda)",
    placeholder: { forma: "pessoa", rotulo: "joa_busto_dor" }
  },
  "cen_apoio-travesseiro": {
    arquivo: "assets/img/objetos/cen_apoio-travesseiro.webp", alt: "Travesseiro posicionado no Sr. João.", tela: "Bloco 2",
    placeholder: { forma: "retangulo", rotulo: "cen_apoio-travesseiro" }
  },
  "cen_apoio-coxim": {
    arquivo: "assets/img/objetos/cen_apoio-coxim.webp", alt: "Coxim de espuma sob a panturrilha.", tela: "Bloco 2",
    placeholder: { forma: "retangulo", rotulo: "cen_apoio-coxim" }
  },
  "cen_comoda_cima": {
    arquivo: "assets/img/objetos/cen_comoda_cima.webp", alt: "Cômoda vista de cima.", tela: "Bloco 4 · Avaliação da ingesta",
    placeholder: { forma: "retangulo", rotulo: "cen_comoda_cima" }
  },
  "cen_bandeja_cima": {
    arquivo: "assets/img/objetos/cen_bandeja_default_cima.webp",
    alt: "Bandeja vista de cima, em 4 quadrantes: carne quase intacta nos dois de cima, purê quase todo consumido embaixo à esquerda e gelatina intacta embaixo à direita.",
    tela: "Bloco 4 · Avaliação da ingesta",
    placeholder: { forma: "retangulo", rotulo: "cen_bandeja_default_cima" }
  },
  "bg_posto": {
    arquivo: "assets/img/cenarios/bg_posto.webp", alt: "Posto de enfermagem.", tela: "Tela Final",
    placeholder: { forma: "fundo", rotulo: "bg_posto" }
  },
  "bg_inicio": {
    arquivo: "assets/img/cenarios/bg_inicio.webp",
    alt: "Quarto hospitalar claro, em tons de verde-água, com janela, cortina e leito.",
    tela: "Tela inicial (menu), Sobre, Controles",
    placeholder: { forma: "fundo", rotulo: "bg_inicio" }
  },
  "bg_corredor_vao": {
    arquivo: "assets/img/cenarios/bg_corredor_vao.webp",
    alt: "Parede do corredor com o vão da porta do quarto.",
    tela: "Seleção de caso",
    placeholder: { forma: "fundo", rotulo: "bg_corredor_vao" }
  },

  /* ---------- Objetos (camada 2) ---------- */
  "obj_porta_quarto_aberta": {
    arquivo: "assets/img/objetos/obj_porta_quarto_aberta.png",
    alt: "Porta aberta do quarto.",
    tela: "Seleção de caso (quarto do caso disponível)",
    placeholder: { forma: "retangulo", rotulo: "obj_porta_quarto_aberta · Porta aberta (ref. CEN-09-1)" }
  },
  "obj_porta_quarto_fechada": {
    arquivo: "assets/img/objetos/obj_porta_quarto_fechada.png",
    alt: "Porta fechada do quarto, com janela opaca.",
    tela: "Seleção de caso (quarto bloqueado)",
    placeholder: { forma: "retangulo", rotulo: "obj_porta_quarto_fechada · Porta fechada com janela opaca (ref. CEN-09-2)" }
  },
  "obj_corredor_pilar": {
    arquivo: "assets/img/objetos/obj_corredor_pilar.png",
    alt: "Pilar do corredor em primeiro plano.",
    tela: "Seleção de caso (camada da frente do parallax)",
    placeholder: { forma: "retangulo", rotulo: "obj_corredor_pilar · Primeiro plano" }
  },
  "obj_regua_gases": {
    arquivo: "assets/img/objetos/obj_regua_gases.png",
    alt: "Régua de gases na parede, acima da cabeceira.",
    tela: "Leito, Bloco 1",
    placeholder: { forma: "retangulo", rotulo: "obj_regua_gases" }
  },
  "obj_lixeira": {
    arquivo: "assets/img/objetos/obj_lixeira.png",
    alt: "Lixeira.",
    tela: "Leito, Bloco 1",
    placeholder: { forma: "retangulo", rotulo: "obj_lixeira" }
  },
  "obj_mesa_cabeceira_esquerda": {
    arquivo: "assets/img/objetos/obj_mesa_cabeceira_esquerda.png",
    alt: "Mesa de cabeceira à esquerda do leito.",
    tela: "Leito, Bloco 1",
    placeholder: { forma: "retangulo", rotulo: "obj_mesa_cabeceira_esquerda" }
  },
  "obj_mesa_cabeceira_direita": {
    arquivo: "assets/img/objetos/obj_mesa_cabeceira_direita.png",
    alt: "Mesa de cabeceira à direita do leito.",
    tela: "Leito, Bloco 1",
    placeholder: { forma: "retangulo", rotulo: "obj_mesa_cabeceira_direita" }
  },
  "obj_bandeja_copo": {
    arquivo: "assets/img/objetos/obj_bandeja_copo.png",
    alt: "Bandeja com a refeição quase intacta e um copo de água cheio.",
    tela: "Leito, Bloco 1",
    placeholder: { forma: "retangulo", rotulo: "obj_bandeja_copo" }
  },
  "obj_sacro_mancha": {
    arquivo: "assets/img/objetos/obj_sacro_mancha.png",
    alt: "Mancha avermelhada na região sacral.",
    tela: "Bloco 1 · Dígito-pressão",
    placeholder: { forma: "pele", rotulo: "obj_sacro_mancha · Mancha avermelhada" }
  },
  "obj_sacro_mancha_branqueia": {
    arquivo: "assets/img/objetos/obj_sacro_mancha_branqueia.png",
    alt: "A mancha fica pálida ao soltar: hiperemia reativa.",
    tela: "Bloco 1 · Dígito-pressão (resultado A)",
    placeholder: { forma: "circulo", rotulo: "obj_sacro_mancha_branqueia · Pele branqueia (hiperemia reativa)" }
  },
  "obj_sacro_mancha_lp1": {
    arquivo: "assets/img/objetos/obj_sacro_mancha_lp1.png",
    alt: "A mancha continua vermelha ao soltar: lesão por pressão estágio 1.",
    tela: "Bloco 1 · Dígito-pressão (resultado B)",
    placeholder: { forma: "circulo", rotulo: "obj_sacro_mancha_lp1 · Pele NÃO branqueia (LP estágio 1)" }
  },
  "obj_mao_luva": {
    arquivo: "assets/img/objetos/obj_mao_luva.png",
    alt: "Mão com luva e dedo indicador estendido.",
    tela: "Bloco 1 · Dígito-pressão (segue o cursor; a ponta do dedo fica no topo, ao centro)",
    placeholder: { forma: "pessoa", rotulo: "obj_mao_luva · Dedo indicador apontando" }
  },

  /* ---------- Ícones do painel do caso (seleção de caso) ---------- */
  "ico_caso_idade": {
    arquivo: "assets/img/ui/ico_caso_idade.png", alt: "", tela: "Seleção de caso",
    placeholder: { forma: "icone", rotulo: "ico" }
  },
  "ico_caso_cirurgia": {
    arquivo: "assets/img/ui/ico_caso_cirurgia.png", alt: "", tela: "Seleção de caso",
    placeholder: { forma: "icone", rotulo: "ico" }
  },
  "ico_caso_alimentacao": {
    arquivo: "assets/img/ui/ico_caso_alimentacao.png", alt: "", tela: "Seleção de caso",
    placeholder: { forma: "icone", rotulo: "ico" }
  },
  "ico_caso_hipoativo": {
    arquivo: "assets/img/ui/ico_caso_hipoativo.png", alt: "", tela: "Seleção de caso",
    placeholder: { forma: "icone", rotulo: "ico" }
  },

  /* ---------- Interface e ilustrações ---------- */
  /* TESTE 14/12 · pasta (decorativos, aplicados pelo CSS) */
  "ui_pasta_fundo": { arquivo: "assets/img/ui/ui_pasta_fundo.webp", alt: "", tela: "Braden, Inventário (fundo da pasta, via CSS)", placeholder: { forma: "retangulo", rotulo: "ui_pasta_fundo" } },
  "ui_pasta_fundo_escura": { arquivo: "assets/img/ui/ui_pasta_fundo_escura.webp", alt: "", tela: "Inventário (pasta de trás na troca de aba)", placeholder: { forma: "retangulo", rotulo: "ui_pasta_fundo_escura" } },
  "ui_pasta_folhas": { arquivo: "assets/img/ui/ui_pasta_folhas.webp", alt: "", tela: "Braden, Inventário", placeholder: { forma: "retangulo", rotulo: "ui_pasta_folhas" } },
  "ui_pasta_aba": { arquivo: "assets/img/ui/ui_pasta_aba.webp", alt: "", tela: "Braden, Inventário, Gabarito (orelha)", placeholder: { forma: "retangulo", rotulo: "ui_pasta_aba" } },
  "ui_pasta_clipe_frente": { arquivo: "assets/img/ui/ui_pasta_clipe_frente.webp", alt: "", tela: "Braden, Inventário", placeholder: { forma: "retangulo", rotulo: "ui_pasta_clipe_frente" } },
  "ui_pasta_clipe_tras": { arquivo: "assets/img/ui/ui_pasta_clipe_tras.webp", alt: "", tela: "reserva", placeholder: { forma: "retangulo", rotulo: "ui_pasta_clipe_tras" } },
  "ui_pasta_completa": { arquivo: "assets/img/ui/ui_pasta_completa.webp", alt: "", tela: "Gabarito, Relatório final", placeholder: { forma: "retangulo", rotulo: "ui_pasta_completa" } },
  "ui_logo": {
    arquivo: "assets/img/ui/ui_logo.webp",
    alt: "Pele em Ação — Simulador de prevenção de lesão por pressão",
    tela: "Abertura",
    placeholder: { forma: "texto", rotulo: "Pele em Ação" }
  },
  /* Banners do HUD (14/12). Decorativos: o texto do título e do status é HTML por cima (alt vazio). */
  "ui_banner_titulo": {
    arquivo: "assets/img/ui/ui_banner_titulo.webp",
    alt: "",
    tela: "Todas as cenas com título (HUD)",
    placeholder: { forma: "retangulo", rotulo: "ui_banner_titulo · Painel do título da cena" }
  },
  "ui_banner_status": {
    arquivo: "assets/img/ui/ui_banner_status.webp",
    alt: "",
    tela: "Status abaixo do título (instrução, etapas)",
    placeholder: { forma: "retangulo", rotulo: "ui_banner_status · Painel de status" }
  },
  "ilu_pele_negra_comparativo": {
    arquivo: "assets/img/ilustracoes/ilu_pele_negra_comparativo.png",
    alt: "Comparação da lesão por pressão estágio 1 na pele clara e na pele escura.",
    tela: "Bloco 1 · Pele negra",
    placeholder: { forma: "retangulo", rotulo: "ilu_pele_negra_comparativo · LP estágio 1: pele clara × pele escura" }
  },

  /* ---------- Bloco 2 · Reposicionamento (A14, A16, JOA-06, INV-04). IDs no padrão familia_objeto_variacao ---------- */
  "joa_lateral-esq_15": {
    arquivo: "assets/img/personagens/joa_lateral-esq_15.png",
    alt: "Sr. João em decúbito lateral esquerdo, inclinado só 15º (posição incorreta).",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq_15 · Sr. João lateral esq. 15º (A14)" }
  },
  "joa_lateral-esq_30": {
    arquivo: "assets/img/personagens/joa_lateral-esq_30.png",
    alt: "Sr. João em decúbito lateral esquerdo, inclinado a 30º, sem apoios.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq_30 · Sr. João lateral esq. 30º (A14)" }
  },
  "joa_lateral-esq_90": {
    arquivo: "assets/img/personagens/joa_lateral-esq_90.png",
    alt: "Sr. João em decúbito lateral esquerdo, de lado a 90º, sobre o quadril (posição incorreta).",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq_90 · Sr. João lateral esq. 90º (A14)" }
  },
  "joa_apoios_costas": {
    arquivo: "assets/img/personagens/joa_apoios_costas.png",
    alt: "Sr. João a 30º em decúbito lateral esquerdo, com travesseiro nas costas.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_apoios_costas · Sr. João 30º + costas (JOA-06)" }
  },
  "joa_apoios_joelhos": {
    arquivo: "assets/img/personagens/joa_apoios_joelhos.png",
    alt: "Sr. João a 30º em decúbito lateral esquerdo, com travesseiro entre os joelhos.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_apoios_joelhos · Sr. João 30º + joelhos (JOA-06)" }
  },
  "joa_apoios_panturrilha": {
    arquivo: "assets/img/personagens/joa_apoios_panturrilha.png",
    alt: "Sr. João a 30º em decúbito lateral esquerdo, com apoio sob a panturrilha, calcanhares livres.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_apoios_panturrilha · Sr. João 30º + panturrilha (JOA-06)" }
  },
  "joa_apoios_costas-joelhos": {
    arquivo: "assets/img/personagens/joa_apoios_costas-joelhos.png",
    alt: "Sr. João a 30º em decúbito lateral esquerdo, com travesseiro nas costas e travesseiro entre os joelhos.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_apoios_costas-joelhos · Sr. João 30º + costas + joelhos (JOA-06)" }
  },
  "joa_apoios_costas-panturrilha": {
    arquivo: "assets/img/personagens/joa_apoios_costas-panturrilha.png",
    alt: "Sr. João a 30º em decúbito lateral esquerdo, com travesseiro nas costas e apoio sob a panturrilha, calcanhares livres.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_apoios_costas-panturrilha · Sr. João 30º + costas + panturrilha (JOA-06)" }
  },
  "joa_apoios_joelhos-panturrilha": {
    arquivo: "assets/img/personagens/joa_apoios_joelhos-panturrilha.png",
    alt: "Sr. João a 30º em decúbito lateral esquerdo, com travesseiro entre os joelhos e apoio sob a panturrilha, calcanhares livres.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_apoios_joelhos-panturrilha · Sr. João 30º + joelhos + panturrilha (JOA-06)" }
  },
  "joa_apoios_costas-joelhos-panturrilha": {
    arquivo: "assets/img/personagens/joa_apoios_costas-joelhos-panturrilha.png",
    alt: "Sr. João a 30º em decúbito lateral esquerdo, com travesseiro nas costas e travesseiro entre os joelhos e apoio sob a panturrilha, calcanhares livres.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "joa_apoios_costas-joelhos-panturrilha · Sr. João 30º + costas + joelhos + panturrilha (JOA-06)" }
  },
  "joa_lateral-dir_30": {
    arquivo: "assets/img/personagens/joa_lateral-dir_30.png",
    alt: "Sr. João virado para a direita, sobre o lado da fratura, com expressão de dor.",
    tela: "Bloco 2 (erro do lado da fratura)",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-dir_30 · Sr. João virado para a direita (A14)" }
  },
  "per_auxiliar": {
    arquivo: "assets/img/personagens/per_auxiliar.png",
    alt: "Silhueta de um colega da equipe de enfermagem, ao lado do leito.",
    tela: "Bloco 2",
    placeholder: { forma: "pessoa", rotulo: "per_auxiliar · Enfermeiro auxiliar (A16)" }
  },
  "inv_travesseiro": {
    arquivo: "assets/img/objetos/inv_travesseiro.png",
    alt: "Travesseiro.",
    tela: "Bloco 2 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_travesseiro · Travesseiro (INV-04)" }
  },
  "inv_coxim-espuma": {
    arquivo: "assets/img/objetos/inv_coxim-espuma.png",
    alt: "Coxim de espuma.",
    tela: "Bloco 2 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_coxim-espuma · Coxim de espuma (INV-04)" }
  },
  "inv_colchao-pneumatico": {
    arquivo: "assets/img/objetos/inv_colchao-pneumatico.png",
    alt: "Colchão pneumático.",
    tela: "Bloco 2 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_colchao-pneumatico · Colchão pneumático (INV-04)" }
  },
  "inv_coxins-gel": {
    arquivo: "assets/img/objetos/inv_coxins-gel.png",
    alt: "Coxins de gel.",
    tela: "Bloco 2 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_coxins-gel · Coxins de gel (INV-04)" }
  },

  /* ---------- Bloco 3 · Limpar e proteger a pele (A17–A20, HUD-13, INV-04) ---------- */
  "bg_higiene_close": {
    arquivo: "assets/img/cenarios/bg_higiene_close.png",
    alt: "Fundo neutro do close da higiene (lençol do leito).",
    tela: "Bloco 3 (higiene)",
    placeholder: { forma: "fundo", rotulo: "bg_higiene_close · Fundo do close da higiene" }
  },
  "joa_lateral-esq-30_fralda-suja": {
    arquivo: "assets/img/personagens/joa_lateral-esq-30_fralda-suja.png",
    alt: "Sr. João deitado de lado, inclinado para a esquerda a 30 graus, com a fralda suja e saturada.",
    tela: "Bloco 3",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq-30_fralda-suja · Sr. João 30º, fralda suja (A17)" }
  },
  "joa_lateral-esq-30_sem-fralda": {
    arquivo: "assets/img/personagens/joa_lateral-esq-30_sem-fralda.png",
    alt: "Sr. João deitado de lado a 30 graus, sem fralda, com a pele avermelhada e úmida.",
    tela: "Bloco 3",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq-30_sem-fralda · Sr. João 30º, sem fralda, pele vermelha e úmida (A17)" }
  },
  "joa_lateral-esq-30_sem-fralda-suja": {
    arquivo: "assets/img/personagens/joa_lateral-esq-30_sem-fralda-suja.png",
    alt: "Sr. João deitado de lado a 30 graus, sem fralda, com a pele suja e avermelhada na região sacral e nas nádegas.",
    tela: "Bloco 3",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq-30_sem-fralda-suja · Sr. João 30º, sem fralda, sujo (enquanto arrasta a fralda)" }
  },
  "joa_lateral-esq-30_sem-fralda-limpa": {
    arquivo: "assets/img/personagens/joa_lateral-esq-30_sem-fralda-limpa.png",
    alt: "Sr. João deitado de lado a 30 graus, sem fralda, com a pele limpa e ainda avermelhada.",
    tela: "Bloco 3",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq-30_sem-fralda-limpa · Sr. João 30º, sem fralda, limpo (antes da fralda limpa)" }
  },
  "joa_lateral-esq-30_fralda-limpa": {
    arquivo: "assets/img/personagens/joa_lateral-esq-30_fralda-limpa.png",
    alt: "Sr. João deitado de lado a 30 graus, com a fralda limpa.",
    tela: "Bloco 3",
    placeholder: { forma: "pessoa", rotulo: "joa_lateral-esq-30_fralda-limpa · Sr. João 30º, fralda limpa (A17)" }
  },
  "joa_higiene-sacral_limpeza_1": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_limpeza_1.png",
    alt: "Close (ocupa a tela) da região sacral: pele suja e úmida (limpeza, estágio 1 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_limpeza_1 · região sacral limpeza 1/4 (A18)" }
  },
  "joa_higiene-sacral_limpeza_2": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_limpeza_2.png",
    alt: "Close (ocupa a tela) da região sacral: pele começando a ficar limpa (limpeza, estágio 2 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_limpeza_2 · região sacral limpeza 2/4 (A18)" }
  },
  "joa_higiene-sacral_limpeza_3": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_limpeza_3.png",
    alt: "Close (ocupa a tela) da região sacral: pele quase limpa (limpeza, estágio 3 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_limpeza_3 · região sacral limpeza 3/4 (A18)" }
  },
  "joa_higiene-sacral_limpeza_4": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_limpeza_4.png",
    alt: "Close (ocupa a tela) da região sacral: pele limpa (limpeza, estágio 4 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_limpeza_4 · região sacral limpeza 4/4 (A18)" }
  },
  "joa_higiene-sacral_secagem_1": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_secagem_1.png",
    alt: "Close (ocupa a tela) da região sacral: pele úmida (secagem, estágio 1 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_secagem_1 · região sacral secagem 1/3 (A19)" }
  },
  "joa_higiene-sacral_secagem_2": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_secagem_2.png",
    alt: "Close (ocupa a tela) da região sacral: pele secando (secagem, estágio 2 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_secagem_2 · região sacral secagem 2/3 (A19)" }
  },
  "joa_higiene-sacral_secagem_3": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_secagem_3.png",
    alt: "Close (ocupa a tela) da região sacral: pele seca (secagem, estágio 3 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_secagem_3 · região sacral secagem 3/3 (A19)" }
  },
  "joa_higiene-sacral_creme_1": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_creme_1.png",
    alt: "Close (ocupa a tela) da região sacral: pele sem creme (creme, estágio 1 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_creme_1 · região sacral creme 1/3 (A20)" }
  },
  "joa_higiene-sacral_creme_2": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_creme_2.png",
    alt: "Close (ocupa a tela) da região sacral: pele com parte do creme de barreira (creme, estágio 2 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_creme_2 · região sacral creme 2/3 (A20)" }
  },
  "joa_higiene-sacral_creme_3": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_creme_3.png",
    alt: "Close (ocupa a tela) da região sacral: pele coberta por uma camada esbranquiçada de creme de barreira (creme, estágio 3 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_creme_3 · região sacral creme 3/3 (A20)" }
  },
  "joa_higiene-sacral_escoriacao": {
    arquivo: "assets/img/ilustracoes/joa_higiene-sacral_escoriacao.png",
    alt: "Close (ocupa a tela) da região sacral com uma pequena escoriação causada por fricção.",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-sacral_escoriacao · região sacral com escoriação" }
  },
  "joa_higiene-virilha_limpeza_1": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_limpeza_1.png",
    alt: "Close (ocupa a tela) da virilha: pele suja e úmida (limpeza, estágio 1 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_limpeza_1 · virilha limpeza 1/4 (A18)" }
  },
  "joa_higiene-virilha_limpeza_2": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_limpeza_2.png",
    alt: "Close (ocupa a tela) da virilha: pele começando a ficar limpa (limpeza, estágio 2 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_limpeza_2 · virilha limpeza 2/4 (A18)" }
  },
  "joa_higiene-virilha_limpeza_3": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_limpeza_3.png",
    alt: "Close (ocupa a tela) da virilha: pele quase limpa (limpeza, estágio 3 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_limpeza_3 · virilha limpeza 3/4 (A18)" }
  },
  "joa_higiene-virilha_limpeza_4": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_limpeza_4.png",
    alt: "Close (ocupa a tela) da virilha: pele limpa (limpeza, estágio 4 de 4).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_limpeza_4 · virilha limpeza 4/4 (A18)" }
  },
  "joa_higiene-virilha_secagem_1": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_secagem_1.png",
    alt: "Close (ocupa a tela) da virilha: pele úmida (secagem, estágio 1 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_secagem_1 · virilha secagem 1/3 (A19)" }
  },
  "joa_higiene-virilha_secagem_2": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_secagem_2.png",
    alt: "Close (ocupa a tela) da virilha: pele secando (secagem, estágio 2 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_secagem_2 · virilha secagem 2/3 (A19)" }
  },
  "joa_higiene-virilha_secagem_3": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_secagem_3.png",
    alt: "Close (ocupa a tela) da virilha: pele seca (secagem, estágio 3 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_secagem_3 · virilha secagem 3/3 (A19)" }
  },
  "joa_higiene-virilha_creme_1": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_creme_1.png",
    alt: "Close (ocupa a tela) da virilha: pele sem creme (creme, estágio 1 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_creme_1 · virilha creme 1/3 (A20)" }
  },
  "joa_higiene-virilha_creme_2": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_creme_2.png",
    alt: "Close (ocupa a tela) da virilha: pele com parte do creme de barreira (creme, estágio 2 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_creme_2 · virilha creme 2/3 (A20)" }
  },
  "joa_higiene-virilha_creme_3": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_creme_3.png",
    alt: "Close (ocupa a tela) da virilha: pele coberta por uma camada esbranquiçada de creme de barreira (creme, estágio 3 de 3).",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_creme_3 · virilha creme 3/3 (A20)" }
  },
  "joa_higiene-virilha_escoriacao": {
    arquivo: "assets/img/ilustracoes/joa_higiene-virilha_escoriacao.png",
    alt: "Close (ocupa a tela) da virilha com uma pequena escoriação causada por fricção.",
    tela: "Bloco 3",
    placeholder: { forma: "pele", rotulo: "joa_higiene-virilha_escoriacao · virilha com escoriação" }
  },
  "cen_lixo-infectante": {
    arquivo: "assets/img/objetos/cen_lixo-infectante.png",
    alt: "Lixo infectante, lixeira branca com o símbolo de risco biológico.",
    tela: "Bloco 3",
    placeholder: { forma: "retangulo", rotulo: "cen_lixo-infectante · Lixo Infectante (HUD-13)" }
  },
  "inv_kit-ph-neutro": {
    arquivo: "assets/img/objetos/inv_kit-ph-neutro.png",
    alt: "Kit de higiene com sabão de pH neutro.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_kit-ph-neutro · Kit de higiene com sabão de pH neutro (INV-04)" }
  },
  "inv_alcool-70": {
    arquivo: "assets/img/objetos/inv_alcool-70.png",
    alt: "Frasco de álcool 70%.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_alcool-70 · Frasco de álcool 70% (INV-04)" }
  },
  "inv_lenco-umedecido": {
    arquivo: "assets/img/objetos/inv_lenco-umedecido.png",
    alt: "Pacote de lenço umedecido com fragrância.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_lenco-umedecido · Pacote de lenço umedecido com fragrância (INV-04)" }
  },
  "inv_clorexidina": {
    arquivo: "assets/img/objetos/inv_clorexidina.png",
    alt: "Frasco de clorexidina degermante.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_clorexidina · Frasco de clorexidina degermante (INV-04)" }
  },
  "inv_toalha": {
    arquivo: "assets/img/objetos/inv_toalha.png",
    alt: "Toalha macia dobrada.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_toalha · Toalha macia dobrada (INV-04)" }
  },
  "inv_fralda-limpa": {
    arquivo: "assets/img/objetos/inv_fralda-limpa.png",
    alt: "Fralda limpa dobrada.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_fralda-limpa · Fralda limpa dobrada (INV-04)" }
  },
  "inv_creme-barreira": {
    arquivo: "assets/img/objetos/inv_creme-barreira.png",
    alt: "Bisnaga de creme de barreira.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_creme-barreira · Bisnaga de creme de barreira (INV-04)" }
  },
  "inv_pelicula-spray": {
    arquivo: "assets/img/objetos/inv_pelicula-spray.png",
    alt: "Frasco de película protetora em spray.",
    tela: "Bloco 3 (inventário)",
    placeholder: { forma: "retangulo", rotulo: "inv_pelicula-spray · Frasco de película protetora em spray (INV-04)" }
  },
  "inv_fralda-suja": {
    arquivo: "assets/img/objetos/inv_fralda-suja.png",
    alt: "Fralda suja sendo levada ao lixo.",
    tela: "Bloco 3",
    placeholder: { forma: "retangulo", rotulo: "inv_fralda-suja · Fralda suja (arrastando)" }
  },

  /* ---------- Bloco 4 · alimentação e hidratação ---------- */
  "obj_prato_vista-cima": {
    arquivo: "assets/img/objetos/obj_prato_vista-cima.png",
    alt: "Prato visto de cima, dividido em três partes: carne quase intacta em cima, purê quase todo comido embaixo à esquerda e gelatina intacta embaixo à direita.",
    tela: "Bloco 4 · Avaliação da ingesta",
    placeholder: { forma: "retangulo", rotulo: "obj_prato_vista-cima · prato com 3 áreas (carne em cima; purê e gelatina embaixo)" }
  },
  "joa_cabeceira_0": {
    arquivo: "assets/img/personagens/joa_cabeceira_0.webp",
    alt: "Sr. João deitado, visto de lado, com a cabeceira do leito a 0 graus.",
    tela: "Bloco 4 · Hidratação",
    placeholder: { forma: "pessoa", rotulo: "joa_cabeceira_0 · Sr. João, cabeceira a 0º (vista lateral)" }
  },
  "joa_cabeceira_15": {
    arquivo: "assets/img/personagens/joa_cabeceira_15.webp",
    alt: "Sr. João deitado, visto de lado, com a cabeceira do leito a 15 graus.",
    tela: "Bloco 4 · Hidratação",
    placeholder: { forma: "pessoa", rotulo: "joa_cabeceira_15 · Sr. João, cabeceira a 15º (vista lateral)" }
  },
  "joa_cabeceira_30": {
    arquivo: "assets/img/personagens/joa_cabeceira_30.webp",
    alt: "Sr. João deitado, visto de lado, com a cabeceira do leito a 30 graus.",
    tela: "Bloco 4 · Hidratação",
    placeholder: { forma: "pessoa", rotulo: "joa_cabeceira_30 · Sr. João, cabeceira a 30º (vista lateral)" }
  },
  "joa_cabeceira_45": {
    arquivo: "assets/img/personagens/joa_cabeceira_45.webp",
    alt: "Sr. João deitado, visto de lado, com a cabeceira do leito a 45 graus.",
    tela: "Bloco 4 · Hidratação",
    placeholder: { forma: "pessoa", rotulo: "joa_cabeceira_45 · Sr. João, cabeceira a 45º (vista lateral)" }
  },
  "joa_cabeceira_60": {
    arquivo: "assets/img/personagens/joa_cabeceira_60.webp",
    alt: "Sr. João deitado, visto de lado, com a cabeceira do leito a 60 graus.",
    tela: "Bloco 4 · Hidratação",
    placeholder: { forma: "pessoa", rotulo: "joa_cabeceira_60 · Sr. João, cabeceira a 60º (vista lateral)" }
  }
};

/* ---------- Tela Final (relatório) ----------
   IDs propostos em 13/12 a partir de revisao-pontuacao.md §6 (fin_selo_<nome>_*). Estados: conquistado | bloqueado.
   Bônus: fin_bonus_<item>_desbloqueado | bloqueado (ID proposto, conferir com os assets entregues no Drive).
   Gerados num laço para não repetir 14 blocos iguais; cada um continua com id, arquivo, alt e placeholder. */
(function () {
  const selos = {
    "olhar-de-aguia": "Olhar de Águia", "mao-precisa": "Mão Precisa", "mestre-do-posicionamento": "Mestre do Posicionamento",
    "especialista-em-protecao": "Especialista em Proteção", "humaniza": "Humaniza"
  };
  Object.entries(selos).forEach(([slug, nome]) => ["conquistado", "bloqueado"].forEach(estado => {
    const id = `fin_selo_${slug}_${estado}`;
    PA.assets[id] = {
      arquivo: `assets/img/ui/${id}.png`,
      alt: `Selo ${nome}, ${estado}.`,
      tela: "Tela Final · Selos",
      placeholder: { forma: "icone", rotulo: id }
    };
  }));
  const bonus = { "colchao-pneumatico": "Colchão Pneumático de Alta Tecnologia", "pelicula-spray": "Película Protetora em Spray" };
  Object.entries(bonus).forEach(([slug, nome]) => ["desbloqueado", "bloqueado"].forEach(estado => {
    const id = `fin_bonus_${slug}_${estado}`;
    PA.assets[id] = {
      arquivo: `assets/img/objetos/${id}.png`,
      alt: `${nome}, ${estado}.`,
      tela: "Tela Final · Tecnologias bônus",
      placeholder: { forma: "icone", rotulo: id }
    };
  }));
})();

/* ---------- Assets entregues (pasta Assets do projeto, 13/12/2026) ----------
   O código continua chamando o ID antigo (chave à esquerda); o arquivo agora é o entregue (nome definitivo).
   Quando um asset entregue serve para mais de um estado (ex.: estágios da higiene), todos apontam para o mesmo arquivo. */
(function () {
  /* Higiene em transição (14/12): cada etapa sobrepõe a arte "depois" à "antes", com opacidade = progresso.
     suja → limpeza (limpar) · limpeza → secagem (secar) · secagem → creme (creme).
     Virilha: ainda sem arte "suja"; usa a pele vermelha e seca (secagem) como ponto de partida. */
  const ALT_HIG = { suja: "pele vermelha e suja", limpeza: "pele úmida, sendo limpa", secagem: "pele seca e avermelhada", creme: "pele com creme de barreira" };
  const ARTE_HIG = {
    sacral: { suja: "joa_leito_esq_assadura-suja", limpeza: "joa_higiene_limpeza-sacral", secagem: "joa_higiene_secagem-sacral", creme: "joa_higiene_creme-sacral" },
    virilha: { suja: "joa_higiene_secagem-virilha", limpeza: "joa_higiene_limpeza-virilha", secagem: "joa_higiene_secagem-virilha", creme: "joa_higiene_creme-virilha" }
  };
  Object.entries(ARTE_HIG).forEach(([r, artes]) => Object.entries(artes).forEach(([k, arq]) => {
    PA.assets[`joa_higiene-${r}_${k}`] = {
      arquivo: `assets/img/personagens/${arq}.webp`, tela: "Bloco 3",
      alt: `Close da região ${r === "sacral" ? "sacral" : "da virilha"} do Sr. João: ${ALT_HIG[k]}.`,
      placeholder: { forma: "pele", rotulo: `joa_higiene-${r}_${k}` }
    };
  }));
  const P = (id, arq) => { if (PA.assets[id]) PA.assets[id].arquivo = arq; else console.warn("Mapeamento sem ID:", id); };
  const mapa = {
    "bg_quarto": "cenarios/bg_quarto_sem-cama", "bg_quarto_cima": "cenarios/bg_quarto_com-cama",
    "bg_corredor": "cenarios/bg_corredor_parede",
    "per_camila_retrato": "personagens/cam_busto_sorrindo", "per_joao_retrato": "personagens/joa_busto_default",
    "per_joao_dorsal": "personagens/joa_leito_dorsal_fralda-suja",
    "per_joao_leito": "personagens/per_sr-joao", "per_paciente2_leito": "personagens/per_paciente-a",
    "obj_porta_quarto_fechada": "objetos/cen_porta", "obj_regua_gases": "objetos/cen_regua_default",
    "obj_lixeira": "objetos/cen_lixo-infectante",
    "obj_mesa_cabeceira_esquerda": "objetos/cen_comoda_cima", "obj_mesa_cabeceira_direita": "objetos/cen_comoda_cima",
    "obj_bandeja_copo": "objetos/cen_bandeja_default_cima",
    "obj_sacro_mancha_branqueia": "personagens/joa_sacral_branqueada", "obj_mao_luva": "objetos/mao_indicador",
    "joa_lateral-esq_15": "personagens/joa_leito_esq-15", "joa_lateral-esq_30": "personagens/joa_leito_esq-30",
    "joa_lateral-esq_90": "personagens/joa_leito_esq-90", "joa_lateral-dir_30": "personagens/joa_leito_dir-30",
    "joa_apoios_panturrilha": "personagens/joa_leito_esq-30_apoio-calcanhar",
    "per_auxiliar": "personagens/per_enfermeiro_silhueta",
    "inv_travesseiro": "objetos/inv_item_travesseiro", "inv_coxim-espuma": "objetos/inv_item_coxim-espuma",
    "inv_colchao-pneumatico": "objetos/inv_item_colchao-pneumatico", "inv_coxins-gel": "objetos/inv_item_coxim-gel",
    "inv_kit-ph-neutro": "objetos/inv_item_kit-ph-neutro", "inv_alcool-70": "objetos/inv_item_alcool-70",
    "inv_lenco-umedecido": "objetos/inv_item_lenco-umedecido", "inv_clorexidina": "objetos/inv_item_clorexidina",
    "inv_toalha": "objetos/inv_item_toalha", "inv_fralda-limpa": "objetos/inv_item_fralda",
    "inv_creme-barreira": "objetos/inv_item_creme-barreira", "inv_pelicula-spray": "objetos/inv_item_pelicula-spray",
    "joa_lateral-esq-30_fralda-suja": "personagens/joa_leito_esq_fralda-suja",
    "joa_lateral-esq-30_sem-fralda": "personagens/joa_leito_esq_sem-fralda",
    "joa_lateral-esq-30_sem-fralda-suja": "personagens/joa_leito_esq_assadura-suja",   /* 14/12: durante o arraste da fralda */
    "inv_fralda-suja": "objetos/inv_item_fralda",
    "joa_lateral-esq-30_sem-fralda-limpa": "personagens/joa_higiene_creme-sacral",   /* 14/12 (2): pronto para a fralda, já com creme barreira */   /* 14/12: depois da higiene */   /* 14/12: ícone da fralda no cursor ao arrastar (único ícone de fralda entregue) */
    "joa_lateral-esq-30_fralda-limpa": "personagens/joa_leito_esq_fralda-limpa",
    "cen_lixo-infectante": "objetos/cen_lixo-infectante",
    "fin_bonus_colchao-pneumatico_desbloqueado": "objetos/inv_item_colchao-pneumatico",
    "fin_bonus_colchao-pneumatico_bloqueado": "objetos/inv_item_colchao-pneumatico",
    "fin_bonus_pelicula-spray_desbloqueado": "objetos/inv_item_pelicula-spray",
    "fin_bonus_pelicula-spray_bloqueado": "objetos/inv_item_pelicula-spray"
  };
  /* Higiene (14/12, artes em upscale): a pele evolui com o progresso de cada etapa.
     Sacral: começa vermelha e suja (assadura-suja) → limpando (espuma/água) → secando → com creme.
     Virilha: ainda sem arte "suja"; começa direto na limpeza. Cada etapa abre na arte final da etapa anterior. */
  ["sacral", "virilha"].forEach(r => {
    const inicio = r === "sacral" ? "personagens/joa_leito_esq_assadura-suja" : `personagens/joa_higiene_limpeza-${r}`;
    [1, 2, 3, 4].forEach(n => mapa[`joa_higiene-${r}_limpeza_${n}`] = n === 1 ? inicio : `personagens/joa_higiene_limpeza-${r}`);
    [1, 2, 3].forEach(n => {
      mapa[`joa_higiene-${r}_secagem_${n}`] = n === 1 ? `personagens/joa_higiene_limpeza-${r}` : `personagens/joa_higiene_secagem-${r}`;
      mapa[`joa_higiene-${r}_creme_${n}`] = n === 1 ? `personagens/joa_higiene_secagem-${r}` : `personagens/joa_higiene_creme-${r}`;
    });
  });
  ["olhar-de-aguia", "mao-precisa", "mestre-do-posicionamento", "especialista-em-protecao", "humaniza"].forEach(s =>
    ["conquistado", "bloqueado"].forEach(e => mapa[`fin_selo_${s}_${e}`] = `ui/fin_selo_${s}`));
  mapa["bg_higiene_close"] = "objetos/cen_cama-hospitalar_parcial";   /* lençol do close da higiene */
  mapa["bg_sacro_close"] = "personagens/joa_leito_costas_fralda-limpa_hd";   /* fundo do dígito-pressão: JOA_leito_costas_fralda-limpa (Topaz Gigapixel 2×), 14/12 */
  Object.entries(mapa).forEach(([id, arq]) => P(id, `assets/img/${arq}.webp`));
})();

/* ---------- Ícones de interface (SVG entregues em 14/12, pasta Assets/Prot Alta/Assets/Icons) ----------
   Substituem os emojis do dock e o cadeado. São decorativos: o botão já tem rótulo em texto (alt vazio).
   Uso: PA.icone("inventario") → <img> pronto para innerHTML. */
PA.iconesUI = {
  "inventario":     { arquivo: "assets/img/ui/ui_icone_inventario.svg",     tela: "Bloco 2, Bloco 3 · dock" },
  "ajuda-ramal":    { arquivo: "assets/img/ui/ui_icone_ajuda-ramal.svg",    tela: "Bloco 2 (Pedir ajuda), Bloco 4 (Ramal) · dock" },
  "digito-pressao": { arquivo: "assets/img/ui/ui_icone_digito-pressao.svg", tela: "Bloco 1 · dock (ferramenta dígito-pressão)" },
  "escuta-ativa":   { arquivo: "assets/img/ui/ui_icone_escuta-ativa.svg",   tela: "Bloco 4 · dock" },
  "bloqueado":      { arquivo: "assets/img/ui/ui_icone_bloqueado.svg",      tela: "Seleção de caso (aviso), Inventário (item bloqueado)" }
};
PA.icone = function (nome) {
  const i = PA.iconesUI[nome];
  return i ? `<img class="ic-img" src="${i.arquivo}" alt="" draggable="false">` : "";
};
