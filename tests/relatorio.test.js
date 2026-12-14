/*
  tests/relatorio.test.js — regras da Tela Final (IAS, domínios, selos, bônus, desfecho, revisão).
  Como rodar:  node tests/relatorio.test.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
for (const f of ["js/data/roteiro-abertura-menu.js", "js/data/roteiro-bloco1.js", "js/data/roteiro-bloco2.js", "js/data/roteiro-bloco3.js",
  "js/data/roteiro-bloco4.js", "js/data/roteiro-relatorio.js", "js/model/estado.js", "js/model/regras-bloco1.js",
  "js/model/regras-bloco2.js", "js/model/regras-bloco3.js", "js/model/regras-bloco4.js", "js/model/regras-relatorio.js"])
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f });
const M = PA.modelo, RR = PA.regrasRelatorio, X = PA.roteiro.relatorio;
let falhas = 0;
const confere = (nome, ok, detalhe = "") => { console.log((ok ? "  ok   " : "  FALHA ") + nome + (ok ? "" : "  → " + detalhe)); if (!ok) falhas++; };

console.log("Relatório · partida perfeita");
M.reiniciar();
M.estado.investigacao.vistos = ["bandeja", "fralda", "regua"];
["b1", "b2", "b3", "b4"].forEach(b => M.registrarPrioridade(b));
confere("IAS 450", M.ias() === 450, M.ias());
confere("Desfecho excelente", RR.desfecho() === "excelente");
confere("Todos os selos", Object.values(RR.selos()).every(Boolean), JSON.stringify(RR.selos()));
confere("Dois bônus", RR.bonus().colchao && RR.bonus().pelicula, JSON.stringify(RR.bonus()));
confere("Revisão vazia", RR.revisao().length === 0);
confere("5 domínios na ordem", RR.dominios().map(d => d.id).join() === "b1,b2,b3,b4,prioridade");
confere("Todo domínio tem nome", RR.dominios().every(d => X.dominios[d.id]));

console.log("Relatório · Olhar de Águia");
M.reiniciar();
M.estado.investigacao.vistos = ["bandeja", "fralda"];
confere("2 pistas = sem selo", RR.selos().aguia === false);
M.estado.investigacao.vistos.push("regua");
PA.regrasBloco1.preencherExemplo();
PA.regrasBloco1.enviarBraden();
confere("Errar a Braden não tira mais o Olhar de Águia (24/11)", RR.selos().aguia === true);
const braden = RR.revisao().filter(e => e.chave === "braden");
confere("Erro da Braden diz o marcado e o correto", braden.length === 2 && braden.every(e => /você marcou \d; o correto é \d/.test(e.texto)), braden.map(e => e.texto).join(" | "));

console.log("Relatório · erros e desfecho");
M.reiniciar();
["b1", "b2", "b3", "b4"].forEach(b => M.registrarPrioridade(b));
PA.regrasBloco2.virar("esq");                    /* sem ajuda: −5 */
confere("Sem colchão com −5 no Bloco 2", RR.bonus().colchao === false);
confere("IAS 445 ainda é excelente", M.ias() === 445 && RR.desfecho() === "excelente", M.ias());
PA.regrasBloco2.pedirAjuda();
PA.regrasBloco2.virar("dir");                    /* sobre a fratura: −50, crítico */
confere("Erro crítico → inadequado mesmo com IAS alto", M.ias() >= RR.LIMIAR_EXCELENTE && RR.desfecho() === "inadequado", M.ias());
confere("Revisão na ordem dos erros", RR.revisao().map(e => e.chave).join() === "sem-ajuda,fratura");
confere("Crítico marcado na revisão", RR.revisao()[1].critico === true);

console.log("Relatório · domínio negativo e limiar");
M.reiniciar();
M.penalizar("b3", 150);
confere("Domínio mostra −50", RR.dominios().find(d => d.id === "b3").valor === -50);
confere("IAS conta o negativo como 0 (sem prioridade: 300)", M.ias() === 300, M.ias());
confere("Abaixo de 360 → inadequado", RR.desfecho() === "inadequado");
M.reiniciar();
M.registrarPrioridade("b1");
M.penalizar("b2", 90);
confere("IAS 360 sem crítico → excelente (limiar ≥)", M.ias() === 360 && RR.desfecho() === "excelente", M.ias());

console.log("Relatório · textos");
confere("5 selos com nome e descrição", Object.values(X.selos).length === 5 && Object.values(X.selos).every(s => s.nome && s.descricao));
confere("2 desfechos", X.desfechos.excelente.texto && X.desfechos.inadequado.texto);

console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo");
process.exit(falhas ? 1 : 0);
