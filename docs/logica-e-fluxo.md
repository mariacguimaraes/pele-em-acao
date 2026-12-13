# Lógica e fluxo — Pele em Ação (web)

Escopo desta versão: **Abertura**, **Menu** e **Bloco 1**. Os Blocos 2–4 e o relatório final continuam na versão completa em `legado/` (aberta em `/legado/`).

Referência de roteiro: **"Protótipo Jogo Sério corrigido2.0"** (roteiro 2.0). As falas foram reaproveitadas do código da main, que segue o roteiro **"Corrigido"** (de julho, mais recente). As diferenças entre os dois estão listadas em "Perguntas em aberto".

---

## 1. Como a arquitetura funciona (MVVM, explicado como no Figma)

| Camada MVVM | Pasta | No Figma seria… | Faz o quê |
|---|---|---|---|
| **Dados** | `js/data/`, `assets/manifest.js` | o texto e as imagens que você cola no componente | Falas, opções, gabarito e lista de assets. Só conteúdo. |
| **Model** | `js/model/` | as *variáveis* do protótipo | Guarda o estado (pontos, ordem dos blocos, respostas) e aplica as regras. Não sabe que existe tela. |
| **ViewModel** | `js/viewmodel/` | escolher a *variante* de cada componente | Para cada cena, monta uma **descrição**: o que vai em cada camada, qual botão está selecionado, qual fala aparece. |
| **View** | `js/view/` | o *componente* desenhado | Recebe a descrição e desenha no HTML. Escuta cliques e teclas e avisa o ViewModel. |

O ciclo é sempre o mesmo:

```
clique/tecla (View) → ação do ViewModel → muda o Model → ViewModel monta a nova descrição → View redesenha
```

### A tela como ZStack

O palco tem sempre **1440×810** (o frame do Figma) e é escalado inteiro para caber na janela (`js/view/palco.js`). Dentro dele, 4 camadas empilhadas em posição absoluta; a 5ª fica fora do palco, por cima de tudo:

| Camada | Elemento | O que entra |
|---|---|---|
| 1 | `#camada-cenario` | cenário de fundo |
| 2 | `#camada-objetos` | personagens, objetos, pontos de interação, mão da dígito-pressão |
| 3 | `#camada-hud` | título, pausar/voltar, informações, contador, ficha, dock de ferramentas |
| 4 | `#camada-dialogo` | escolhas (botões e cards), painéis (Sobre, Pausa, Gabarito, Pele negra) e, por cima, a **caixa de diálogo** com o avatar |
| 5 | `#proto-menu`, `#proto-barra` | menu do protótipo (ferramenta de teste) |

Enquanto há fala na caixa, as camadas 1–3 (e as escolhas) ficam `inert`: não recebem clique nem foco, e o teclado vai direto para o **Continuar**.

### Caixa de diálogo

- Tamanho e posição **fixos**, definidos em `css/tokens.css`: `x 101 · y 600 · 1238×186 px`, 4 linhas de texto.
- Texto que não cabe é **paginado** (`js/view/dialogo-view.js → paginar()`): o botão **Continuar** mostra a próxima página e, na última, passa para a próxima fala. O contador `1/2` aparece no canto.
- Tons: `ok` (verde), `erro` (âmbar) e `crit` (vermelho). A cor é um contorno interno (não muda o tamanho), e há também um rótulo em texto ("⚠ Atenção").

---

### Componente spotlight-frame (close/foco)

Uma janela retangular aberta na **sombra da fala** (a camada escura entre a cena e o balão). Fora da janela a cena escurece; dentro, a imagem de trás aparece sem sombra, com uma moldura branca, como um retrato. Ele substitui a sombra comum enquanto estiver ativo.

**Como usar numa cena** (no `montar` do ViewModel, em `js/viewmodel/`):

```js
d.spotlight = { x: 590, y: 200, w: 260, h: 260 };          // posição e tamanho em px do palco 1440×810
d.spotlight = { x: 590, y: 200, w: 260, h: 260, raio: 24 }; // cantos mais redondos (padrão: 18)
d.spotlight = { x: 590, y: 200, w: 260, h: 260, moldura: false }; // sem a borda branca
```

- Aparece junto com a fala (ou sozinho, se a cena não tiver fala). Para tirar, basta não mandar `d.spotlight`.
- É decorativo (`aria-hidden`): o que está em foco precisa ser dito também na fala, para quem usa leitor de tela.
- Não pega cliques. O que fica dentro da janela continua inativo enquanto a fala está aberta.
- Código: `PA.componentes.spotlightFrame()` em `js/view/componentes.js`; visual em `.spotlight-frame` (`css/components.css`); cor da sombra no token `--cor-sombra-fala`.
- Uso atual: Bloco 1, dígito-pressão: close na mancha do sacro enquanto a Enfermeira Camila explica o resultado do teste.

## 2. Fluxo

