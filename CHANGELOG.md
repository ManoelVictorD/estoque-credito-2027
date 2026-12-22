# Changelog

## Não lançado

- Correção da fumaça macOS do CI (2026-12-21): o app empacotado
  fechava sozinho na abertura (`Trace/BPT trap: 5`) com
  `productName` acentuado; o nome de empacotamento passou a
  ASCII e o nome acentuado segue como nome de exibição
  (`CFBundleDisplayName`, atalho/desinstalador, DMG, janela).
  A fumaça macOS ganhou diagnóstico de entitlements e de
  relatório de crash, sem afrouxar nenhuma checagem.

- Correção da auditoria recorrente de 19/12/2026: leitura por descritor
  único (`openSync` + `fstatSync` + `readFileSync(fd)`) nos scripts,
  fechando o alerta CodeQL `js/file-system-race` #6, com teste de
  regressão funcional e guarda; estado carregando (skeleton) provado
  por teste de componente; matriz de testes A65 referenciada no README
  e no THREAT-MODEL; chaves React únicas nos campos monetários.

## 1.0.0 (2026-12-19)

- Nascimento do Estoque e Crédito 2027: inventário local por regime,
  crédito aproveitável estimado com prova documental, débito de CBS
  na venda, cenários, checklist de NF-e e SPED, CSV e JSON,
  relatório imprimível e parâmetros com fonte, data e validade.
