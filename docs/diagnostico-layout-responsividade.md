# Diagnóstico de layout e responsividade — primeira leva

Data: 26/11/2026 · Branch analisada: `feat/reestrutura-abertura-menu-bloco1` (preview da Vercel)
Escopo: só layout e responsividade. Nenhuma regra, texto ou pontuação foi alterada.
Método: em cada tamanho de janela, passamos por todas as cenas da Abertura, do Menu e do Bloco 1 (pelo menu do protótipo) e medimos o tamanho real, na tela, de cada botão, campo e hotspot clicável.

## Como o palco escala hoje

O palco é como um frame do Figma com "Scale" e proporção travada: `js/view/palco.js` calcula **uma** escala (a menor entre largura e altura), centraliza o palco 1440×810 e tudo cresce ou encolhe junto. Fora dele ficam faixas na cor `--cor-entorno`.

**Já está certo**
- Cenário, personagens, hotspots, HUD, diálogo e painéis moram dentro do palco, em camadas, com posições do Figma.
- Foco visível, navegação por teclado e `prefers-reduced-motion` funcionam.

**Fora do palco (px da janela)**
- **Barra do protótipo** (embaixo): 42px fixos; 66px em tela em pé, porque o texto quebra. Faz parte da grade da página, então **rouba altura do palco**.
- **Menu do protótipo**: 340px de largura fixa (18% da janela em 1920; 40% no celular).
- **Borda de 8px** na esquerda que abre o menu: só funciona com mouse (hover).

**Ainda não existe**
- Variável CSS `--escala` (a escala só existe no JavaScript).
- Tela de aviso "Aumente a janela" / "Gire o aparelho".
- Modo toque.
- `localStorage` (preferências não são salvas).
- **Menu de configurações do jogo**: hoje só há o painel de Pausa ("Continuar" e "Voltar ao menu").

## Medidas por tamanho de tela

"Texto do diálogo" = tamanho real na tela (no Figma, 22px). "Menor alvo" = menor botão/campo clicável medido na tela.

| Tela | Escala | Palco real | Texto do diálogo | Menor alvo |
|---|---|---|---|---|
| 1920×1080 | 1,28 | 1845×1038 | 28px | 45px ✅ |
| 1536×864 | 1,02 | 1461×822 | 22px | 36px (campos da Braden) |
| 1440×900 | 1,00 | 1440×810 | 22px | 35px (campos da Braden) |
| 1366×1024 (iPad Pro deitado) | 0,95 | 1366×768 | 21px | 33px |
| 1366×768 | 0,90 | 1291×726 ⚠️ faixas laterais por causa da barra | 20px | 31px |
| 1280×720 | 0,84 | 1205×678 | 18px | 29px |
| 1180×820 (iPad Air deitado) | 0,82 | 1180×664 | 18px | 29px |
| 1024×768 (iPad deitado) | 0,71 | 1024×576 | 16px | 25px |
| 1024×576 (mínimo) | 0,66 | 949×534 | 14,5px | 23px |
| 932×430 (celular deitado) | 0,48 | 690×388 | 10,5px ❌ | 17px ❌ |
| 844×390 (celular deitado) | 0,43 | 619×348 | 9,5px ❌ | 15px ❌ |

Conta útil para o modo toque: para um alvo ter 44px reais, ele precisa medir **44 ÷ escala** no Figma — 67px no tamanho mínimo e 102px no celular.

## Problemas encontrados

| Elemento | Tela | Problema | Quebra em | Correção proposta |
|---|---|---|---|---|
| Barra do protótipo | Todas | Ocupa 42px de altura e encolhe o palco (em 1366×768 aparecem faixas laterais) | Todos; em pé vira 66px | Flutuar por cima, sem roubar altura, e poder ser recolhida |
| Menu do protótipo | Todas | 340px fixos, em px da janela | ≤ 932px de largura (36–40% da tela) | Largura `min(340px, 80vw)` |
| Borda que abre o menu | Toque | Depende de hover; no iPad briga com o gesto de borda | Qualquer tela de toque | Mantém no mouse; no toque abre só pelo botão da barra |
| Escala | Todas | Só no JS; o CSS não tem `--escala` | — | `palco.js` grava `--escala` no `:root`, num lugar só |
| Campos da Braden (6 seletores) | Bloco 1 · Ficha | 35px no Figma, < 44px em quase todas as telas | ≤ 1536×864 | Modo toque: linhas mais altas dentro da ficha (cabe até ~70px). No celular não chega a 44px (decisão 4) |
| Minimizar / Enviar avaliação | Bloco 1 · Ficha | 48px no Figma | ≤ 1366×768 | Modo toque: área de clique invisível maior |
| Continuar (diálogo) | Todas | 52px no Figma | ≤ 1280×720 | Área de clique invisível maior |
| Sobre, Pular, Encerrar, Ciente | Abertura e Bloco 1 | Botões de 50–56px no Figma | ≤ 1280×720 | Área de clique invisível maior |
| Hotspots (pistas e inspeção) | Leito e Inspeção | 70–90px no Figma | ≤ 932×430 | Área de clique invisível maior; conferir sobreposição de pistas vizinhas |
| Pausar / Voltar / Informações | HUD | 100px no Figma | ≤ 844×390 | Área de clique invisível maior |
| Texto do diálogo | Todas | 22px no Figma, ilegível no celular | < 14px reais em ≤ 932×430 | Modo toque e "Texto maior": fonte cresce dentro da caixa fixa; a paginação cria mais páginas |
| Textos pequenos (14px) | HUD e Ficha | Ficam entre 6 e 9px reais | ≤ 1024×576 | Entram no "Texto maior" |
| Anel de foco (4px) | Todas | Escala junto: 1,7px no celular | ≤ 932×430 | Espessura `4px ÷ escala` (sempre 4px reais) |
| Dígito-pressão (segurar) | Toque | Segurar o dedo pode abrir seleção/lupa do sistema | Celular e iPad | `touch-action: none` e `user-select: none` |
| Hover (cards, botões, hotspots) | Toque | Sem bloqueio: hotspot pulsa sozinho, selecionado tem estado próprio | — | Hover só em `@media (hover: hover)` para não "grudar" no toque |
| Tela em pé | Celular e iPad em pé | Palco minúsculo (escala ~0,27) | Qualquer tela em pé | Aviso "Gire o aparelho" |
| Botão escuro redondo à direita | Só no preview | Barra de ferramentas da Vercel cobre o palco no celular | Preview | Não é do jogo; some em produção |

## Decisões em aberto (responder antes da etapa 2)

1. **Não existe menu de configurações do jogo.** Recomendação: reaproveitar o **painel de Pausa** com uma seção "Ajustes" (Modo toque e Texto maior). A tela inicial não tem pausa: colocar também um botão "Ajustes" lá?
2. **O mínimo de 1024×576 bloquearia os celulares** (844×390 e 932×430 são menores). Recomendação: "Aumente a janela" vale para mouse; com toque, deitado, o jogo libera.
3. **Barra do protótipo**: pode flutuar por cima do palco e ser recolhida, para o jogo ganhar a altura toda?
4. **44px no celular sem mudar o layout**: em botões e hotspots, aumenta-se só a área de clique (invisível). Nos 6 campos da Braden não cabe (precisariam de 102px no Figma cada). A ficha pode ganhar rolagem interna só no modo toque do celular?
