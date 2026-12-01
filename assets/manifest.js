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
    alt: "Close da região sacral do Sr. João.",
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
  "ui_logo": {
    arquivo: "assets/img/ui/ui_logo.png",
    alt: "Pele em Ação",
    tela: "Abertura",
    placeholder: { forma: "texto", rotulo: "Pele em Ação" }
  },
  "ilu_pele_negra_comparativo": {
    arquivo: "assets/img/ilustracoes/ilu_pele_negra_comparativo.png",
    alt: "Comparação da lesão por pressão estágio 1 na pele clara e na pele escura.",
    tela: "Bloco 1 · Pele negra",
    placeholder: { forma: "retangulo", rotulo: "ilu_pele_negra_comparativo · LP estágio 1: pele clara × pele escura" }
  }
};
