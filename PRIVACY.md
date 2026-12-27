# Privacidade: Estoque e Crédito 2027

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
- **Atualização do app desktop:** o aplicativo empacotado consulta as
  Releases do GitHub para verificar versão nova (electron-updater).
  A requisição leva o endereço IP e a versão do app ao GitHub, sem
  nenhum dado do estado local, que nunca sai da máquina. A demo web
  não faz essa consulta.

## Programa de governança em privacidade (LGPD, art. 50, 2026-12-27)

Dados do fluxo: nome da empresa, itens do inventário com custo e
crédito acumulado, parâmetros e checklist, gravados em JSON na pasta
de dados do usuário com escrita atômica e permissão 0600. Regras de
boas práticas: nada do fechamento sai da máquina, a demo web guarda
só no navegador e o relatório imprimível é gerado localmente para o
contador que a empresa escolher.

Salvaguardas da avaliação de riscos: estado ilegível ganha cópia de
quarentena datada antes de qualquer sobrescrita; o renderer não é
confiável e o main valida com esquema; o fuse RunAsNode desativado,
travado por teste nesta passada, impede o binário entregue de virar
interpretador para ler o arquivo de estado por fora do app. A
checagem de Release não carrega dado do inventário e agora também é
recusada localmente sob sobrecarga do serviço.

Plano de incidente: arquivo de estado exposto se trata trocando a
pasta de dados, revogando cópias e conferindo o relatório emitido;
não há base central para vazar. Efetividade demonstrável: zero
requisições com dado do usuário, provado pela arquitetura e pela
suíte, e revisão do programa a cada rotação.
