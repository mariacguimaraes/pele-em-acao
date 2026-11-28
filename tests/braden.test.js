/*
  tests/braden.test.js — teste rápido da correção da Escala de Braden.
  Como rodar (no Terminal, dentro da pasta do projeto):  node tests/braden.test.js
  Ele carrega os mesmos arquivos de dados e de regra do jogo (sem abrir o navegador).
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
for (const f of ["js/data/roteiro-abertura-menu.js", "js/data/roteiro-bloco1.js", "js/model/estado.js", "js/model/regras-bloco1.js"])
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f });

const M = PA.modelo, RB = PA.regrasBloco1, itens = PA.roteiro.bloco1.braden;
let falhas = 0;
const confere = (nome, ok, detalhe = "") => { console.log((ok ? "  ok   " : "  FALHA ") + nome + (ok ? "" : "  → " + detalhe)); if (!ok) falhas++; };
const gabarito = itens.map(i => String(i.gabarito));
const enviar = respostas => { M.estado.bloco1.braden = respostas.map(String); return RB.enviarBraden(); };

console.log("Escala de Braden");

/* 1. Gabarito inteiro certo = 6 acertos, 0 erros, pontuação máxima */
M.reiniciar();
let r = enviar(gabarito);
confere("gabarito certo → 6 acertos", r.acertos === 6, JSON.stringify(r));
confere("gabarito certo → 0 erros", r.erros === 0, JSON.stringify(r));
confere("gabarito certo → 0 pontos perdidos", r.pontosPerdidos === 0);
confere("gabarito certo → Bloco 1 com 100 pontos (máximo)", M.estado.pontos.b1 === M.CONFIG.pontosPorBloco, M.estado.pontos.b1);
confere("gabarito certo → soma 11 igual ao gabarito", r.soma === r.somaGabarito && r.soma === 11, r.soma);
confere("cada indicador marcado como acerto", r.porIndicador.every(x => x.acertou));

/* 2. Tipo de dado: número ou texto dá o mesmo resultado */
confere("aceita resposta como número ou texto", RB.corrigirBraden(itens.map(i => i.gabarito)).acertos === 6);

/* 3. Reenvio: a correção acompanha as respostas atuais (era o bug) */
M.reiniciar();
enviar([1, 1, 1, 3, 1, 2]);
r = enviar(gabarito);
confere("reenviar certo depois de errar → 6 acertos", r.acertos === 6, JSON.stringify(r));
confere("penalidade só no 1º envio (não soma de novo)", M.estado.pontos.b1 === Math.max(0, 100 - 5 * M.CONFIG.penalidadeBraden), M.estado.pontos.b1);

/* 4. Índice × pontuação: a opção N da lista precisa começar com "N -" */
confere("rótulo de cada opção bate com a pontuação", itens.every(it => it.opcoes.every((o, j) => parseInt(o, 10) === j + 1)));

/* 5. Resposta vazia conta como erro, sem quebrar */
confere("item vazio conta como erro", RB.corrigirBraden(["", ...gabarito.slice(1)]).erros === 1);

console.log(falhas ? `\n${falhas} falha(s).` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
