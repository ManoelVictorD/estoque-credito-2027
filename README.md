# Estoque e Crédito 2027

![Tela inicial em desktop, baseline visual versionada](tests/visual/baseline-desktop.png)

Fechamento de estoques e créditos acumulados de PIS/Cofins na virada
para a CBS em 01/01/2027 (alíquota-padrão de 10,4%, Resolução do
Senado 61/2026). Aplicativo desktop local, gratuito e em pt-BR,
com demo web do mesmo núcleo: nenhum dado sai da máquina.

Demo: https://manoelvictord.github.io/estoque-credito-2027/

## A dor

Na virada de 2026 para 2027 a CBS substitui PIS/Cofins. Quem tem
estoque e crédito acumulado precisa fechar o inventário de 31/12/2026,
separar o que credita por regime, provar com NF-e e SPED e estimar
quanto do crédito é aproveitável antes que o prazo feche. Planilha
solta mistura regime, perde a prova documental e erra centavo.

## O que faz

- Inventário de itens: SKU, descrição, quantidade, custo unitário,
  regime (não cumulativo, cumulativo, Simples ou isento), crédito
  acumulado informado e prova documental (completa, parcial, ausente).
- Crédito aproveitável estimado com regra explícita: só o regime não
  cumulativo credita; prova completa reconhece 100%, parcial 50% e
  ausente 0%, antes do aproveitamento informado. Dinheiro em centavos
  inteiros, sem float.
- Débito de CBS estimado na venda do estoque com margem informada e
  saldo do fechamento, cenários conservador, base e prova completa.
- Checklist de prova documental: inventário de 31/12, NF-e, SPED,
  conferência conta a conta e relatório assinado.
- Importação e exportação CSV e JSON, relatório imprimível.
- Parâmetros com fonte, data e validade, com aviso de vencimento.
  Estimativa educativa: exige conferência contábil.

## Como usar

Requer Node 24.24.0 ou maior.

```bash
npm ci
npm run dev          # demo web local
npm run dev:electron # aplicativo desktop
npm test             # testes
npm run test:coverage
npm run build
```

## Testes e matriz de camadas (A65)

A matriz de testes por camada (A65) está em `docs/MATRIZ-TESTES.md`:
40 camadas com ferramenta real e comando, N/A só por superfície
inexistente e GAP nomeado com dono e prazo. Resumo executável:
`npm test` (unidade, componente, fuzz e propriedades, guardas de
elevação e regressão do alerta `js/file-system-race`, estados de UI
carregando, vazio e erro), `npm run test:coverage` com thresholds
ratchet, `npm run test:ui-elevacao` (axe, regressão visual em 3
viewports, budget de performance) e `npm run console-check` contra a
demo construída (console silencioso, zero rede externa).

## Segurança e privacidade

Sem servidor, conta ou telemetria. A única rede do app empacotado
é a checagem de atualização nas Releases do GitHub, sem dado do
estado (CSP `connect-src 'none'` no renderer). Estado local validado com Zod no processo
principal do Electron, escrita atômica 0600 e cofre AES-GCM na demo
web. Modelo de ameaças em `THREAT-MODEL.md`, privacidade em
`PRIVACY.md`, resposta a incidente em `docs/INCIDENT-RESPONSE.md`.

Canário de detecção (A49): https://9lqncrq02zdzw7ads7pr7paso.canarytokens.com/

## Licença

MIT. Veja `LICENSE`.
