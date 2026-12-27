# SLO

Demo web disponível e íntegra (workflow de uptime confere HTTP 200 e
título), console silencioso, zero requisição externa, build e testes
verdes no HEAD e parâmetros dentro da validade. Sem servidor próprio,
não há SLO de API.

## Limitação adaptativa da checagem de Release (2026-12-27, A183)

Único cliente de rede do app empacotado: electron-updater conferindo
Release no GitHub na abertura, sem dado do inventário na requisição.
Janela declarada de 6 horas, K igual a 2, probabilidade de aceitar
igual a max(0, (aceitos menos 2 vezes recusados) dividido por
tentados mais 1). Serviço recusando por sobrecarga faz a checagem
seguinte ser recusada no próprio processo, sem pacote na rede, e a
abertura seguinte depois da janela tenta de novo. O fechamento de
estoque e crédito não depende dessa checagem para nada.