```
Tela inicial ─┬─ Sobre o jogo (painel) ─┐
              └─ Iniciar o jogo         │
                    ↓                   │
           Boas-vindas (3 falas) ←──────┘   [Pular abertura]
                    ↓
           Seleção de caso → (Sr. João) → Iniciar atendimento
                    ↓
           Leito do Sr. João (4 falas)
                    ↓
           Investigação clínica (3 pistas opcionais) → Encerrar investigação
                    ↓
           Priorização (lista: o jogador dá uma prioridade a cada uma das 4 ações → Confirmar)
                    ↓  o jogo segue a ordem escolhida
                    ├── Bloco 1 ──→ Cena 1 → 1.1 → 2 (inspeção → dígito-pressão) → Concluir avaliação ─┐
                    ├── Bloco 2 ──→ intro → pedir ajuda + virar → ombro/quadril → 30º → apoios → Finalizar ┤
                    ├── Bloco 3 ──→ intro → fralda suja no lixo → sacral e virilha (Limpar → Secar → Creme) → fralda limpa ┤
                    └── Bloco 4 → aviso "ainda não migrado" → próximo da ordem ───────────────────────────┤
                    ↑──────────────────────────────────────────────────────────────────────────────────┘
                  (com os 4 feitos → aviso → volta à Tela inicial)

  Consulta "Pele negra": botão fixo na inspeção e na dígito-pressão. Abre por cima e fecha de volta,
  sem mexer no estado da cena (não é mais uma etapa do fluxo).
```

Regra-chave do Bloco 1: se ele ficou em **1º lugar** na ordem (a ação com a prioridade mais alta; empate desempata pela ordem da tela), a dígito-pressão mostra **hiperemia reativa** (a mancha branqueia) e o jogador ganha **+50** de prioridade. Se foi escolhido depois de outro bloco, a mancha **não branqueia**: LP estágio 1, evento crítico.

---

## 3. Tabela de rastreabilidade (cena do roteiro → arquivo/função)

Legenda: **R** = `js/data/…` (textos) · **VM** = `js/viewmodel/…` · **M** = `js/model/…`

| Roteiro 2.0 | ID da cena | Textos (R) | Tela (VM) | Regra (M) |
|---|---|---|---|---|
| Tela 1 · Tela inicial (botões) | `inicio` | `roteiro-abertura-menu.js → PA.roteiro.inicio` | `cenas-abertura-menu.js → registrar("inicio")` | — |
| Tela 1 · Pop-up "Sobre o jogo" | `sobre` | `PA.roteiro.sobre` | `registrar("sobre")` | — |
| Tela 1 · Balão de fala da Camila | `abertura-falas` | `PA.roteiro.abertura.falas` (3 falas) | `registrar("abertura-falas")` | — |
| Tela 2 · Seleção de caso | `selecao` | `PA.roteiro.selecao` | `registrar("selecao")` | `estado.caso` |
| Tela 3 · O leito do Sr. João (falas) | `leito` | `PA.roteiro.leito.falas` | `registrar("leito")` · `cenarios.js → leito()` | — |
| Tela 3 · Interação de avanço (pistas) | `investigacao` | `PA.roteiro.investigacao` | `registrar("investigacao")` | `estado.investigacao.vistos` |
| Tela 4 · Priorização (lista: a linha é o botão + "Iniciar procedimento"; feitas ficam indisponíveis) | `priorizacao` | `PA.roteiro.priorizacao`, `PA.roteiro.blocos` | `registrar("priorizacao")` · `seguirOrdem()` · View: `js/view/priorizacao-view.js` | `estado.js → registrarPrioridade()`, `marcarFeito()`, `todosFeitos()` |
| Bloco 1 · Cena 1 · fala de abertura | `b1-intro` | `roteiro-bloco1.js → intro` | `cenas-bloco1.js → registrar("b1-intro")` | `regras-bloco1.js → reiniciarBloco()` |
| Bloco 1 · Cena 1 · 6 pontos + Ficha Braden | `b1-braden` | `pistas`, `braden`, `ficha` | `registrar("b1-braden")` | `estado.bloco1.braden`, `fichaCompleta()` |
| Bloco 1 · Cena 1.1 · Feedback, painel de comparação, penalidades, fechamento | `b1-gabarito` | `envio`, `gabarito`, `feedbackErro`, `feedbackAcerto`, `fechamento` | `registrar("b1-gabarito")` | `corrigirBraden()` (resultado por indicador) · `enviarBraden()` (−25 por erro, só no 1º envio; selo Olhar de Águia) · teste: `tests/braden.test.js` |
| Bloco 1 · Cena 2 · Inspeção (A ombros · B calcanhares · C sacro; cada par = 1 alvo) | `b1-inspecao` | `inspecao` | `registrar("b1-inspecao")` | `estado.bloco1.inspecaoVistos` (`ombros`, `calcanhares`, `sacro`) |
| Bloco 1 · Cena 2 · Dígito-pressão (15 s, 3 esferas) + feedback A/B + humanização + spotlight | `b1-digito` | `digito` | `registrar("b1-digito")` · `tela-view.js → desenharDigito()` | `avaliarDigito()` (tempo, selo Mão Leve, resultado pela ordem) |
| Pele negra (consulta; vem do roteiro "Corrigido") | — (por cima da cena) | `peleNegra` | `jogo.js → abrirConsulta()`, `fecharConsulta()`, `painelConsulta()` | — (não muda o estado) |
| Pausa (todas as cenas do bloco) | — | `PA.roteiro.pausa` | `jogo.js → pausar()`, `painelPausa()` | `reiniciar()` |

Infraestrutura comum:

