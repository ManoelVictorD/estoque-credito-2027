# Dicionário de dados

| Campo | Tipo | Regra |
|---|---|---|
| `empresa` | texto até 120 | nome livre, fica local |
| `itens[].sku` | texto até 60 | código do item |
| `itens[].descricao` | texto até 200 | descrição do item |
| `itens[].quantidade` | inteiro 0 a 10.000.000 | unidades em 31/12/2026 |
| `itens[].custoUnitarioCentavos` | inteiro de centavos | custo unitário, sem float |
| `itens[].regime` | enum | nao-cumulativo, cumulativo, simples, isento |
| `itens[].creditoAcumuladoCentavos` | inteiro de centavos | crédito informado |
| `itens[].prova` | enum | completa, parcial, ausente |
| `parametros.cbsBp` | bp inteiro | CBS, padrão 1040 (10,40%) |
| `parametros.pisBp` / `cofinsBp` | bp inteiro | 165 e 760 no nascimento |
| `parametros.aproveitamentoBp` | bp inteiro | fração reconhecida do crédito |
| `parametros.margemVendaBp` | bp inteiro | margem para o débito estimado |
| `parametros.fonte/atualizadoEm/validade` | texto e datas ISO | frescor obrigatório |
| `checklist[]` | descrição, responsável, feito | prova documental |

Dinheiro sempre em centavos inteiros e alíquota em pontos-base.
