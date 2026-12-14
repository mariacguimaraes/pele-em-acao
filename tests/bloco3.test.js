/*
  tests/bloco3.test.js — regras do Bloco 3 (limpar e proteger a pele).
  Como rodar:  node tests/bloco3.test.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
for (const f of ["js/data/roteiro-abertura-menu.js", "js/data/roteiro-bloco3.js", "js/model/estado.js", "js/model/regras-bloco3.js"])
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f });
const M = PA.modelo, R = PA.regrasBloco3, X = PA.roteiro.bloco3;
let falhas = 0;
const confere = (nome, ok, detalhe = "") => { console.log((ok ? "  ok   " : "  FALHA ") + nome + (ok ? "" : "  → " + detalhe)); if (!ok) falhas++; };
const b = () => M.estado.bloco3;

/* Faz a etapa atual até 100% do jeito certo */
function completar() {
  const e = b();
  if (e.etapa === "limpar") R.aplicarMaterial("kit");
  if (e.etapa === "creme") R.aplicarMaterial("creme");
  if (e.etapa === "secar") for (let i = 0; i < R.AJUSTE.cliquesSecar; i++) R.secarClique();
  else for (let i = 0; i < 30; i++) R.esfregar(100, 0.5);
}
function regiaoCompleta() { for (let i = 0; i < 3; i++) { completar(); R.finalizarEtapa(); } }

console.log("Bloco 3 · entrada");
M.reiniciar();
confere("Sem o Bloco 2: fala sem “posicionado de lado”", R.entrada() === "sem-bloco2" && !/posicionado de lado/.test(X.introSemBloco2.map(f => f.texto).join(" ")));
M.estado.feito.b2 = true;
confere("Com o Bloco 2: fala TXT-089", R.entrada() === "pos-bloco2" && /Agora que o Sr. João está posicionado de lado/.test(X.intro[0].texto));
confere("Começa com a fralda suja (lateral esq. 30º)", R.imagemJoao() === "joa_lateral-esq-30_fralda-suja");

console.log("Bloco 3 · caminho certo");
M.reiniciar();
confere("Toalha, creme e fralda limpa com cadeado no início", !R.liberado("toalha") && !R.liberado("creme") && !R.liberado("fraldaLimpa"));
confere("Película sempre bloqueada", !R.liberado("pelicula"));
R.descartarFralda();
confere("Fralda no lixo → sem fralda e suja, região sacral, limpar", b().fase === "higiene" && b().regiao === "sacral" && b().etapa === "limpar" && R.imagemJoao() === "joa_lateral-esq-30_sem-fralda-suja");
confere("Imagem da limpeza estágio 1", R.imagemRegiao() === "joa_higiene-sacral_limpeza_1", R.imagemRegiao());
confere("Kit pH neutro é o certo", R.aplicarMaterial("kit") === "ok");
R.esfregar(R.AJUSTE.pxPor100 / 2, 0.5);
confere("50% = estágio 2 de 4 (troca em 33%, 66% e 100%)", R.estagio() === 2, R.estagio());
completar();
confere("100% = estágio 4", R.estagio() === 4 && R.completa());
confere("Finalizar → Secar (toalha liberada)", R.finalizarEtapa() === "ok" && b().etapa === "secar" && R.liberado("toalha"));
for (let i = 0; i < 3; i++) R.secarClique();
confere("Secagem em 3 estágios (metade = 2)", R.estagio() === 2, R.estagio());
completar();
confere("Secagem completa", R.completa() && R.imagemRegiao() === "joa_higiene-sacral_secagem_3", R.imagemRegiao());
R.finalizarEtapa();
confere("Creme liberado", b().etapa === "creme" && R.liberado("creme"));
completar();
confere("Creme 3 de 3", R.imagemRegiao() === "joa_higiene-sacral_creme_3", R.imagemRegiao());
R.finalizarEtapa();
confere("Ordem: sacral → virilha (começa em Limpar)", b().regiao === "virilha" && b().etapa === "limpar");
completar(); R.finalizarEtapa(); completar(); R.finalizarEtapa();
confere("Última etapa da virilha", R.ultimaEtapa());
completar(); R.finalizarEtapa();
confere("Depois da virilha → fralda limpa liberada", b().fase === "fralda-limpa" && R.liberado("fraldaLimpa"));
confere("Colocar fralda limpa", R.colocarFraldaLimpa() && R.imagemJoao() === "joa_lateral-esq-30_fralda-limpa");
confere("Alívio (TXT-102)", R.alivio());
confere("100 pontos e Selo Especialista mantido", M.estado.pontos.b3 === 100 && M.estado.selos.esp);
confere("Libera a película no relatório", R.liberaPelicula());

console.log("Bloco 3 · erros");
M.reiniciar(); R.descartarFralda();
for (const k of ["alcool", "lenco", "clorexidina"]) {
  const antes = M.estado.pontos.b3;
  confere(`${k} recusado (−25)`, R.aplicarMaterial(k) === "errado" && M.estado.pontos.b3 === antes - 25, M.estado.pontos.b3);
  R.aplicarMaterial(k);
  confere(`${k} cobra uma vez só`, M.estado.pontos.b3 === antes - 25, M.estado.pontos.b3);
}
confere("Selo perdido", !M.estado.selos.esp && !R.liberaPelicula());

M.reiniciar(); R.descartarFralda(); R.aplicarMaterial("kit");
confere("Movimento rápido: não avança e não desconta", R.esfregar(500, 5) === "rapido" && b().progresso.sacral.limpar === 0 && M.estado.pontos.b3 === 100);
confere("Finalizar com limpeza incompleta: só pede para terminar", R.finalizarEtapa() === "incompleto" && b().etapa === "limpar" && M.estado.pontos.b3 === 100);
completar(); R.finalizarEtapa();
confere("Finalizar com secagem incompleta: sem desconto", R.finalizarEtapa() === "incompleto" && M.estado.pontos.b3 === 100);
confere("Fricção na secagem (−50), sem trocar a arte", R.friccao() && M.estado.pontos.b3 === 50 && !/escoriacao/.test(R.imagemRegiao()));
confere("Fricção cobra uma vez", !R.friccao() && M.estado.pontos.b3 === 50);
completar(); R.finalizarEtapa();
confere("Pular o creme (−50) e o jogo segue", R.finalizarEtapa() === "sem-creme" && M.estado.pontos.b3 === 0 && b().regiao === "virilha");
regiaoCompleta();
confere("Sem creme na sacral: sem TXT-102", b().fase === "fralda-limpa" && !R.alivio());
M.reiniciar(); R.descartarFralda();
completar(); R.finalizarEtapa(); completar(); R.finalizarEtapa(); R.finalizarEtapa();
completar(); R.finalizarEtapa(); completar(); R.finalizarEtapa(); R.finalizarEtapa();
confere("Pular o creme nas duas regiões cobra uma vez", M.estado.pontos.b3 === 50, M.estado.pontos.b3);
M.reiniciar(); R.descartarFralda();
["alcool", "lenco", "clorexidina"].forEach(k => R.aplicarMaterial(k));
R.aplicarMaterial("kit"); completar(); R.finalizarEtapa(); R.friccao(); completar(); R.finalizarEtapa(); R.finalizarEtapa();
confere("Valor do bloco pode ficar negativo", M.estado.pontos.b3 === -75, M.estado.pontos.b3);
confere("IAS conta 0 no Bloco 3", M.ias() === 300, M.ias());
confere("Erros registrados no histórico", M.estado.historicoErros.filter(e => e.bloco === "b3").length === 5);

console.log(falhas ? `\n${falhas} falha(s).` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