| Peça | Arquivo / função |
|---|---|
| Ir para cena, falas, pausa | `js/viewmodel/jogo.js → ir()`, `falar()`, `avancarFala()`, `descricao()` |
| Desenhar as camadas | `js/view/tela-view.js → desenhar()` |
| Caixa de diálogo e paginação | `js/view/dialogo-view.js → desenhar()`, `paginar()` |
| Escala do palco | `js/view/palco.js → ajustar()` |
| Asset ou placeholder | `js/view/assets-view.js → criar()` + `assets/manifest.js` |
| Menu do protótipo | `js/view/menu-prototipo.js → pular()`, `prepararPara()` |
| Abrir cena pelo endereço | `js/main.js` (`?cena=…`, `?placeholders=0`, `?menu=1`) |
| Close/foco na sombra da fala | `js/view/componentes.js → spotlightFrame()` (ver seção 1) |
| Testes rápidos (Model) | `node tests/braden.test.js` · `node tests/priorizacao.test.js` · `node tests/bloco2.test.js` · `node tests/bloco3.test.js` |

---

### Bloco 3 · Limpar e proteger a pele (13/12/2026, branch `feat/bloco-3`)

Fluxo: o Sr. João está sempre em decúbito lateral esquerdo a 30°. Entrada (com ou sem o Bloco 2 feito) → arrastar a fralda suja até o Lixo Infectante (fixo na tela) → higiene da **região sacral** e depois da **virilha**, cada uma com **Limpar → Secar → Creme** e o botão "Finalizar etapa" (na última etapa: "Finalizar higienização") → arrastar a fralda limpa até o Sr. João → fechamento → priorização.

| Cena do roteiro | Cena no código | Textos (`roteiro-bloco3.js`) | Regras (`regras-bloco3.js`) |
|---|---|---|---|
| Entrada (TXT-089) | `b3-intro` | `intro` · `introSemBloco2` (equipe) | `entrada()` |
| Troca de fralda | `b3-fralda` | `infoFralda`, `fraldaDescartada` | `descartarFralda()` |
| Higiene · Limpar (TXT-090 a 097) | `b3-higiene` | `materialErrado.alcool/lenco/clorexidina`, `rapido` | `aplicarMaterial()`, `esfregar()`, `passoTeclado()` |
| Higiene · Secar (TXT-098, 104) | `b3-higiene` | `dicaSecagem`, `friccao` | `secarClique()`, `friccao()` |
| Higiene · Creme (TXT-099 a 101, 103) | `b3-higiene` | `semCreme`, `peliculaAria` | `finalizarEtapa()` |
| Fralda limpa + fechamento (TXT-102, 105) | `b3-fralda-limpa` | `alivio`, `fim` | `colocarFraldaLimpa()`, `alivio()` |
| Bônus do relatório (película em spray) | — | — | `liberaPelicula()` |

**Mecânicas**
- **Limpar e Creme (esfregar):** arrastar o item da aba "Higiene e barreira" até a região e mover o ponteiro com o botão pressionado. 2.400 px de movimento (no frame 1440×810) = 100%. Acima de 2,4 px/ms é "rápido demais": não avança e mostra a TXT-097, sem desconto. Pelo teclado: escolher o item e apertar Enter na região (cada Enter = 25%). Imagem: limpeza em 4 estágios (troca em 33%, 66% e 100%), creme em 3 (50% e 100%).
- **Secar (clique):** escolher a toalha na ficha (clique) e clicar 6 vezes na região; imagem em 3 estágios. Soltar a toalha arrastada sobre a pele, ou mover a toalha com o botão pressionado, é fricção: −50 (uma vez) e a imagem mostra a escoriação.
- **Finalizar etapa:** Limpar/Secar incompletos → só uma fala (sem desconto). Creme incompleto → −50 (uma vez no bloco), TXT-103, e o jogo segue.
- **Close da higiene (13/12, 2ª rodada):** durante Limpar/Secar/Creme a tela vira um close da região (`bg_higiene_close` + imagem da região em 960×540, centro em 720×470). Somem o quarto, os móveis e o corpo inteiro; o Lixo Infectante fica pequeno no canto. Fralda suja e fralda limpa continuam na vista do leito.
- **Equipar por clique (13/12, 3ª rodada):** no Bloco 3 os itens do inventário não são arrastados (sem mãozinha). Clicar no item equipa e fecha a ficha; o ícone do item acompanha o cursor. Limpar e Creme avançam movendo o mouse **com o clique pressionado** sobre a pele (só passar por cima não conta). Equipar não fecha a ficha: com ela aberta, o close desliza para a esquerda e encolhe (820×462) para a pele e a ficha ficarem visíveis; ao fechar, volta ao centro. O ícone do item só aparece (e a seta só some) sobre a área de interação. Secar: clique; mover a toalha **pressionada** é fricção. Fralda limpa: equipar e clicar no Sr. João. A fralda suja continua sendo arrastada até o lixo.
- **Barra de etapas:** Limpeza · Secagem · Aplicação de barreira, empilhadas: a atual em cima e só a próxima embaixo, com cara de botão desativado (a última não mostra próxima). Título e etapas acompanham o close quando ele desliza com a ficha aberta; a região e o estado vão só para o leitor de tela. Sem "Em uso" embaixo do título.
- **Dock à direita (regra do jogo, 13/12):** em todos os blocos os botões interativos principais (dock) ficam à direita da tela, empilhados na vertical (V-stack), centralizados na altura e com 14 px de margem, igual ao botão Informações; no Bloco 1 a coluna da inspeção também foi para a direita.
- **Inventário:** abre só pelo botão do dock (embaixo, no centro); o dock some com a ficha aberta. Abas clicáveis. Toalha, creme e fralda limpa ficam com cadeado até a etapa de cada um; a película em spray fica sempre bloqueada (TXT-101 no leitor de tela).
- **Acessibilidade:** progresso anunciado no `aria-live` do palco ("Limpeza da região sacral: 50%"), barra de etapas com ícone + texto (feita / atual / a fazer), mãozinha de agarrar na área de esfregar e nos itens arrastáveis.

