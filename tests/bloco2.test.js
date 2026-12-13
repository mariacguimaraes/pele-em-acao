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
R.virar("esq"); R.virar("esq");
confere("Dois cliques à esquerda = 30º", M.estado.bloco2.angulo === 30);
confere("Imagem lateral 30º", R.imagemJoao() === "joa_lateral-esq_30", R.imagemJoao());
confere("Finalizar reposição a 30º", R.confirmarAngulo() === "ok");
confere("Travesseiro nos calcanhares é recusado", R.colocar("panturrilha", "travesseiro") === "calcanhar" && M.estado.bloco2.apoios.panturrilha === null);
confere("Coxim fora dos calcanhares é recusado", R.colocar("costas", "coxim") === "coxim-fora" && R.colocar("joelhos", "coxim") === "coxim-fora");
M.reiniciar(); R.pedirAjuda(); R.virar("esq"); R.virar("esq"); R.confirmarAngulo();
R.colocar("costas", "travesseiro"); R.colocar("joelhos", "travesseiro"); R.colocar("panturrilha", "coxim");
confere("Imagem com os 3 apoios", R.imagemJoao() === "joa_apoios_costas-joelhos-panturrilha", R.imagemJoao());
R.remover("joelhos");
confere("Tirar um apoio", M.estado.bloco2.apoios.joelhos === null);
R.colocar("joelhos", "travesseiro");
confere("Nada faltando no fim", R.finalizar().length === 0);
confere("100 pontos e Selo Mestre", M.estado.pontos.b2 === 100 && M.estado.selos.mestre);
confere("Libera o colchão pneumático", R.liberaColchao());

console.log("Bloco 2 · erros");
M.reiniciar();
confere("Virar sem ajuda é bloqueado", R.virar("esq") === "sem-ajuda" && M.estado.bloco2.angulo === 0);
R.virar("dir");
confere("Sem ajuda cobra −5 uma vez só", M.estado.pontos.b2 === 95, M.estado.pontos.b2);
R.pedirAjuda();
confere("De frente, direita = fratura", R.virar("dir") === "fratura" && M.estado.bloco2.angulo === 0);
confere("Fratura: −50, crítico, sem Humaniza", M.estado.pontos.b2 === 45 && M.estado.critico && !M.estado.selos.humaniza);
R.virar("esq");
confere("15º não passa", R.confirmarAngulo() === "errado" && M.estado.pontos.b2 === -5, M.estado.pontos.b2);
R.virar("esq"); R.virar("esq");
confere("90º não passa", M.estado.bloco2.angulo === 90 && R.confirmarAngulo() === "errado" && M.estado.pontos.b2 === -55, M.estado.pontos.b2);
R.virar("dir");
confere("Direita a partir de 90º volta para 30º (sem erro)", M.estado.bloco2.angulo === 30 && M.estado.pontos.b2 === -55);
R.confirmarAngulo();
confere("Calcanhar recusado (−5)", R.colocar("panturrilha", "travesseiro") === "calcanhar" && M.estado.pontos.b2 === -60);
confere("Faltas no fim", R.finalizar().join() === "costas,joelhos,panturrilha");
confere("90º não cobra de novo; joelhos −5", M.estado.pontos.b2 === -65, M.estado.pontos.b2);
confere("IAS conta 0 no Bloco 2", M.ias() === 300, M.ias());
confere("Erros registrados", M.estado.historicoErros.length === 7, M.estado.historicoErros.length);

console.log(falhas ? `\n${falhas} falha(s).` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
