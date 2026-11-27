# Lista de ajustes — Pele em Ação (web)

Cada leva de ajustes entra neste arquivo, com um ID por item.
**Status:** Feito · Parcial (funciona, com ressalva) · Bloqueado (não deu para fazer + motivo) · A fazer.
Cada ajuste tem um commit próprio que começa pelo ID (ex.: `G02: botão Pular vira terciário`).

---

## Leva 1 — Abertura, Menu e Bloco 1

Branch: `feat/ajustes-leva1` (criada a partir de `feat/reestrutura-abertura-menu-bloco1`) · Início: 27/11/2026.

### Ajustes globais (componentes do sistema)

| ID | Ajuste | Status |
|---|---|---|
| G01 | Manifesto de assets: IDs no padrão `familia_objeto_variacao_estado` (ex.: `cen-quarto-abertura` → `bg_quarto`). | Parcial: todos os IDs renomeados; as famílias além de `bg` são proposta (o modelo pedido não existia no repo) |
| G02 | Botão "Pular": vira botão terciário (opacidade reduzida no padrão; cor normal no hover e no foco do teclado). | Feito |
| G03 | Balão de fala: retrato → etiqueta com o nome (sobre a borda superior, à esquerda) → caixa branca arredondada, texto à esquerda, botão de avançar (quadrado laranja com seta) no canto inferior direito. Tamanho e posição fixos. | Feito |
| G04 | Sombra da fala: camada de escurecimento entre a cena e o balão; texto do balão com contraste ≥ 4,5:1. | Feito |
| G05 | Variante "status" do balão: sem retrato e sem nome, texto centralizado, mantém o botão de avançar (`tipo: "fala" \| "status"`). | Feito |
| G06 | Botão Voltar: componente único (círculo + seta curva + base mais escura). Padrão 50% de opacidade; hover e foco 100%. Tokens provisórios. `aria-label="Voltar"`. | Parcial: componente pronto; as cores provisórias não atingem 3:1 para o ícone (ver perguntas) |
| G07 | Menu de pausa: Continuar, Controles, Configurações, Sair para o menu (empilhados). "Controles" lista os comandos de teclado e mouse. | Feito |
| G08 | Configurações: tela-componente aberta pela tela inicial e pela pausa (título, Voltar e aviso "Em breve: mapeamento de botões e configurações gerais"). | Feito |

### Ajustes do bloco

| ID | Ajuste | Status |
|---|---|---|
| L1-01 | Tela inicial: "Iniciar o jogo", "Sobre o jogo" e "Configurações". | Feito |
| L1-02 | Sobre o jogo: sem "Fechar"; Voltar (G06) à esquerda; título centralizado. | Feito |
| L1-03 | Créditos no Sobre: rolagem vertical automática e lenta quando o texto passa da área visível; pausa com mouse em cima ou foco; aceita rolagem manual; desligada com `prefers-reduced-motion`. | Parcial: rolagem pronta; os créditos têm nomes "[a confirmar]" |
| L1-04 | Seleção de caso (layout novo): corredor com a porta aberta do Sr. João, seta laranja para o próximo quarto, título em pílula branca, painel de características com ícones, "Iniciar atendimento" e Voltar (G06). Dados dos casos num arquivo de dados. | Feito (assets com placeholder) |
| L1-05 | Corredor com parallax: quartos lado a lado; arrastar, clicar na seta ou usar ← → leva ao próximo quarto; 2º quarto com porta fechada e "Caso disponível em breve"; seta de voltar a partir do 2º quarto; sem parallax com `prefers-reduced-motion`; quarto anunciado com `aria-live`. | Feito (assets com placeholder e IDs propostos) |

### Acessibilidade (vale para tudo)
Tudo jogável só com teclado e com foco visível; nada transmitido só por cor; rótulos para leitor de tela; legível com zoom de 200%; respeitar `prefers-reduced-motion`.

| Critério | Status |
|---|---|
| Só teclado + foco visível | Feito: fluxo da tela inicial à priorização testado só com o foco do teclado; ← → no corredor; anel de foco azul em todos os botões novos |
| Nada só por cor | Feito: caso bloqueado tem texto "Caso disponível em breve" e cadeado; tons do balão têm rótulo |
| Rótulos para leitor de tela | Feito: `aria-label` no Voltar, no avançar e nas setas; quarto anunciado com `aria-live` |
| Zoom de 200% | Parcial: o texto continua legível, mas **não aumenta**, porque o palco 1440×810 escala para caber na janela (decisão da branch base). Pergunta em aberto abaixo |
| `prefers-reduced-motion` | Feito: sem parallax, sem rolagem automática, transições em 0 ms |

