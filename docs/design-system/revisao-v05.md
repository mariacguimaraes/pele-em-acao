# Revisão do Design System — v0.5 (15/12/2026)

Branch: `feat/design-system-v05` (a partir da main 1925c59, que é o que está em produção na Vercel).
Preview da página do DS: `/design-system.html` na prévia da Vercel desta branch.

**Comparação feita:** o preview isolado dos componentes (artefato de 15/12) contra o site publicado. Abri 12 telas em 1280×720, 1920×1080 e 1024×768 e cruzei com os assets entregues no Drive (pasta Assets).

## 1. O que mudou nesta branch (identidade v2 dos botões, Felipe, 14/12)

| O quê | Antes (main) | Agora (v0.5) | Arquivo |
|---|---|---|---|
| Contorno dos botões 3D | não tinha | 2 px #002928 em volta de face + base (5/176 do asset) | tokens.css `--btn3d-contorno-largura`, components.css |
| Base do botão laranja | laranja #A34400 | verde-água #008E81, igual ao bege (como no Button_02 v2) | components.css |
| Altura da base | 6 px | 7 px; pressionado 2 px | tokens.css |
| Avançar do diálogo, seta do corredor, dock | base laranja, sem contorno | base verde-água + contorno | components.css |
| Lista da Priorização | retângulo branco plano com borda azul | botão secundário bege 3D; selecionado = laranja | components.css `.prior-acao` |
| Revela bege (hover) | sem contorno | com contorno | components.css |
| Cores de papel | soltas no bloco "TESTE 14/12" | tokens `--papel*` no tokens.css | tokens.css |
| Inter 800 | não carregada (o navegador simulava o negrito) | carregada | index.html |

Contraste: os textos dos botões continuam iguais (laranja #6B2B00 4,8:1; bege #002928). O contorno escuro melhora a borda do controle sobre fundos claros.

## 2. Onde pode quebrar (visto no site publicado)

| Prioridade | Problema | Tela | Motivo | Sugestão |
|---|---|---|---|---|
| Alta | Instrução de 2 linhas espremida no banner de status | Intervenção direta (B4 conduta) | O banner tem 86 px de altura e o texto quebra em 2 linhas de 22 px | Encurtar o texto ou deixar o banner crescer (min-height com asset em 9-slice) |
| Alta | O CSS sobrescreve as mesmas classes várias vezes | todas | `.inv-item` aparece em 4 lugares, `.braden.inventario` em 2 (tamanhos diferentes), `.digito` em 2; há 12 `!important` e 5 blocos "TESTE 14/12" | Fundir os blocos TESTE nas regras originais (próxima etapa, por tela, com teste visual) |
| Média | "Selecione o caso clínico" usa uma pílula branca antiga | Seleção de caso | Não usa o banner novo (`ui_banner_titulo`) | Trocar pelo banner, como nas outras telas |
| Média | Botão Voltar azul-300 com ícone branco | Seleção, Sobre | Contraste abaixo de 3:1 e fora da família 3D | Fazer como botão redondo bege 3D (igual ao pause) |
| Média | "Encerrar investigação" (revela bege) fica só texto sobre o cenário | Investigação | O contraste em repouso depende da arte do fundo | Contorno branco no texto (como no dock) ou mostrar o bege sempre |
| Média | Seta amarela triangular da seleção de caso | Seleção | Visual diferente da seta 3D do corredor | Usar `.seta-corredor` |
| Baixa | Placeholder cinza da cabeceira | B4 cabeceira | Asset não entregue | Pedir à Yasmin ou manter o placeholder |
| Baixa | `.primario` e `.destaque` são idênticos | todas | Duas classes para o mesmo botão | Ficar só com `.primario` |
| Baixa | `.branco` é bege | todas | O nome confunde | Renomear para `.secundario` |

Responsividade: o palco escala inteiro (1440×810) e aparecem tarjas em 4:3 (1024×768). Não vi elemento cortado nas três janelas testadas.

## 3. Assets entregues que ainda não estão no site
- `Button_01/02_Default/Pressed` (v1 e v2): servem como referência visual. O site desenha os botões em CSS para manter texto vivo e acessível. Cópia em `docs/design-system/ref/`.
- `fin_selo_*` em duas pastas do Drive (com e sem moldura). **Pergunta em aberto:** qual versão vai para o jogo? O site usa uma só.
- `inv_item_copo`, `inv_item_bandeja`, `inv_item_lenco-umedecido`, `inv_item_clorexidina`, `inv_item_toalha` e `inv_item_pelicula-spray` já estão no repositório.

## 4. Como testar
1. Abrir a prévia da Vercel desta branch e entrar em `/design-system.html`.
2. Pelo menu do protótipo (M), passar por: Tela inicial, Seleção, Priorização, B1 Braden, B4 conduta, Pausa e Relatório.
3. Conferir: contorno escuro nos botões, base verde-água no laranja, lista da Priorização em bege 3D.
