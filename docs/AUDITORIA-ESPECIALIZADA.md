# Auditoria especializada (AUD-01 a AUD-09)

Gate de nascimento em 19/12/2026. Veredito por auditor, com evidência
no repositório e no CI do HEAD publicado.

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
