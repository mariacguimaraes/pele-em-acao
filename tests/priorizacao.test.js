/*
  tests/priorizacao.test.js — a ordem de prioridade é a ordem em que as ações são iniciadas.
  Como rodar:  node tests/priorizacao.test.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
for (const f of ["js/model/estado.js"]) vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f });
const M = PA.modelo;
let falhas = 0;
const confere = (nome, ok, detalhe = "") => { console.log((ok ? "  ok   " : "  FALHA ") + nome + (ok ? "" : "  → " + detalhe)); if (!ok) falhas++; };

console.log("Priorização");
M.reiniciar();
["b1", "b3", "b2", "b4"].forEach(b => { M.registrarPrioridade(b); M.marcarFeito(b); });
confere("Ordem = ordem em que as ações foram iniciadas", M.estado.ordem.join() === "b1,b3,b2,b4", M.estado.ordem);
confere("Bônus de 50 por começar pelo Bloco 1", M.estado.pontos.prioridade === 50);
confere("Todas feitas no fim", M.todosFeitos());

M.reiniciar();
M.registrarPrioridade("b2"); M.registrarPrioridade("b1");
confere("Sem bônus quando o Bloco 1 não é o primeiro", M.estado.pontos.prioridade === 0);
M.registrarPrioridade("b2");
confere("A mesma ação não entra duas vezes", M.estado.ordem.join() === "b2,b1", M.estado.ordem);

console.log(falhas ? `\n${falhas} falha(s).` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