**Pontuação** (`revisao-pontuacao.md`): domínio b3 começa em 100. −25 por material errado (cada um uma vez) · −50 fricção · −50 pular o creme. Pode ficar negativo; o IAS conta no mínimo 0. Qualquer erro tira o Selo Especialista em Proteção. 100 pontos liberam a película no relatório (`liberaPelicula()`).

**Arquivos:** `js/data/roteiro-bloco3.js` · `js/model/regras-bloco3.js` · `js/viewmodel/cenas-bloco3.js` · `tests/bloco3.test.js`. Mudanças de View: área de esfregar e barra de etapas (`tela-view.js`), abas clicáveis e imagem no arraste (`inventario-view.js`).

### Bloco 2 · Reposicionamento (13/12/2026, branch `feat/bloco-2`, revisão 2)

| Cena do roteiro | Cena no código | Textos | Regras |
|---|---|---|---|
| Intro (3 falas da Camila) | `b2-intro` | `roteiro-bloco2.js → intro` | — |
| Fase A · Pedir ajuda + virar + confirmar o ângulo | `b2-virar` | `semAjuda`, `fratura`, `ajudaChegou`, `angulo15/30/90` | `regras-bloco2.js → pedirAjuda()`, `virar(lado)`, `confirmarAngulo()` |
| Fase B · Inventário (apresentação) | depois do "Finalizar reposição" a 30º | `inventarioIntro` | — |
| Fase C · Apoios (ficha do inventário, arrastar até o corpo) | `b2-apoios` | `calcanhar`, `faltaCostas`, `faltaJoelhos`, `faltaPanturrilha`, `acerto` | `colocar()`, `remover()`, `finalizar()` |
| Imagem do Sr. João conforme posição/apoios | `cenas-bloco2.js → leito()` | — | `imagemJoao()` |

**Mecânica (Maria, 13/12):**
- Sem ajuda, os dois botões de virar mostram o aviso ("Atenção" desde a 1ª fala), −5 uma vez.
- "Pedir ajuda": o colega (`per_auxiliar`) entra pela direita com animação, só nesse momento (sem animação com movimento reduzido).
- Com ajuda, cada clique em "Virar para a esquerda" troca a imagem do Sr. João: de frente → 15º → 30º → 90º. "Virar para a direita" volta um passo. De frente, virar para a direita = lado da fratura: o Sr. João aparece virado para a direita durante as falas e, no fim, volta a ficar de frente.
- Indicador de inclinação no HUD (meio transferidor com 15º, 30º e 90º, valor em texto e anunciado ao leitor de tela).
- "Finalizar reposição" confirma o ângulo: 30º segue; 15º ou 90º = −50 e o jogador ajusta de novo.
- A tela de pegada ombro/quadril e a régua de escolha **saíram**: a própria virada faz esse papel.
- Depois do "Finalizar reposição" a 30º, as falas do inventário terminam e o balão sai: o inventário **não abre sozinho**; o jogador clica em "Inventário".
- Itens certos: **costas = travesseiro** · **entre os joelhos = travesseiro** · **calcanhares = coxim de espuma** (sob a panturrilha). Os dois calcanhares são **uma área só**. Travesseiro nos calcanhares: recusado, correção da Camila, −5. Coxim em qualquer ponto fora dos calcanhares: recusado com fala da Camila, sem desconto até a Camila validar o valor (card C17).
- Apoios: título "Ajustar apoios do paciente", botão "Finalizar ajustes". Dock inferior com "Pedir ajuda" e "Inventário" (some com a ficha aberta, como no Figma). O inventário é uma **ficha à direita** (mesmo componente da Braden) com aba "Superfícies e apoios" e uma célula por item (nome; bloqueado com cadeado). Arrastar a célula até o ponto do corpo coloca o apoio; arrastar o apoio do corpo para fora tira (ou leva para outro ponto). Mãozinha de agarrar no hover. Teclado: escolher o item e depois o ponto; Enter no ponto com apoio tira o item.
- Balão de fala (vale para o jogo todo): retrato encostado no balão; pílula do nome com largura fixa (Camila e Sr. João iguais) e centralizada no retrato.

**Regras do Bloco 2** (cada erro é cobrado uma vez; qualquer erro bloqueia o Selo Mestre do Posicionamento):

| Situação | Pontos | Observação |
|---|---|---|
| Virar (qualquer lado) sem pedir ajuda | −5 | Só a fala de que o reposicionamento precisa de mais de um profissional |
| Virar para a direita estando de frente (fratura) | −50 | Erro crítico; perde também o Selo Humaniza |
| Confirmar 90º | −50 | Não é crítico |
| Confirmar 15º | −50 | Tudo que não é 30º é posicionamento incorreto |
| Travesseiro nos calcanhares | −5 | O apoio é recusado e a Camila corrige (o certo é o coxim de espuma) |
| Coxim de espuma fora dos calcanhares | 0 | Recusado com fala; desconto em validação (C17) |
| Finalizar sem apoio nas costas | −50 | O paciente rola para 90º; mesma chave do 90º (não cobra duas vezes) |
| Finalizar sem apoio entre os joelhos | −5 | Feedback tardio do Sr. João |
| Finalizar sem apoio na panturrilha | 0 | Só a fala e o Selo Mestre (pergunta 37) |

