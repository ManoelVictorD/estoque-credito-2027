# Produto: Estoque e Crédito 2027

Dor: a CBS substitui PIS/Cofins em 01/01/2027 (10,4%, Resolução do
Senado 61/2026) e o fechamento de estoques e créditos acumulados de
2026 vence na virada. O produto inventaria itens com quantidade,
custo, regime e crédito acumulado, estima o crédito aproveitável com
regra explícita por regime e prova documental, projeta o débito de
CBS na venda do estoque e organiza a prova (inventário de 31/12,
NF-e, SPED) em checklist com responsável. Desktop local, dados só no
aparelho, estimativa com ressalva de conferência contábil.

## Árvore de oportunidade e solução (OST)

- **Resultado:** empresa fecha o inventário de 31/12/2026 sabendo quanto
  do crédito acumulado de PIS e Cofins é aproveitável na virada para a
  CBS, com prova documental organizada antes do prazo.
- **North Star (registrada nesta passada, sem telemetria afirmada):**
  fechamentos concluídos com inventário, regra por regime e checklist
  de prova completos. É definição registrada a partir da dor descrita
  neste documento; nenhum valor é afirmado sem medição correspondente.
- **Oportunidades (dor real):**
  1. Planilha solta mistura regime e credita item que não credita.
  2. Crédito sem prova documental completa vira glosa depois.
  3. Centavo errado em float se multiplica pelo inventário inteiro.
  4. Prazo da virada é fixo e o fechamento compete com o fim de ano.
- **Soluções comparadas:**
  | Solução | Decisão | Motivo |
  |---|---|---|
  | Inventário por item com regime, crédito e prova declarados | Adotada | Separa o que credita do que não credita item a item |
  | Regra explícita de reconhecimento por prova, em centavos inteiros | Adotada | Estimativa auditável, sem erro de float |
  | Transmissão automática ao fisco ou ao contador | Descartada | Estimativa educativa não pode virar declaração oficial |
  | Leitura automática de NF-e e SPED por importação de XML | Adiada | Valiosa, mas exige validação fiscal maior que o fechamento manual guiado |
- **Teste de suposição:** hipótese de que mostrar o crédito reconhecido
  por nível de prova faz a empresa completar a prova antes de confiar no
  valor. Limiar declarado como hipótese antes de medir: pelo menos 7 em
  cada 10 participantes de teste identificam quais itens perdem crédito
  por prova ausente e o que falta para recuperar.

## Classificação de Kano

Origem: hipótese fundamentada no uso documentado neste repositório, sem
amostra de usuários. Nenhum coeficiente é afirmado; coeficiente só entra
com o par de perguntas funcional e disfuncional aplicado a amostra real.
Regra: funcionalidade Obrigatória incompleta reprova o lançamento.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Só regime não cumulativo credita, com regra explícita | Obrigatória | Creditar regime errado infla o fechamento inteiro |
| Dinheiro em centavos inteiros, sem float | Obrigatória | Erro de centavo em inventário vira divergência fiscal |
| Ressalva de conferência contábil na estimativa | Obrigatória | Estimativa sem ressalva seria lida como apuração oficial |
| Reconhecimento por prova completa, parcial e ausente | Unidimensional | Quanto mais clara a perda por prova, mais rápido completam a pasta |
| Cenários conservador, base e prova completa | Unidimensional | Faixa de cenários ajuda a decidir sem falsa precisão |
| Checklist de prova com responsável por item | Atrativa | Transforma ansiedade de prazo em fila com dono |
| Parâmetros com fonte, data, validade e aviso de vencimento | Atrativa | Regra vencida avisando sozinha evita fechamento com alíquota velha |
| Importação e exportação CSV e JSON | Indiferente | Necessário para o contador, invisível na decisão |
| Relatório imprimível do fechamento | Indiferente | Formaliza, mas o valor está no cálculo e na prova |
| Envio automático da estimativa como declaração | Reversa | Transformar estimativa em ato fiscal gera responsabilidade indevida |
