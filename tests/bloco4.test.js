/*
  tests/bloco4.test.js — regras do Bloco 4 (alimentação e hidratação).
  Como rodar:  node tests/bloco4.test.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
for (const f of ["js/data/roteiro-abertura-menu.js", "js/data/roteiro-bloco4.js", "js/model/estado.js", "js/model/regras-bloco4.js"])
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f });
const M = PA.modelo, R = PA.regrasBloco4, X = PA.roteiro.bloco4;
let falhas = 0;
const confere = (nome, ok, detalhe = "") => { console.log((ok ? "  ok   " : "  FALHA ") + nome + (ok ? "" : "  → " + detalhe)); if (!ok) falhas++; };
const b = () => M.estado.bloco4;
const observarTudo = () => R.AREAS.forEach(a => R.observar(a));

console.log("Bloco 4 · caminho certo");
M.reiniciar();
confere("Ficha sem porcentagem", Object.values(X.opcoes).every(t => !/%/.test(t)));
R.marcar("insuficiente");
confere("Não envia sem observar as 3 áreas", R.enviarIngesta() === "incompleto");
observarTudo();
confere("Ingesta insuficiente = certa", R.enviarIngesta() === "certa");
R.ouvir();
confere("Com escuta ativa, ir para a conduta não desconta", R.irParaConduta() === false);
confere("Estimular e Ajudar = ok", R.escolherConduta("ajuda") === "ok");
R.subir(); R.subir();
confere("Cabeceira a 30º", b().cabeceira === 30);
confere("Água a 30º = ok", R.oferecerAgua() === "ok");
R.encaminhar();
confere("100 pontos no bloco", M.estado.pontos.b4 === 100, M.estado.pontos.b4);
confere("Selo Humaniza mantido", M.estado.selos.humaniza === true);
confere("Filantropo +300 (ajuda + água)", M.estado.filantropo === 300, M.estado.filantropo);
confere("Filantropo fora do IAS", M.ias() === 100 * 4 + 0, M.ias());
confere("Sem erros registrados", M.estado.historicoErros.length === 0);

console.log("Bloco 4 · erros");
M.reiniciar();
observarTudo(); R.marcar("adequada");
confere("Ingesta adequada = errada (−25)", R.enviarIngesta() === "errada" && M.estado.pontos.b4 === 75, M.estado.pontos.b4);
confere("Pular a escuta: −25", R.irParaConduta() === true && M.estado.pontos.b4 === 50);
confere("Pular a escuta só cobra uma vez", R.irParaConduta() === false && M.estado.pontos.b4 === 50);
R.escolherConduta("meta");
confere("Enfatizar Meta: −50 e perde o Selo Humaniza", M.estado.pontos.b4 === 0 && M.estado.selos.humaniza === false);
confere("Sem Filantropo na conduta errada", M.estado.filantropo === 0);
confere("Água com a cabeceira reta = engasgo", R.oferecerAgua() === "engasgo");
confere("Engasgo: −25 e erro crítico", M.estado.pontos.b4 === -25 && M.estado.critico === true);
const eng = M.estado.historicoErros.find(e => e.chave === "engasgo");
confere("Engasgo registrado como crítico para o relatório", !!eng && eng.critico === true);
R.oferecerAgua();
confere("Engasgo só cobra uma vez", M.estado.pontos.b4 === -25);
R.subir(); R.subir(); R.subir();
confere("Água a 45º depois do engasgo = ok-apos-engasgo", R.oferecerAgua() === "ok-apos-engasgo");
confere("Filantropo +150 só pela água", M.estado.filantropo === 150);
confere("Domínio bruto negativo, IAS conta 0", M.ias() === 300, M.ias());
confere("4 erros registrados", M.estado.historicoErros.length === 4, M.estado.historicoErros.length);

console.log("Bloco 4 · próximo plantão e régua");
M.reiniciar();
R.escolherConduta("plantao");
confere("Próximo Plantão: −50 e perde o Selo Humaniza", M.estado.pontos.b4 === 50 && M.estado.selos.humaniza === false);
for (let i = 0; i < 10; i++) R.subir();
confere("Cabeceira para em 60º", b().cabeceira === 60);
for (let i = 0; i < 10; i++) R.descer();
confere("Cabeceira para em 0º", b().cabeceira === 0);
confere("Marcas 0, 15, 30, 45, 60", R.marcasCabeceira().join() === "0,15,30,45,60");
confere("15º não é seguro", !R.seguro(15) && R.seguro(30));

console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