### Perguntas em aberto
Cada item abaixo foi resolvido com uma proposta, para o trabalho não parar. Basta confirmar ou corrigir.

**Geral · Zoom de 200%**
- O palco escala inteiro para caber na janela, então o zoom do navegador não aumenta o texto (só a barra do protótipo cresce). Para atender o zoom de verdade, uma opção é uma configuração "Tamanho do texto" dentro do jogo, que cabe na tela de Configurações (G08). Confirmar se entra numa próxima leva.

**G01 · Nomes dos assets**
- O arquivo `docs/modelo-nomeacao-assets.md` com o padrão `familia_objeto_variacao_estado` **não existia** no repositório (só `assets/modelo-nomeacao-assets.md`, com o padrão antigo `cen-quarto-cima`). Proposta aplicada: movi o arquivo para `docs/`, reescrevi com o padrão novo e renomeei todos os IDs derivando do exemplo `bg_quarto`. Confirmar as famílias `per`, `obj`, `ui`, `ico`, `ilu` e os nomes da tabela de troca.
- `per-camila-avatar` virou `per_camila_retrato` (o G03 chama a imagem de "retrato"). `obj-lixo` virou `obj_lixeira`. Confirmar.

**G03 · Balão de fala**
- O retrato agora fica **acima** da caixa (antes ficava ao lado do texto). Para não cobrir a tabela do gabarito (Bloco 1, Cena 1.1), o painel do gabarito foi deslocado para a direita (x 350, largura 1040). Confirmar se o retrato deve ter outro tamanho (hoje 190×228).
- Cor da etiqueta: proposta laranja de ação com texto escuro (5,6:1). A seta branca do botão de avançar no laranja tem 3,0:1 (mínimo para ícones). Confirmar com o DS.

**G04 · Sombra da fala**
- Proposta: sombra preta a 45% (`--cor-sombra-fala`). Ela fica **abaixo** de quem precisa continuar visível durante a fala: o botão "Pular abertura" e o painel do gabarito (que a fala da Camila comenta). Na pausa ela também fica abaixo, porque a pausa já tem véu próprio. Confirmar a opacidade e essas exceções.
- Contraste do texto do balão: preto `#1c1d1f` no branco = 16:1; etiqueta = 5,6:1.

**G05 · Variante status**
- Quem usa a variante status hoje: o narrador (pistas do leito e da Escala de Braden) e os avisos do protótipo (que perderam a etiqueta "Aviso do protótipo"). Confirmar se os avisos do protótipo devem continuar como status.

**G06 · Botão Voltar**
- **Contraste:** a seta branca no `#87C1C0` tem **2,0:1**, abaixo do mínimo de 3:1 para ícones (WCAG 1.4.11), e no estado padrão (50% de opacidade) fica ainda mais fraca. Mantive as cores pedidas como tokens provisórios. Sugestão para comparar com o DS: escurecer o fundo (ex.: `#3F7F80` dá 4,6:1 com branco) ou usar a seta em `#1C1D1F`.
- O Voltar substituiu o antigo botão "↩" em todas as telas (leito, investigação, priorização, seleção de caso, Sobre, Controles e Configurações). O botão de pausa (❚❚) continua igual.

**L1-01 · Tela inicial**
- Proposta de layout: os três botões empilhados no centro, abaixo do logo ("Iniciar o jogo" em destaque; "Sobre o jogo" e "Configurações" brancos). Antes, "Sobre o jogo" ficava no canto inferior direito. Confirmar a posição.

**L1-03 · Créditos**
- O roteiro não tem a lista de créditos. Proposta: uma seção "Créditos" no fim do Sobre, com **"[a confirmar]"** em "Orientação" e em "Design, ilustração e desenvolvimento". Os textos ficam em `js/data/roteiro-abertura-menu.js` (`PA.roteiro.sobre.creditos`). Preciso dos nomes certos.
- Velocidade proposta: 18 px/s, 2 s de espera antes de começar, 3 s parada no fim e recomeça do topo. Depois de uma rolagem manual, a automática volta 2,5 s depois, de onde a pessoa parou.
- De quebra: com um painel modal aberto (Sobre, Configurações), os botões que ficam atrás do véu não recebem mais foco do teclado (na base, o foco caía em "Iniciar o jogo", atrás do painel).

