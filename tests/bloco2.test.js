/*
  tests/bloco2.test.js — regras do Bloco 2 (reposicionamento).
  Como rodar:  node tests/bloco2.test.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
for (const f of ["js/model/estado.js", "js/model/regras-bloco2.js"]) vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f });
const M = PA.modelo, R = PA.regrasBloco2;
let falhas = 0;
const confere = (nome, ok, detalhe = "") => { console.log((ok ? "  ok   " : "  FALHA ") + nome + (ok ? "" : "  → " + detalhe)); if (!ok) falhas++; };

console.log("Bloco 2 · caminho certo");
M.reiniciar();
R.pedirAjuda();
confere("Esquerda com ajuda segue", R.virar("esq") === "esquerda");
confere("30º é o certo", R.inclinar(30) === "ok");
R.colocar("costas", "travesseiro"); R.colocar("joelhos", "coxim"); R.colocar("panturrilha", "travesseiro");
confere("Nada faltando no fim", R.finalizar().length === 0);
confere("100 pontos no Reposicionamento", M.estado.pontos.b2 === 100, M.estado.pontos.b2);
confere("Selo Mestre mantido", M.estado.selos.mestre === true);
confere("Libera o colchão pneumático", R.liberaColchao());
confere("Imagem com os 3 apoios", R.imagemJoao() === "joa_apoios_costas-joelhos-panturrilha", R.imagemJoao());

console.log("Bloco 2 · erros");
M.reiniciar();
confere("Virar sem ajuda é bloqueado", R.virar("dir") === "sem-ajuda");
R.virar("esq");
confere("Sem ajuda cobra −5 uma vez só", M.estado.pontos.b2 === 95, M.estado.pontos.b2);
R.pedirAjuda();
confere("Direita com ajuda = fratura", R.virar("dir") === "fratura");
confere("Fratura: −50, crítico, sem Humaniza", M.estado.pontos.b2 === 45 && M.estado.critico && !M.estado.selos.humaniza, M.estado.pontos.b2);
R.virar("esq");
R.inclinar(90); R.inclinar(15); R.inclinar(90);
confere("90º e 15º custam −50 cada, uma vez", M.estado.pontos.b2 === -55, M.estado.pontos.b2);
R.inclinar(30);
confere("Travesseiro no calcanhar é recusado", R.colocar("calcanhar", "travesseiro") === "calcanhar" && M.estado.pontos.b2 === -60, M.estado.pontos.b2);
const faltas = R.finalizar();
confere("Faltaram costas, joelhos e panturrilha", faltas.join() === "costas,joelhos,panturrilha", faltas);
confere("Sem costas não cobra de novo o 90º; joelhos −5", M.estado.pontos.b2 === -65, M.estado.pontos.b2);
confere("Valor bruto negativo, IAS conta 0", M.ias() === 300, M.ias());
confere("Selo Mestre bloqueado", M.estado.selos.mestre === false);
confere("Erros registrados para a revisão", M.estado.historicoErros.filter(x => x.bloco === "b2").length === 7, M.estado.historicoErros.length);

console.log(falhas ? `\n${falhas} falha(s).` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