## 4. Perguntas em aberto

Modo automático: em cada dúvida escolhi a opção mais razoável, segui em frente e registrei aqui. Tudo pode ser corrigido depois.

| # | Dúvida | Escolha feita | Motivo |
|---|---|---|---|
| 1 | O roteiro 2.0 (maio) e o "Corrigido" (julho, que o código segue) divergem: dígito-pressão **3 s × 5 s**, Guideline **2023 × 2026**, nome **"Pele em Jogo"/"XXXX" × "Pele em Ação"**, boas-vindas num bloco único × 3 falas. | Mantive as falas e os valores do código (Corrigido). O tempo virou uma constante: `estado.js → CONFIG.segundosDigito = 5`. | O pedido foi reaproveitar o que funciona e não inventar falas; o "Corrigido" é o mais recente. Para usar 3 s, basta trocar um número. |
| 2 | O que é "Abertura" e o que é "Menu"? | **Abertura** = tela inicial + Sobre + boas-vindas. **Menu** = seleção de caso + leito + investigação + priorização (o roteiro chama a Tela 4 de "Menu de Priorização"). | Fecha o caminho do início até o Bloco 1 sem buracos. |
| 3 | Rótulos dos botões da tela inicial. | Do roteiro 2.0: **"Iniciar o jogo"** e **"Sobre o jogo"** (a main usava "Começar"/"Sobre"). "Sobre o jogo" foi para o **canto inferior direito**, como pede o roteiro ("canto inferior"). | O roteiro 2.0 é a referência principal, e rótulo de botão não é fala. |
| 4 | O roteiro coloca o balão de boas-vindas na própria Tela 1. | Mantive o fluxo da main: tela inicial → "Iniciar o jogo" → 3 falas (com "Pular abertura"). | O fluxo atual já funciona; mudar seria uma decisão de roteiro. |
| 5 | Blocos 2–4 e o relatório estão fora do escopo. | Escolher um deles mostra um **aviso do protótipo** (não é fala do jogo), marca o bloco como feito e volta à priorização. Com os 4 feitos, um aviso leva de volta à tela inicial. | Assim dá para testar a regra de ordem (Bloco 1 em 2º → LP estágio 1) sem fingir que os blocos existem. |
| 6 | O avatar da Camila é "personagem" (camada 2) ou "diálogo" (camada 4)? | Faz parte do **componente diálogo**, na camada 4. | Ele precisa ficar **na frente** da caixa (como na main e no Figma). Na camada 2, a caixa o cobriria. |
| 7 | Tamanho da caixa. | `1238×186 px` em `x 101 · y 600`, com 4 linhas de 22 px. | Com 3 linhas, as falas longas sobravam numa 2ª página com 2–3 palavras. Com 4, quase todas cabem numa página só. |
| 8 | A main deixava clicar atrás da fala. | Com fala aberta, o resto da tela fica **inativo** até "Continuar". Exceção: "Pular abertura". | Evita trocar de cena no meio de uma fala e deixa a navegação por teclado previsível. |
| 9 | O botão "Informações" ficava no canto inferior esquerdo, sob o avatar. | Mudei para o **canto superior direito** (`1330, 160`). | No canto inferior esquerdo ele ficava atrás do avatar e da caixa. |
| 10 | A Ficha de Braden ia até o rodapé e ficava sob a caixa. | Gaveta com **480 px de altura** (termina em y 580), com rótulo e campo lado a lado. | Nunca disputa espaço com a caixa de diálogo. |
| 11 | Os botões da priorização desciam até y 661, sob a caixa. | Subi para y 200/360, com "Escolher prioridade" em y 530. | Mesmo motivo. |
| 12 | O roteiro pede o botão **"Selecionar paciente"** dentro de cada card. | Mantive o fluxo da main: clicar no card seleciona e aparece **"Iniciar atendimento"**. | Reaproveitar o que funciona; fica anotado para decidir. |
| 13 | O botão da ficha: **"Enviar avaliação"** (main) × **"Finalizar Avaliação"** (roteiro 2.0). | Mantive "Enviar avaliação". | Igual à main; trocar é uma linha em `roteiro-bloco1.js`. |
| 14 | A dígito-pressão exige **segurar** por 5 s. Isso conflita com "sem limite de tempo obrigatório"? | Não há contagem regressiva nem tempo limite para agir. Segurar 5 s é a própria técnica ensinada. Funciona com mouse, toque, **barra de espaço** ou **Enter**. | O tempo de pressão é conteúdo pedagógico. **Pergunta para a Camila:** quer uma alternativa sem segurar (ex.: um clique que inicia a contagem)? |
| 15 | Não existe `modelo-nomeacao-assets.md`. | Criei uma proposta: `assets/modelo-nomeacao-assets.md` (prefixos `cen-`, `per-`, `obj-`, `ui-`, `ilu-`). | Necessário para a troca automática de placeholder. |
| 16 | Há imagens de protótipo em `Assets/Prot. Med/` e `Assets/prototipo-higiene/` (fora do repositório). | **Não** copiei para o repositório. | São rascunhos, não artes finais. Entram quando você exportar com os IDs do manifesto. |
| 17 | Áudio (trilha lo-fi, sons de hospital, gemido). | Não implementado (a main também não tinha). | Fora do foco (layout e arquitetura). Pendência. |
| 18 | As devolutivas de **Atividade** e **Mobilidade** não estão no roteiro (têm `*`). | Mantidas como na main, com o `*`. | Já eram propostas aprovadas para fechar lacunas. |
| 19 | "Cronômetro oculto" (Tela 3) e "Cronômetro de vulnerabilidade tecidual" (Cena 1.1) do roteiro 2.0. | Não implementados (a main também não tinha). | Dependem de regras dos Blocos 2–4. Pendência. |
| 20 | Subtítulo do título na inspeção (a main mostrava "Ombros"/"Calcanhares" conforme a contagem, de forma inconsistente). | Removido; o título fica só "Teste de dígito-pressão". | O comportamento antigo não seguia o ponto clicado. |
| 21 | Preview da Vercel protegido por login (Vercel Authentication). | Mantido como está. | Mudar a proteção é uma configuração de conta: é decisão sua. |