**L1-04 · Seleção de caso**
- Os dados dos casos saíram do roteiro e foram para `js/data/casos.js` (nome, características com ícone, porta aberta/fechada, disponível ou não). Os textos da tela continuam em `js/data/roteiro-abertura-menu.js`.
- Os cards antigos (com `ui_miniatura_joao` e `ui_miniatura_bloqueado`) saíram do jogo e do manifesto. Confirmar se essas miniaturas ainda serão usadas em outro lugar.
- O painel mostra o nome do caso ("Sr. João") acima das características. No 2º quarto aparece "Quarto 2", porque a paciente ainda não tem nome no roteiro. Confirmar.
- "Iniciar atendimento" usa uma variante nova, **primário laranja** (fundo `--cor-acao`, texto escuro, base mais escura `--cor-acao-base`). Desativado: cinza, com o aviso "Caso disponível em breve" ligado ao botão para o leitor de tela (não depende só da cor).
- A seta grande é laranja com contorno escuro, para ter contraste em qualquer fundo.

**L1-05 · Corredor com parallax**
- **IDs propostos para o corredor** (todos com placeholder). A correspondência com as referências antigas é um palpite, confirmar:

  | ID proposto | Referência antiga | O que é |
  |---|---|---|
  | `bg_corredor` | CEN-11 | parede/fundo do corredor (camada que anda mais devagar). Largura: 1440 + 720 px por quarto extra (2160 px com 2 quartos) |
  | `obj_porta_quarto_aberta` | CEN-09-1 | porta aberta do quarto do Sr. João |
  | `per_joao_leito` | CEN-09-1 | Sr. João no leito, visto pela porta |
  | `obj_porta_quarto_fechada` | CEN-09-2 | porta fechada com janela opaca |
  | `per_paciente2_leito` | A04 | a outra paciente, vista pela janela opaca |
  | `obj_corredor_pilar` | — (novo) | pilar em primeiro plano, a camada mais rápida do parallax |
  | `ico_caso_idade`, `ico_caso_cirurgia`, `ico_caso_alimentacao`, `ico_caso_hipoativo` | — (novos) | ícones do painel do caso |
- Velocidades propostas: fundo 0,5 · portas 1 · primeiro plano 1,4. Troca de quarto em 650 ms. Arrasto: passou de 120 px, troca de quarto; menos que isso, volta ao lugar. Nas pontas o corredor "resiste" (anda 1/3).
- A janela opaca da porta fechada é um efeito de vidro fosco feito em CSS sobre a imagem da paciente. Se a arte final já vier com a janela opaca, dá para tirar.


### Como testar (Leva 1)
Abra `index.html?cena=<id>` para ir direto à tela. A tecla **M** abre o menu do protótipo.

| ID | Como testar |
|---|---|
| G01 | Os rótulos dos placeholders mostram os nomes novos (ex.: `bg_quarto`). Tabela de troca em `docs/modelo-nomeacao-assets.md`. |
| G02 | `?cena=abertura-falas`: "Pular abertura" aparece discreto; passe o mouse ou chegue com Tab e ele fica nítido. |
| G03 | `?cena=leito`: retrato em cima, etiqueta laranja com o nome sobre a borda, botão laranja com seta no canto. |
| G04 | Qualquer fala: a cena atrás escurece. No `?cena=abertura-falas` o "Pular" continua claro e clicável. |
| G05 | `?cena=investigacao` → clique numa pista: balão sem retrato e sem nome, texto centralizado. |
| G06 | Leito, seleção, Sobre: o Voltar fica a 50% e vai a 100% no hover ou no Tab. |
| G07 | `?cena=b1-intro` → ❚❚: quatro botões empilhados; "Controles" lista os comandos e o Voltar devolve à pausa. |
| G08 | Tela inicial → Configurações, e Pausa → Configurações: mesmo painel, com Voltar e o aviso "Em breve". |
| L1-01 | `?cena=inicio`: três botões. |
| L1-02 | `?cena=sobre`: sem "Fechar", Voltar à esquerda, título centralizado. O Voltar devolve o foco a "Sobre o jogo". |
| L1-03 | `?cena=sobre`: espere 2 s e o texto desce sozinho; pare com o mouse em cima ou com o Tab no texto; role com a roda. Com "Reduzir movimento" ligado no sistema, nada se mexe sozinho. |
| L1-04 | `?cena=selecao`: corredor, seta laranja, pílula com o título, painel com quatro características e "Iniciar atendimento" (leva ao leito). |
| L1-05 | Na seleção: clique na seta, arraste o corredor para o lado ou use → e ←. O 2º quarto tem porta fechada, "Caso disponível em breve" e o botão desativado; aparece a seta de voltar. Com leitor de tela, o quarto é anunciado. Com "Reduzir movimento", a troca é instantânea. |

Capturas antes/depois (1280 e 1920 px): [`docs/comparativo-leva1/`](comparativo-leva1/).
