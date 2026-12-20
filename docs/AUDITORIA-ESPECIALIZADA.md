# Auditoria especializada

Gate de nascimento em 19/12/2026. Veredito por auditor, com evidência
no repositório e no CI do HEAD publicado.

## Histórico (numeração anterior, superada em 20/12/2026)

A tabela abaixo usava numeração própria divergente da baseline
A98-A106; fica preservada como registro histórico e não é o veredito
vigente. A tabela vigente, nas disciplinas baseline, é a última
seção deste documento.

| Auditor | Disciplina | Veredito | Evidência |
|---|---|---|---|
| AUD-01 | Design e personalidade | PASSA | tokens de almoxarifado, grade de prateleira, teste de personalidade e screenshots olhados |
| AUD-02 | Engenharia e arquitetura | PASSA | núcleo puro, Zod nas fronteiras, App até 500 linhas, lint e typecheck verdes |
| AUD-03 | Segurança | PASSA | CSP sem rede, cofre AES-GCM, estado 0600, SAST, SCA, secret scan e canário A49 |
| AUD-04 | Testes e qualidade | PASSA | 59 testes, cobertura ratchet 93,43/80,41/93,65/95,29 (statements/branches/functions/lines), thresholds 92/79/92/94, fuzz, mutação com break 60 e trecho medido de 92,3% |
| AUD-05 | Acessibilidade e responsivo | PASSA | axe nos viewports do gate, foco visível, overflow zero, demo tablet e celular |
| AUD-06 | Performance | PASSA | budget de bytes e load medidos em scripts/elevacao-ui.mjs |
| AUD-07 | Dados, frescor e LGPD | PASSA | fonte, data e validade, banner de vencimento, dado só no aparelho |
| AUD-08 | Supply chain e CI | PASSA | actions por SHA com lock, Dependabot com cooldown, SBOM, Scorecard, zizmor |
| AUD-09 | Produto e documentação | PASSA | dor da virada, regra explícita, ressalva contábil, docs completos |

## Tabela vigente baseline A98-A106 (reverificação de 20/12/2026)

Remapeamento para as disciplinas baseline com evidência real
conferida em arquivo e teste no snapshot, na auditoria recorrente de
20/12/2026. Cada afirmação abaixo foi verificada no repositório
antes de ser registrada.

| Auditor e disciplina | Veredito | Evidência |
|---|---|---|
| AUD-01 design/personalidade anti-padrão IA | PASSA | identidade própria de livro-razão de almoxarifado em docs/DESIGN.md (tokens --fundo #eef0e6, --garrafa #1f4d3a, --mostarda #c98a12, --carimbo #9c2b1e, grade de prateleira com repeating-linear-gradient e carimbo no item sem prova); teste tests/design-personalidade.test.ts reprova paleta Armadaine e resíduo do modelo, assinatura de layout própria e não só troca de paleta |
| AUD-02 layout visual | PASSA | screenshot baseline nos 3 viewports do gate (desktop 1440x900, média 1024x768, mínima 900x620) em tests/visual/baseline-*.png, rubrica em scripts/elevacao-ui.mjs com overflow horizontal zero e diff visual com teto de 2%; demo tablet 768x1024 e celular 390x844 também sem overflow no mesmo gate |
| AUD-03 UX/navegação/imersão/responsivo | PASSA | percurso inventário, fechamento e parâmetros/checklist em seções próprias de src/App.tsx, estados carregando com skeleton, vazio e erro com role alert/status conferidos no código e nos testes de componente; responsivo exercido nos viewports desktop, tablet e celular do gate visual e navegação por teclado em scripts/teclado-check.mjs |
| AUD-04 acessibilidade/performance | PASSA | axe-core em scripts/elevacao-ui.mjs reprova violação critical/serious nos 3 viewports e na demo tablet/celular, skip link com âncora, foco visível, contraste WCAG AA registrado em docs/DESIGN.md e reduced-motion; budget de performance medido de 322.135 bytes com teto ratchet de 355.000 bytes e load com teto de 8.000 ms no mesmo script |
| AUD-05 front-end código/estado/console | PASSA | src/App.tsx com 458 linhas conferidas, teste de regressão src/lib/__tests__/elevacao-guard.test.ts reprova innerHTML/outerHTML/document.write/dangerouslySetInnerHTML e console no código de produção, console zero exercido em scripts/console-check.mjs no CI, estados e dados extremos cobertos pelos 18 testes de src/components/__tests__/App.test.tsx, lint e typecheck no CI |
| AUD-06 back-end/API/dados/segurança | PASSA | sem servidor de rede, mas a fronteira local existe e é auditada: processo main do Electron revalida o estado com Zod (estadoSchema) sem confiar no renderer, remetente confiável só file://, contextIsolation e sandbox ligados, estado gravado 0600 com temporário O_EXCL e rename atômico, CSP connect-src none, cofre AES-GCM em src/lib/cofre.ts, fuzz e entradas hostis em src/lib/__tests__/fuzz.test.ts e docs/TESTE-ADVERSARIO.md, frescor com fonte, data e validade da regra fiscal |
| AUD-07 full-stack integração/contratos | PASSA | contrato renderer-preload-main via contextBridge estoqueCredito (carregarEstado, salvarEstado, infoApp) em electron/preload.ts consumido por src/App.tsx e exercido com bridge nos testes de componente; erro de estado ilegível vira backup datado e quarentena no main, exportar e reimportar CSV/JSON preserva itens em teste de unidade e fluxo completo exemplo, CSV e prova documental roda no console-check do CI |
| AUD-08 arsenal/referências aplicadas | PASSA | docs/ARSENAL-2026-12-19.md registra referência, decisão e evidência aplicadas: Resolução do Senado 61/2026 (CBS de 10,4%) como parâmetro editável com fonte e validade, regra conservadora de prova documental com crédito zero sem prova testada, centavos inteiros e pontos-base sem float de dinheiro, cofre AES-GCM com chave não extraível e gate axe, visual e budget nos três viewports |
| AUD-09 cético independente | PASSA | refutação tentada em 20/12/2026 por verificador independente do nascimento: cada veredito anterior foi conferido contra arquivo e teste, a numeração divergente da baseline foi encontrada e corrigida nesta tabela, contagem de 63 testes e 458 linhas do App conferidas por leitura direta, grep sem innerHTML nem console em src; nenhum veredito vigente ficou sem evidência da disciplina nomeada |
