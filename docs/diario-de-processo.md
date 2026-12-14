# Diário de processo — Pele em Ação (web)

## 19/11/2026 — Reestruturação: Abertura, Menu e Bloco 1

**Branch:** `feat/reestrutura-abertura-menu-bloco1` (a partir da `main`) · **Status:** aguardando aprovação, sem merge.

### Objetivo
Corrigir o layout (caixa de diálogo fixa, tela em camadas que escala inteira) e reorganizar o código numa arquitetura MVVM que dê para estudar, sem mudar o roteiro.

### Decisões

| Decisão | Alternativas consideradas | Por que esta | Impacto no jogo |
|---|---|---|---|
| **Palco 1440×810 escalado inteiro** pela menor dimensão da janela | (a) layout fluido em % ou `vw`; (b) escalar só pela largura (como na main) | Mantém as coordenadas do Figma 1:1 e impede que algo se desalinhe; (b) fazia a página rolar em janelas baixas | Funciona igual em qualquer tamanho de tela, com tarjas quando a janela não é 16:9 |
| **5 camadas fixas** (cenário, objetos, HUD, diálogo/escolhas, protótipo) | `z-index` solto por componente (main) | Fica previsível, como uma ZStack: quem está em cima é sempre quem está na camada de cima | Nenhum elemento "some" atrás de outro por acaso (ex.: a fala atrás do véu no gabarito) |
| **Caixa de diálogo fixa (1238×186) com paginação** | (a) rolagem dentro da caixa; (b) diminuir a fonte para caber | A rolagem esconde texto; fonte variável prejudica a leitura | O jogador sempre lê no mesmo lugar; falas longas viram 2 páginas |
| **4 linhas por página** | 3 linhas (160 px) | Com 3, sobravam páginas de 2–3 palavras | Menos cliques em "Continuar" |
| **Avatar dentro do componente diálogo** (camada 4) | Avatar na camada 2 (personagens) | Precisa ficar na frente da caixa, como no Figma | Visual igual ao protótipo |
| **Tela inativa durante a fala** (`inert`) | Deixar clicar atrás, como na main | Evita pular falas sem querer e organiza o foco do teclado | Ritmo de leitura garantido; "Pular abertura" continua livre |
| **MVVM em JS puro com scripts clássicos** (`window.PA`) | Módulos ES (`import`) | Módulos não rodam abrindo o `index.html` direto (file://), e não há build | Abre com dois cliques ou com qualquer servidor simples |
| **Textos em `js/data/`, separados das telas** | Textos dentro das funções (main) | A Camila ou a designer pode corrigir uma fala sem ler o código de tela | Revisão de roteiro mais segura |
| **Manifesto único de assets com troca automática** | Slots `data-asset` soltos no HTML (main) | Uma lista única com ID, caminho, alt e placeholder; a imagem entra sozinha quando o arquivo existe | O fluxo designer → jogo vira "exportar com o nome certo" |
| **Versão anterior movida para `legado/`** | Apagar ou manter na raiz | Nada se perde, e os Blocos 2–4 continuam jogáveis em `/legado/` para comparação | A main continua intacta; a branch mostra as duas versões |
| **Falas do roteiro "Corrigido"** (o código já usava) | Reescrever com o roteiro 2.0 | O pedido era não inventar falas e reaproveitar o que funciona; as divergências ficam registradas | Conteúdo igual ao da main; a decisão final fica com a Camila |

### O que foi testado
- Fluxo completo da tela inicial ao fim do Bloco 1, pelos botões reais e pelo teclado.
- Pontuação: Braden com 1 erro → B1 = 75; Bloco 1 em 1º → +50; Bloco 1 em 2º → LP estágio 1 e evento crítico.
- Caixa com 186 px em todas as falas, inclusive as paginadas.
- Redimensionamento em 375×812, 800×600, 1440×900 e 1600×500, sem rolagem.
- `prefers-reduced-motion` emulado: o pulso para e as transições vão a 0 ms.
- Contraste calculado para todos os pares de cor usados (mínimo de 5,26:1).

### Achados na main (registrados para a comparação)
- A caixa de diálogo tem 1558 px de largura real (maior que o palco) por falta de `box-sizing`, e é cortada à direita.
- No gabarito, a fala da Camila fica atrás do véu (`z-index` 30 × 40).
- A escala é só pela largura: em janelas baixas a página rola.

### Pendências
Ver `docs/logica-e-fluxo.md` → Perguntas em aberto e Pendências.

## 27/11/2026 — Leva 1 de ajustes: Abertura, Menu e Bloco 1

**Branch:** `feat/ajustes-leva1` (a partir de `feat/reestrutura-abertura-menu-bloco1`) · **Status:** aguardando aprovação, sem merge.

| Decisão | Motivo | Impacto |
|---|---|---|
| Ajustes feitos nos componentes (balão, botão, Voltar, painel), e não tela a tela | Uma mudança vale para todas as telas e não deixa variações soltas | Todas as falas e todos os "voltar" ficaram iguais de uma vez |
| Balão com propriedade `tipo` ("fala" ou "status") | Narração não é fala de personagem e não precisa de retrato | As pistas do leito e da Braden ficaram mais limpas |
| Sombra da fala abaixo do que precisa continuar visível (o "Pular" e o gabarito) | O gabarito é comentado pela fala, e escurecê-lo atrapalharia a leitura | Foco no balão sem perder o contexto |
| Seleção de caso virou um corredor com parallax em 3 camadas (0,5 · 1 · 1,4) | Pedido do layout novo; profundidade com pouco custo | Cada caso novo é um item a mais em `js/data/casos.js` |
| Nomes de assets no padrão `familia_objeto_variacao_estado` | Alinhar a exportação do Figma ao código | A troca do placeholder pela arte continua automática, com os nomes novos |
| Cores do Voltar como tokens provisórios, mesmo abaixo do contraste mínimo | Seguir o pedido sem perder o registro do problema | Fica pendente comparar com o DS |

Detalhes, status e perguntas em aberto: `docs/lista-de-ajustes.md`.

## 01/12/2026 — Ajustes de interface (branch `ajustes-01-12`)
- **Foco:** o anel azul aparece só para quem navega pelo teclado (`html[data-entrada]`); com mouse, nenhuma tela abre com borda azul. Motivo: pedido da Maria; o foco visível para teclado (WCAG 2.4.7) continua.
- **Pular abertura / Encerrar investigação:** mesmo botão terciário, sem sublinhado. "Encerrar" some quando as 3 pistas foram vistas e o jogo segue para a priorização depois da última fala.
- **Cartão do paciente:** 3 alternativas no mesmo lugar (A Pulseira, B Prontuário, C Etiquetas), escolha pendente. Rótulos da B ("Idade", "Condição", "Alimentação", "Estado geral") são proposta.
- **Escala de Braden:** layout do Figma (aba vertical + 6 acordeões com caixinhas). Fecha pelo nome da escala, arrastando para a direita ou com Esc (alternativa de teclado ao arrasto).
- **Gabarito:** ficha completa por 3 s → fala da Camila → ficha de novo com "Continuar". Linha errada com borda vermelha e "✗" (não só cor).
- **Cena 2 (Informações):** instrução sem citar a região sacral (texto proposto, validar com a Camila).
- **Dígito-pressão:** alvo sobre a mancha; mão (dedo indicador) segue o cursor; spotlight na mancha durante a instrução; anel que fecha a cada 3 s; 5 bolinhas em coluna à esquerda; 2 alternativas (piscar 3× / encher), escolha pendente. "Atenção"/"Alerta crítico" viram pílula abaixo do título. "Concluir avaliação" centralizado no rodapé.

## 01/12/2026 (2ª rodada) — Escolhas e refinamentos
- **Cartão do paciente:** escolhida a **B · Prontuário**; A e C saíram do código. Nome completo proposto: "João Batista Ferreira" (confirmar com a Camila).
- **Seleção → leito:** transição "bola" (círculo cresce, cenário troca, círculo diminui); sem animação com movimento reduzido.
- **Fim da investigação:** nova cena "Avaliação concluída" com Continuar embaixo.
- **Gabarito:** a espera de 3 s virou botão Continuar; cada fala de erro destaca a linha do item comentado (borda azul, demais esmaecidas).
- **Tom (Atenção/Alerta crítico):** fora do nome da Camila em todas as telas; pílula abaixo do título ou sobre o balão quando há painel.
- **Inspeção:** a ferramenta aparece ao ver o sacro, mas só funciona após inspecionar todos os pontos.
- **Dígito-pressão:** instrução e "soltou cedo" sem botão de avançar; o balão some no primeiro clique em qualquer lugar (ou Enter/Espaço/Esc). Bolinhas alinhadas ao topo da área clicável.

## 01/12/2026 (3ª rodada) — Transições e etiqueta só com o nome
- **Transição bola** padronizada: cresce, a cena troca, o círculo some em fade; a cena nova mostra 1 s só o cenário e então a sombra entra e o balão sobe (só quando não havia balão antes). Usada em: boas-vindas → seleção, seleção → leito, avaliação concluída → priorização, priorização → Bloco 1, fim do Bloco 1 → priorização.
- **Boas-vindas:** depois da última fala (ou "Pular abertura"), o balão desce, o fundo fica 1 s à mostra e entra a transição.
- **Investigação clínica:** título sem a contagem de pistas (não revelar quantas existem).
- **Etiqueta do balão:** só o nome de quem fala. Acerto, Atenção e Alerta crítico vão sempre na pílula.
- **Braden:** espaço da barra de rolagem reservado (`scrollbar-gutter`), a largura não muda ao abrir um item.
- **Dígito-pressão:** bolinhas em linha acima da mancha, centralizadas com o título; anel 50% maior.

## 01/12/2026 (4ª rodada) — Movimento do balão e do gabarito
- **Saída do balão:** quando a última fala sai e a cena de trás continua a mesma, o balão desce (e a sombra some).
- **Gabarito:** sem fala, a ficha fica centralizada na tela e o Continuar na base; com fala, a ficha sobe para caber acima do balão, e desce de volta quando a última fala sai.
- **Dígito-pressão:** no close-up do resultado, as bolinhas de tempo saem com fade.

## 01/12/2026 (5ª rodada)
- **Regra do balão** registrada em docs/logica-e-fluxo.md: primeiro sobe, último desce, só movimento (0,25 s), em todas as cenas (ex.: última fala do leito).
- **Gabarito:** sombra entre o cenário e a ficha (com botão); durante a fala, a sombra da fala faz esse papel.


## 13/12/2026 — Bloco 2 na nova arquitetura e decisões pendentes
- **Decidido:** Blocos 2–4 e relatório entram no escopo da entrega; implementação um bloco por vez, com teste da Maria entre eles. Bloco 2 migrado primeiro.
- **Pontos de pegada (P5):** ombro e quadril = uma pegada que abre a régua 15º/30º/90º; costas, joelhos e panturrilha recebem apoio; calcanhar é o ponto "armadilha".
- **Inclinação:** tudo que não é 30º é posicionamento incorreto: 15º custa −50, igual ao 90º. Virar sem ajuda (−5) mostra só a fala sobre precisar de mais de um profissional.
- **Cronômetros (C14):** o oculto da Tela 3 só mede o tempo de investigação; o de vulnerabilidade é a própria ordem da priorização (Bloco 1 fora do 1º lugar = tempo perdido = LP estágio 1).
- **Bloco 1:** spotlight mantido nos dois resultados da dígito-pressão (foco na explicação); Braden com envio único; 15 s segurando mantido.
- **Alternativas consideradas:** migrar os 3 blocos de uma vez (risco de quebrar a main perto da entrega); 15º sem penalidade (descartado: o padrão é 30º).
- **Motivo:** fechar o fluxo do jogo com segurança, mantendo a regra pedagógica de que só 30º é correto.
- **Evidência:** roteiro corrigido (Bloco 2, Fases A–C); `revisao-pontuacao.md`; conversa de 13/12.
- **Impacto:** `regras-bloco2.js`, `cenas-bloco2.js`, `roteiro-bloco2.js`, `historicoErros` no Model para a revisão final; valor bruto negativo por domínio.

## 13/12/2026 — Bloco 3 (Limpar e proteger a pele) na arquitetura MVVM

**Branch:** `feat/bloco-3` (a partir da `feat/bloco-2`, que tem a correção do coxim) · **Status:** aguardando aprovação, sem merge.

| Decisão | Alternativas consideradas | Por que esta | Impacto no jogo |
|---|---|---|---|
| Higiene **por região** (sacral, depois virilha), cada uma com Limpar → Secar → Creme | Uma área só (legado) | Pedido da Maria; reflete as duas áreas expostas à umidade da fralda | O jogador repete o protocolo e fixa a sequência |
| **Barra de etapas** fixa embaixo do título, com ícone + texto | Só barra de progresso colorida (legado) | Nada só por cor; mostra onde a pessoa está e o que falta | Orientação constante, inclusive no leitor de tela |
| **Duas mecânicas diferentes**: esfregar (limpar, creme) e clicar (secar) | Tudo por clique; tudo por arraste | A mecânica ensina o gesto clínico: a toalha **pressiona**, não esfrega | Arrastar a toalha vira erro com consequência visível (escoriação) |
| Movimento rápido demais **sem desconto** (só a TXT-097) | −25 por fricção na limpeza | Pedido da Maria: é orientação, não erro | Menos punição durante o aprendizado do gesto |
| Etapa avança **só** com "Finalizar etapa" | Avançar sozinho aos 100% | Permite testar o erro "pular o creme" e mantém o padrão do Bloco 2 | Uma ação a mais por etapa (pergunta 41) |
| Itens com **cadeado até a etapa** | Todos liberados (legado) | Igual ao Figma; reduz escolhas erradas fora de hora | A ficha "conta" a sequência do protocolo |
| Entrada com **duas falas** (com e sem o Bloco 2) | Sempre a TXT-089 | A TXT-089 diz "agora que está posicionado de lado", o que não vale se o Bloco 2 não foi feito | Coerência com a ordem escolhida na priorização |
| Abas do inventário **clicáveis** só onde há mais de uma | Abas clicáveis também no Bloco 2 | O Bloco 2 tem uma aba só; não mexer no que já foi aprovado | Sem mudança no Bloco 2 |

**Evidência:** pedido da Maria (13/12), inventário de textos (TXT-089 a 105), `revisao-pontuacao.md` (24/11), legado (`b3*` em `legado/js/game.js`).
**Testes:** `tests/bloco3.test.js` (caminho certo, cada material errado, fricção, pular o creme, ordem das regiões, entrada com e sem o Bloco 2). A conferência no navegador ficou pendente nesta rodada.
**Validação clínica pendente:** falas da equipe listadas em `logica-e-fluxo.md` e decisões das perguntas 41 a 52.


## 13/12/2026 — Tela Final (Relatório de desempenho clínico)
- **Decidido:** relatório com IAS no topo, faixa do desfecho do Sr. João logo abaixo, domínios + revisão da partida à esquerda, selos + bônus à direita.
- **Alternativas:** desfecho dentro da coluna direita (versão 1) — a coluna estourava a altura do painel e escondia os bônus; botões num rodapé de largura total — também empurrava os bônus.
- **Motivo:** o desfecho é a mensagem principal depois do IAS; a revisão é o conteúdo pedagógico (C10/C13) e ganhou rolagem própria.
- **Evidência:** capturas a 1440 × 900, 1280 × 720 e zoom de 200%; teste `tests/relatorio.test.js`.
- **Impacto:** fecha a lógica do jogo de ponta a ponta. Pendentes com a Camila: limiar do IAS alto e regra do Olhar de Águia.

## 13/12/2026 — Ajustes do relatório (pedido da Maria)
- Painel centralizado no palco; botões "Jogar novamente" e "Voltar para o menu".
- Recompensa: só "Você desbloqueou uma nova recompensa", o item e "O item estará disponível…" embaixo. Saíram o texto explicativo do bônus e o "Jogue novamente…".
- Selos: antes do painel, cada selo conquistado aparece com zoom + nome sobre uma sombra, 3 s cada (clique/Enter pula). No painel só aparecem os conquistados.
- Acessibilidade: cada selo é anunciado ("Selo conquistado: …"); com movimento reduzido, aparece sem zoom.
- (13/12, 21h) Raios de luz girando atrás de cada selo (efeito de conquista) e fade out de 0,5 s no último selo, para a entrada do painel não ficar abrupta. Com movimento reduzido, os raios ficam parados.
