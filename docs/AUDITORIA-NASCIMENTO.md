# Auditoria de nascimento (19/12/2026)

Projeto aprovado pelo Manoel em 18/12/2026 às 18:50 (lote de 19/12,
row 3832 do painel). Construído a partir do scaffold desktop do lote
anterior com domínio, identidade, textos, lógica, testes e docs
substituídos por inteiro; grep sem resíduo do modelo.

- Testes: 59 passando (unidade, componente, fuzz, cofre,
  guardas, personalidade e viewports).
- Cobertura medida: 93,43/80,41/93,65/95,29 (statements/branches/functions/lines), thresholds 92/79/92/94 com threshold ratchet no menor medido.
- Mutação: break 60 no config; corrida parcial medida no nascimento
  (26/470 mutantes, 24 mortos, 92,3% no trecho inicial, interrompida
  por contenção de CPU do lote); corrida completa no workflow semanal.
- Lint e typecheck verdes; build web e Electron verdes.
- Console silencioso, axe sem violação crítica ou séria, budget de
  322.135 bytes medidos (teto 355.000) e screenshots dos três
  viewports olhados sem sobreposição, corte ou overflow.
- Canário A49 plantado de verdade, URL https no README e no
  THREAT-MODEL, nunca acessada.
- Settings relidos ao vivo após o push: descrição, homepage, topics,
  Pages, relato privado, Dependabot, secret scanning com push
  protection e branch protection.
- GAPs nomeados com dono e prazo na matriz de testes; nenhum item
  conhecido sem correção ou GAP registrado.