### Revisão de 27/11/2026 (branch `ajustes/revisao-27-11`)

Em cada dúvida abaixo a implementação seguiu a opção mais simples, e a escolha está marcada para você confirmar.

| # | Dúvida | O que ficou implementado | Para decidir |
|---|---|---|---|
| 22 | Braden: ao **reenviar** a ficha, a penalidade deve valer de novo? | A correção é refeita a cada envio; a penalidade (−25 por erro) vale só no **1º envio**. O resumo mostra a correção atual. | Hoje, reenviar só acontece pelo menu do protótipo. Se um dia houver "tentar de novo" no jogo, definir a regra de pontos. |
| 23 | Item 2b: "o botão de fazer a dígito-pressão" é a **ferramenta** da inspeção (o dock embaixo) ou a **mão de segurar** no close do sacro? | Mudei os **dois** para a esquerda: a ferramenta na inspeção (x 24, y 250) e a mão no close (x 170, y 230). | Confirmar a posição de cada um. |
| 24 | Item 2d: "quando o teste der positivo" quer dizer o teste **concluído** (15 s) ou só o resultado **"não branqueia"** (LP estágio 1)? | O spotlight abre nos **dois** resultados, durante as falas do resultado, na região do sacro (x 590, y 200, 260×260). | Se for só no "não branqueia", é uma linha em `cenas-bloco1.js`. |
| 25 | 15 s substitui de vez os 5 s ("Corrigido") e os 3 s (roteiro 2.0)? | `CONFIG.segundosDigito = 15`. As falas usam o número automaticamente. | Confirmar com a Camila (ver também a pergunta 14, sobre segurar). |
| 26 | Pele negra: em **quais cenas** o botão de consulta aparece? | Na **inspeção** e na **dígito-pressão** (avaliação da pele). | Incluir também a Escala de Braden? |
| 27 | Sem a etapa da pele negra, como o Bloco 1 termina? | Botão **"Concluir avaliação"** depois das falas do resultado (texto novo, não está no roteiro). | Confirmar o rótulo. A última fala ("Abra a ficha para entender...") continua e agora aponta para o botão de consulta. |
| 28 | Consulta: fechar com **Voltar** (G06) ou com um botão **"Fechar consulta"**? | "Fechar consulta" (+ Esc), porque o Voltar ficou reservado ao menu. | Confirmar. |
| 29 | ~~Priorização: variantes A/B/C.~~ | **Resolvida em 30/11:** volta o jeito da primeira versão (escolher uma ação e confirmar), em formato de lista, sem botões extras. | — |
| 30 | ~~Priorização A: empate.~~ | **Não se aplica mais (30/11):** uma ação por vez, sem empate. | — |
| 31 | ~~Priorização: rótulo do botão de confirmar.~~ | **Resolvida em 30/11:** "Iniciar procedimento". A lista volta depois de cada bloco; as ações feitas ficam indisponíveis. | — |
| 32 | Cores dos selos (Alta/Média/Baixa) e ícones (⬆ ➡ ⬇). | Fundos claros das cores de estado já existentes (crítico, alerta, ok) + ícone + texto. | Comparar com o DS. |
| 33 | Ao **reenviar** a priorização pelo menu do protótipo, o estado é mantido. | Para refazer, use "Reiniciar o jogo" no menu do protótipo. | — |


---

### Decisões de 13/12/2026 (Maria)

| # | Resolução |
|---|---|
| 14, 25 | Dígito-pressão fica em **15 s segurando** (sem alternativa por enquanto; P2 não muda o protótipo). |
| 19 | **Cronômetro oculto da Tela 3:** só registra quanto tempo a pessoa levou investigando (`estado.investigacao.segundos`), sem efeito no jogo. **Cronômetro de vulnerabilidade:** não existe relógio no jogo; o "tempo" é a ordem da priorização: se o Bloco 1 não for a 1ª ação, a pessoa já demorou demais e a mancha não branqueia (LP estágio 1). |
| 22 | **Resolvida:** a ficha da Braden é enviada uma vez só por caso (o código já trava); a dúvida só existia no menu do protótipo. |
| 24 | **Confirmado:** o spotlight fica na mancha durante as falas do resultado, nos dois desfechos (branqueia e não branqueia). |
| 23, 27, 28 | Mantidos como estão (ferramenta à esquerda, "Concluir avaliação", "Fechar consulta" + Esc). |
| — | Os Blocos 2–4 e o relatório **entram no escopo**; o aviso "fora do escopo" era só da implementação em etapas. |
| — | Escala Monk validada como referência de cor dos assets. |
| — | Pontuação: o valor bruto de cada domínio pode ficar negativo no Model (`penalizar` não trava mais em 0); o IAS conta no mínimo 0 por domínio. |

