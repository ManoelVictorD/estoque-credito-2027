# Design: livro-razão de almoxarifado

Identidade própria, nunca paleta Armadaine e nunca o modelo do
scaffold. Tokens versionados em `src/index.css`:

| Token | Valor | Uso |
|---|---|---|
| `--fundo` | `#eef0e6` | fundo da prateleira |
| `--garrafa` | `#1f4d3a` | verde garrafa: cabeçalho, títulos, ação |
| `--mostarda` | `#c98a12` | mostarda: prazo, tábuas, crédito |
| `--carimbo` | `#9c2b1e` | vermelho carimbo: sem prova, débito, vencido |
| `--fundo-2` | `#e2e6d2` | etiqueta e cartão interno |
| `--prateleira` | `#cfd4b8` | grade de prateleira do fundo |

Grade de prateleira como layout: vãos verticais e tábuas horizontais
no fundo, cada SKU como vão com etiqueta de código e valor, carimbo
vermelho no item sem prova. Hierarquia com respiro, contraste WCAG AA
nos textos, estados completos (carregando com skeleton, vazio, erro,
sucesso, vencido, hover, focus visível, disabled, reduced-motion e
impressão) e dados extremos sem quebrar o layout. QA visual nos três
viewports do gate com screenshots olhados no nascimento.
