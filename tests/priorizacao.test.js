/*
  tests/priorizacao.test.js — a resposta da Priorização é a mesma nas 3 variantes da tela.
  Como rodar:  node tests/priorizacao.test.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
for (const f of ["js/model/estado.js"]) vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f });
const M = PA.modelo;
let falhas = 0;
const confere = (nome, ok, detalhe = "") => { console.log((ok ? "  ok   " : "  FALHA ") + nome + (ok ? "" : "  → " + detalhe)); if (!ok) falhas++; };
const EXIBICAO = ["b3", "b2", "b4", "b1"];

console.log("Priorização");
M.reiniciar();
let o = M.definirPrioridades({ b1: 1, b2: 2, b3: 3, b4: 3 }, EXIBICAO);            /* A: selos (Baixa repetida) */
confere("A · selos: Bloco 1 em Alta vem primeiro", o[0] === "b1", o);
confere("A · empate desempata pela ordem da tela", o.join() === "b1,b2,b3,b4", o);
confere("A · bônus de 50 por começar pelo Bloco 1", M.estado.pontos.prioridade === 50);

M.reiniciar();
o = M.definirPrioridades({ b3: 1, b2: 2, b4: 3, b1: 4 }, EXIBICAO);                /* B: ranking */
confere("B · ranking: ordem igual às posições", o.join() === "b3,b2,b4,b1", o);
confere("B · sem bônus quando o Bloco 1 não é o primeiro", M.estado.pontos.prioridade === 0);

M.reiniciar();
o = M.definirPrioridades({ b1: 1, b4: 2, b2: 3, b3: 4 }, EXIBICAO);                /* C: fichas (b3 sem ficha = 4) */
confere("C · fichas: ação sem ficha vai para o fim", o.join() === "b1,b4,b2,b3", o);
confere("C · resposta guardada no mesmo formato", JSON.stringify(M.estado.prioridades) === JSON.stringify({ b1: 1, b4: 2, b2: 3, b3: 4 }));

console.log(falhas ? `\n${falhas} falha(s).` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
