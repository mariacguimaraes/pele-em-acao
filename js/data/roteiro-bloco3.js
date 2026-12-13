/*
  js/data/roteiro-bloco3.js — os TEXTOS do Bloco 3 ("Limpar e proteger a pele").
  Falas, rótulos dos botões e do inventário. Nada de regra ou layout aqui.
  Origem: inventário de textos do roteiro corrigido (TXT-089 a TXT-105) e legado/js/game.js.
  Textos novos da equipe (fora do roteiro, precisam de validação clínica) levam o comentário VALIDAR.
*/
window.PA = window.PA || {};
PA.roteiro = PA.roteiro || {};
(function () {
const C = PA.fala;
const J = (texto, tom) => ({ quem: "joao", texto, tom });
const N = texto => ({ quem: "narrador", texto });

PA.roteiro.bloco3 = {
  titulo: "Limpar e proteger a pele",

  /* Entrada depois do Bloco 2 (TXT-089) */
  intro: [
    C("Agora que o Sr. João está posicionado de lado, vamos resolver o <b>problema da umidade</b>. A fralda está saturada!"),
    C("Se a gente só fizer a limpeza, a urina pode agredir a pele. Vamos criar uma <b>barreira de proteção</b> para evitar o surgimento de complicações!")
  ],
  /* Entrada sem o Bloco 2 feito */
  /* VALIDAR: texto da equipe, fora do roteiro */
  introSemBloco2: [
    C("Vamos resolver o <b>problema da umidade</b> do Sr. João. A fralda está saturada!"),
    C("Se a gente só fizer a limpeza, a urina pode agredir a pele. Vamos criar uma <b>barreira de proteção</b> para evitar o surgimento de complicações!")
  ],

  /* 1. Fralda suja */
  /* VALIDAR: texto da equipe, fora do roteiro */
  infoFralda: "Arraste a fralda suja até o Lixo Infectante. Pelo teclado: Enter na fralda e depois Enter no lixo.",
  fraldaSuja: "Fralda suja",
  fraldaAria: escolhida => escolhida ? "Fralda suja (escolhida). Agora aperte Enter no Lixo Infectante." : "Fralda suja: arraste até o Lixo Infectante",
  lixo: "Lixo Infectante",
  lixoAria: "Lixo Infectante: descartar a fralda suja",
  /* VALIDAR: texto da equipe, fora do roteiro */
  lixoSemFralda: N("Escolha primeiro a fralda suja."),
  /* VALIDAR: texto da equipe, fora do roteiro */
  fraldaDescartada: [
    C("A pele aparece <b>avermelhada e úmida</b>. Vamos começar pela <b>região sacral</b>. Abra o inventário e escolha o material de higiene.")
  ],

  /* 2. Higiene por região */
  regioes: { sacral: "Região sacral", virilha: "Virilha" },
  etapas: { limpar: "Limpeza", secar: "Secagem", creme: "Aplicação de barreira" },
  estadoEtapa: { feita: "feita", atual: "em andamento", afazer: "a seguir" },
  barraEtapas: regiao => `Etapas da higiene · ${regiao}`,
  finalizarEtapa: "Finalizar etapa",
  finalizarHigienizacao: "Finalizar higienização",
  emUso: nome => `Em uso: ${nome}`,
  /* VALIDAR: texto da equipe, fora do roteiro */
  info: {
    limpar: "Abra o inventário e clique no material para equipar. O item fica no cursor: mova o mouse sobre a pele com o clique pressionado, em movimentos suaves. Pelo teclado: escolha o item e aperte Enter na região várias vezes.",
    secar: "Escolha a toalha macia no inventário e clique várias vezes sobre a região para secar por compressão. Não arraste a toalha. Pelo teclado: Enter na região.",
    creme: "Equipe o creme de barreira no inventário e mova o mouse sobre a pele com o clique pressionado, em movimentos suaves. Pelo teclado: escolha o creme e aperte Enter na região várias vezes.",
    fraldaLimpa: "Equipe a fralda limpa no inventário e clique sobre o Sr. João. Pelo teclado: escolha a fralda e aperte Enter sobre o Sr. João."
  },
  regiaoAria: (regiao, etapa, pct) => `${regiao}, etapa ${etapa}: ${pct}%`,
  anuncio: (etapa, regiao, pct) => `${{ limpar: "Limpeza", secar: "Secagem", creme: "Creme" }[etapa]} da ${regiao.toLowerCase()}: ${pct}%`,

  /* Limpeza · materiais errados (TXT-094 a TXT-096) */
  materialErrado: {
    alcool: [C("<b>Cuidado!</b> O uso de álcool 70% na pele de um idoso restrito ao leito é altamente prejudicial. Ele remove a camada lipídica de proteção natural, causa ressecamento extremo e descamação, tornando o tecido mais vulnerável ao rompimento por pressão. Utilize água e sabão de pH neutro para uma limpeza segura!", "erro")],
    lenco: [C("<b>Atenção!</b> Lenços umedecidos comerciais comuns frequentemente contêm álcool e fragrâncias que irritam a pele sensível. Além disso, a textura do lenço induz a aplicação de fricção, o que pode descamar a pele do Sr. João. Prefira compressas macias com sabão de pH neutro!", "erro")],
    clorexidina: [C("<b>Espere!</b> A clorexidina degermante é um antisséptico forte indicado para o preparo cirúrgico ou procedimentos invasivos, e não para a higiene diária. Ela altera drasticamente o pH da pele, destrói a microbiota protetora e causa irritação severa em tecidos já fragilizados pela umidade. Prefira compressas macias com sabão de pH neutro!", "erro")]
  },
  /* Movimento rápido demais (TXT-097), sem desconto */
  rapido: [C("<b>Cuidado!</b> A pele do Sr. João está muito fina. Se você esfregar com força, pode provocar uma lesão por fricção. Aplique <b>movimentos suaves!</b>", "erro")],
  /* VALIDAR: texto da equipe, fora do roteiro */
  outroItem: nome => [C(`Esse item não é o desta etapa. Agora precisamos de: <b>${nome}</b>.`)],
  /* VALIDAR: texto da equipe, fora do roteiro */
  selecioneItem: N("Escolha primeiro um item no inventário."),

  /* Secagem: dica ao começar (TXT-098) */
  dicaSecagem: [C("Lembre-se: a gente não esfrega a toalha, apenas a <b>pressiona devagar</b> contra a pele para secar.")],
  /* Fricção (adaptado do aviso TXT-104) */
  /* VALIDAR: texto da equipe, fora do roteiro */
  friccao: [C("A fricção excessiva removeu a camada protetora da pele e surgiu uma pequena <b>escoriação</b>. Na secagem, a toalha não é arrastada: a gente só <b>pressiona devagar</b>.", "erro")],

  /* Creme: Finalizar sem creme (TXT-103) */
  semCreme: [C("Você limpou a pele, mas sem o uso do creme barreira para a sua proteção, deixamos a pele vulnerável aos efeitos da umidade, como é o caso do alto risco de <b>dermatite associada à incontinência</b>.", "erro")],
  /* VALIDAR: texto da equipe, fora do roteiro */
  incompleto: { limpar: [C("Ainda falta terminar a <b>limpeza</b> desta região. Continue com movimentos suaves.")], secar: [C("Ainda há partes úmidas. Termine a <b>secagem</b> por compressão antes de seguir.")] },
  /* VALIDAR: texto da equipe, fora do roteiro */
  proxima: {
    secar: [C("Muito bem! A pele está limpa. Agora vamos <b>secá-la</b> com cuidado.", "ok")],
    creme: [C("Pele seca. Agora aplique o <b>creme de barreira</b> para proteger contra a umidade.", "ok")],
    virilha: [C("Região sacral concluída. Agora vamos cuidar da <b>virilha</b>, com as mesmas etapas.", "ok")],
    fraldaLimpa: [C("Higienização concluída. Para terminar, coloque a <b>fralda limpa</b>.", "ok")]
  },

  /* Inventário */
  inventario: "Inventário",
  abas: [{ id: "apoios", rotulo: "Superfícies e apoios" }, { id: "higiene", rotulo: "Higiene e barreira" }],
  itens: {
    kit: { rotulo: "Kit Higiene pH Neutro", asset: "inv_kit-ph-neutro" },
    alcool: { rotulo: "Álcool 70%", asset: "inv_alcool-70" },
    lenco: { rotulo: "Lenço Umedecido com Fragrância", asset: "inv_lenco-umedecido" },
    clorexidina: { rotulo: "Clorexidina Degermante", asset: "inv_clorexidina" },
    toalha: { rotulo: "Toalha Macia", asset: "inv_toalha" },
    fraldaLimpa: { rotulo: "Fralda Limpa", asset: "inv_fralda-limpa" },
    creme: { rotulo: "Creme de Barreira", asset: "inv_creme-barreira" },
    pelicula: { rotulo: "Película Protetora em Spray", asset: "inv_pelicula-spray" }   /* TXT-100 */
  },
  /* TXT-101 */
  peliculaAria: "Película Protetora em Spray: Bloqueado - Conquiste o desempenho máximo em Higiene e Proteção para desbloquear esta tecnologia nas próximas sessões.",
  /* VALIDAR: texto da equipe, fora do roteiro */
  travadoAria: nome => `${nome}: bloqueado até a etapa em que ele é usado.`,
  itemCerto: { limpar: "Kit Higiene pH Neutro", secar: "Toalha Macia", creme: "Creme de Barreira" },

  /* 4. Fralda limpa */
  /* VALIDAR: texto da equipe, fora do roteiro */
  joaoAria: "Sr. João: colocar a fralda limpa",

  /* 5. Fechamento */
  alivio: J("Que alívio...!! a pele estava queimando muito essa região.", "ok"),               /* TXT-102 */
  fim: C("<b>Missão cumprida aqui!</b> Pele limpa, seca e com a barreira aplicada.", "ok")     /* TXT-105 */
};
})();