### Bloco 2 · perguntas novas (13/12)

| # | Dúvida | O que ficou implementado | Para decidir |
|---|---|---|---|
| 34 | Posição dos botões de virar | "Virar para a esquerda" à esquerda da tela, como no Figma | Visto de cima, a esquerda do paciente fica à direita da tela. Manter como no Figma? |
| 35 | Travesseiro e coxim de espuma valem igual? | Sim, qualquer um dos dois em qualquer ponto | Confirmar |
| 36 | Faltar o apoio nas costas conta como 90º? | Sim (−50, mesma chave do 90º) | Confirmar |
| 37 | Faltar o apoio na panturrilha perde pontos? | 0 pontos, só fala + Selo Mestre (a tabela de 24/11 não tem esse item) | Definir valor (−5?) |
| 40 | Coxim nas costas desconta? E nos joelhos vale travesseiro ou coxim? | Coxim nas costas: recusado sem desconto. Joelhos: os dois valem | Confirmar |
| 39 | A aba "Higiene e barreira" do inventário | Entrou com o Bloco 3 (abas clicáveis lá; o Bloco 2 segue com uma aba) | ✅ Feito em 13/12 |
| 38 | Imagens dos apoios | IDs propostos `joa_apoios_<costas-joelhos-panturrilha>` e `joa_lateral-esq_<15/30/90>` | Associar aos arquivos entregues (JOA-06, A14) |

### Bloco 3 · perguntas em aberto (13/12, decididas pela equipe na implementação)

| # | Dúvida | O que ficou implementado | Para decidir |
|---|---|---|---|
| 41 | A etapa avança sozinha ao chegar a 100%? | Não: chega a 100%, anuncia e espera "Finalizar etapa" | Confirmar |
| 42 | Quanto movimento limpa a região e qual é o "rápido demais"? | 2.400 px para 100%; limite de 2,4 px/ms (valor do legado) | Ajustar no teste de usabilidade |
| 43 | Quantos cliques secam a região? | 6 cliques (as 6 áreas úmidas do legado) | Confirmar |
| 44 | Mover a toalha com o botão pressionado conta como fricção? | Sim, além de soltar a toalha arrastada sobre a pele | Confirmar |
| 45 | Pular o creme nas duas regiões | −50 uma vez; a TXT-103 aparece nas duas vezes; sem creme em alguma região não há TXT-102 | Confirmar |
| 46 | A TXT-105 ("barreira aplicada") aparece mesmo sem o creme? | Sim, como no legado e no pedido | Trocar a fala quando o creme foi pulado? |
| 47 | Item de outra etapa (ex.: creme na limpeza, travesseiro) | Recusado sem desconto, com fala da equipe dizendo o item certo | Confirmar |
| 48 | Toalha e creme destravados depois da sacral | Ficam liberados na virilha desde a limpeza (ficaram "alcançados") | Travar de novo a cada região? |
| 49 | Close da região | Os assets A18–A20 viram closes 16:9 (960×540) da região, um fundo `bg_higiene_close` atrás | Confirmar enquadramento com a Yasmin; vale um zoom animado entre o leito e o close? |
| 50 | Clorexidina aumentava a dor no legado | Não migrado (não há medidor de dor nesta versão) | Confirmar se volta |
| 51 | Fricção no legado também tirava o Selo Mão Precisa | Só tira o Selo Especialista em Proteção, como no pedido | Confirmar |
| 52 | Ao terminar a sacral, sem "Finalizar etapa" extra | Creme da sacral → "Finalizar etapa" já leva para a virilha | — |

## 5. Pendências

- Roteiro 2.0 × "Corrigido": confirmar com a Camila (pergunta 1).
- Migrar o Bloco 4 e o relatório para a nova arquitetura (Blocos 2 e 3 migrados em 13/12). O relatório deve usar `PA.regrasBloco3.liberaPelicula()`.
- Artes finais: exportar com os IDs de `assets/manifest.js`.
- Áudio e cronômetros do roteiro 2.0.

## Regra · Entrada e saída do balão de fala (01/12/2026)
- O **primeiro** balão de uma sequência de falas **sobe** da base do palco (só quando não havia balão antes).
- O **último** balão de uma sequência **desce** e sai pela base, em qualquer cena (mesmo que a cena seguinte seja outra).
- Só movimento, sem fade, 0,25 s. Balão e retrato andam juntos; a sombra da fala apenas aparece e some.
- Depois de uma transição bola, a cena mostra 1 s só o cenário antes do balão subir.
- Com `prefers-reduced-motion`: sem animação.
- Implementação: `js/view/tela-view.js` (classes `entrando` / `saindo`) e `css/components.css`.

### Textos da equipe ainda sem validação clínica (13/12)
O asterisco no fim das falas foi retirado do jogo; no código cada uma tem o comentário `/* VALIDAR: ... */` (não aparece na interface). Estas falas são propostas da equipe e seguem para validação:
- Bloco 1: devolutivas de erro de **Atividade** e **Mobilidade** na Braden (C01, C02).
- Bloco 2: `angulo15`, `angulo30`, `coximFora`, `faltaCostas`, `faltaPanturrilha`, `fim` (`js/data/roteiro-bloco2.js`).
- Bloco 3: `introSemBloco2`, `infoFralda`, `lixoSemFralda`, `fraldaDescartada`, `info`, `outroItem`, `selecioneItem`, `friccao` (adaptado da TXT-104), `incompleto`, `proxima`, `travadoAria`, `joaoAria` (`js/data/roteiro-bloco3.js`).

