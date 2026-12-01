# Modelo de nomeação de assets

> Atualizado na Leva 1 (G01). O padrão `familia_objeto_variacao_estado` e o exemplo `bg_quarto` vieram do pedido da designer.
> As **famílias** abaixo (exceto `bg`) e os nomes derivados são **propostas**: ver "Perguntas em aberto" em `docs/lista-de-ajustes.md`.

## Regra

```
familia_objeto[_variacao][_estado].<extensão>
```

- tudo em **minúsculas**, sem acento, partes separadas por **sublinhado** (`_`);
- `familia` e `objeto` são obrigatórios; `variacao` e `estado` só quando existem;
- o nome do arquivo (sem a extensão) é o **ID** usado em `assets/manifest.js`;
- a camada do Figma deve ter o mesmo nome do ID, para a exportação já sair certa.

| Família | Tipo | Pasta | Exemplo |
|---|---|---|---|
| `bg` | cenário/fundo (camada 1, ocupa o palco todo) | `assets/img/cenarios/` | `bg_quarto.png`, `bg_corredor.png` |
| `per` | personagem (retrato, corpo inteiro, no leito) | `assets/img/personagens/` | `per_camila_retrato.png` |
| `obj` | objeto do cenário | `assets/img/objetos/` | `obj_porta_quarto_aberta.png` |
| `ui` | peça de interface (logo, miniatura) | `assets/img/ui/` | `ui_logo.png` |
| `ico` | ícone pequeno de interface | `assets/img/ui/` | `ico_caso_idade.png` |
| `ilu` | ilustração de painel informativo | `assets/img/ilustracoes/` | `ilu_pele_negra_comparativo.png` |

Exemplos de **variação** e **estado**: `obj_porta_quarto_aberta` (variação = quarto, estado = aberta), `obj_sacro_mancha_branqueia` (estado = branqueia).

## Tabela de troca (nome antigo → novo)

| Antigo | Novo |
|---|---|
| `cen-quarto-abertura` | `bg_quarto` |
| `cen-quarto-cima` | `bg_quarto_cima` |
| `cen-sacro-close` | `bg_sacro_close` |
| `per-camila-avatar` | `per_camila_retrato` |
| `per-joao-avatar` | `per_joao_retrato` |
| `per-joao-dorsal` | `per_joao_dorsal` |
| `obj-regua-gases` | `obj_regua_gases` |
| `obj-lixo` | `obj_lixeira` |
| `obj-mesa-cabeceira-e` | `obj_mesa_cabeceira_esquerda` |
| `obj-mesa-cabeceira-d` | `obj_mesa_cabeceira_direita` |
| `obj-bandeja-copo` | `obj_bandeja_copo` |
| `obj-mancha-sacro` | `obj_sacro_mancha` |
| `obj-sacro-branqueia` | `obj_sacro_mancha_branqueia` |
| `obj-sacro-lp1` | `obj_sacro_mancha_lp1` |
| `obj-mao-luva` | `obj_mao_luva` |
| `ui-logo` | `ui_logo` |
| `ui-miniatura-caso-joao` | `ui_miniatura_joao` |
| `ui-miniatura-caso-bloqueado` | `ui_miniatura_bloqueado` |
| `ilu-pele-negra-comparativo` | `ilu_pele_negra_comparativo` |

## Exportação

- Formato padrão: **PNG** (é o que o manifesto espera hoje). Para usar SVG ou WebP, mude a extensão do item no `manifest.js`.
- Tamanho: o do retângulo no frame 1440×810 do Figma, ou 2× para telas de alta densidade.
- Cenários: 1440×810 (ou 2880×1620).

## Como entra no jogo

1. Exporte com o nome certo e salve na pasta da família.
2. Recarregue a página. O placeholder some e a imagem aparece no lugar, no mesmo tamanho e na mesma posição.
3. Se o asset for novo (não está no manifesto), adicione um item em `assets/manifest.js` com `arquivo`, `alt`, `tela` e `placeholder`.