### Bloco 4 na nova arquitetura (13/12)
Rastreabilidade: roteiro → `js/data/roteiro-bloco4.js` (TXT-107 a 129) · regras → `js/model/regras-bloco4.js` · cenas → `js/viewmodel/cenas-bloco4.js` · testes → `tests/bloco4.test.js`.

| Cena | Decisão (Maria, 13/12) | Pontos |
|---|---|---|
| `b4-prato` | Prato com 3 áreas (retângulo em cima = carne; quadrados embaixo = purê e gelatina). Observar as 3 é obrigatório e não pontua. Ficha sem porcentagem: excelente, adequada, insuficiente (certa). | errar: −25 |
| `b4-escuta` | Escuta ativa opcional (decisão de 24/11). | pular: −25 |
| `b4-conduta` | 3 condutas; a certa fica no meio para a ordem não revelar a resposta. "Próximo Plantão" e "Enfatizar Meta" tiram o Selo Humaniza. | −50 cada |
| `b4-cabeceira` | Régua de ângulo (mesmo componente do Bloco 2, com origem horizontal), 0º a 60º de 15 em 15. A régua não destaca a faixa segura. | água abaixo de 30º: −25, **erro crítico** |
| `b4-equipe` | Ramal → "Encaminhar o caso para a Equipe Multiprofissional". | — |
| Pré-requisito | O Sr. João está consciente o tempo todo (a investigação clínica no início do caso mostra isso). O Bloco 4 pode vir antes do Bloco 1, sem bloqueio. | — |
| Filantropo | +150 em "Estimular e Ajudar" e +150 na hidratação segura, guardados em `estado.filantropo`. Não entram no IAS nem no relatório (pode ser retirado depois). | fora do IAS |

**Perguntas em aberto (Bloco 4):**
- Faixa segura da cabeceira: o código usa ≥ 30º (valor do `legado/`). Validar com a Camila os ângulos e se 60º também é aceito.
- Pistas das 3 áreas do prato: adaptadas dos 4 quadrantes do roteiro. Validar o texto.

**Textos da equipe ainda sem validação clínica (Bloco 4):** `infoBandeja`, `infoPrato`, `areas.*.pista` (adaptadas), `observeAntes`, `infoEscuta`, `semEscuta`, `infoCabeceira`, `infoRamal` (`js/data/roteiro-bloco4.js`).

**Assets novos (placeholders):** `obj_prato_vista-cima`, `joa_cabeceira_0`, `_15`, `_30`, `_45`, `_60`.

## Tela Final — Relatório de desempenho clínico (13/12/2026)
Fluxo: os 4 blocos feitos → `priorizacao` → `relatorio-abertura` (fala TXT-130 + TXT-131/132 se o bônus foi liberado) → `relatorio`.

| Peça | Arquivo | O que faz |
|---|---|---|
| Textos | `js/data/roteiro-relatorio.js` | TXT-130 a TXT-139; rótulos novos marcados VALIDAR |
| Regras (só leitura) | `js/model/regras-relatorio.js` | domínios, selos, bônus, desfecho, revisão |
| Cena | `js/viewmodel/cenas-relatorio.js` | monta `d.relatorio` |
| Desenho | `js/view/relatorio-view.js` + `.rel*` em `css/components.css` | segue o Figma "Relatório/ Finalização/ Resultados": aba "Desempenho do plantão", "Você tirou", linhas dos domínios, cartão "Parabéns!", "Voltar para o menu" |
| Assets | `assets/manifest.js` | `fin_selo_<nome>_conquistado|bloqueado`, `fin_bonus_<item>_desbloqueado|bloqueado` (IDs propostos) |
| Testes | `tests/relatorio.test.js` | `node tests/relatorio.test.js` |

Regras usadas:
- Desfecho **excelente** se IAS ≥ 360 **e** nenhum erro crítico; senão, **inadequado**. ⏳ limiar a confirmar (C13). Constante `LIMIAR_EXCELENTE`.
- **Olhar de Águia** = abriu as 3 pistas da Tela 3 (bandeja, fralda, régua). Errar a Braden não tira mais o selo (decisão de 24/11). ⏳ confirmar com a Camila.
- Bônus: Colchão = Bloco 2 com 100 e sem erros; Película = Bloco 3 com 100 e sem erros.
- Revisão: `historicoErros` na ordem em que aconteceu. O erro da Braden agora diz o que a pessoa marcou e o correto.
- Pontos Filantropo continuam fora do relatório (decisão de 13/12).

Atalho de teste: `index.html?cena=relatorio` (ou menu do protótipo → Relatório final). Se a partida não terminou, entra uma partida de exemplo com 2 pistas vistas e 2 erros leves.

Acessibilidade: o foco vai para o título ao abrir; a revisão rola pelo teclado (Tab até a lista + setas); selos e bônus dizem "conquistado"/"bloqueado" em texto; domínio negativo em vermelho **e** com o número escrito.

Diferenças em relação ao Figma (13/12): entram no mesmo painel a **Revisão da partida** (abaixo dos domínios), o **desfecho do Sr. João** e os **5 selos** (no cartão da direita), por causa das decisões C10/C13 e dos selos, que são posteriores ao protótipo. O Figma tem só o texto de desbloqueio da película; o do colchão é texto da equipe (VALIDAR).
