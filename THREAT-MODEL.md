# Modelo de ameaças: Estoque e Crédito 2027

Superfície: aplicativo desktop local (Electron + React) com demo web
estática do mesmo código. Sem servidor, conta, API, banco remoto nem
rede no app. Dado sensível: inventário, custos e créditos da empresa,
que nunca saem da máquina. Baseline aplicada: seção 1 (todos) e
trilha Desktop (D1 a D5) de `seguranca-baseline-projetos.md`; N/A só
por superfície inexistente, com motivo.

## Ativos e fronteiras

- Estado local (empresa, itens, parâmetros, checklist) em JSON 0600 na
  pasta de dados do usuário; demo web usa armazenamento cifrado
  AES-GCM com chave não extraível no IndexedDB do aparelho.
- Fronteira renderer e main: o renderer é não confiável; o main valida
  o estado com Zod antes de gravar e confere a origem do remetente IPC.
- Entradas não confiáveis: CSV e JSON importados (validados, limitados
  em tamanho, linhas e valores) e campos digitados (parse estrito).

## Ameaças e controles (A57 a A64)

| Ameaça | Controle |
|---|---|
| Vazamento de inventário e créditos | Zero rede no app (CSP `connect-src 'none'`), estado local 0600, sem telemetria, exportação só por ação do usuário |
| Renderer comprometido grava estado arbitrário | Validação Zod no main, remetente IPC conferido, escrita atômica com temporário exclusivo 0600, fsync e rename |
| Estado ilegível sobrescrito em silêncio | Backup datado de quarentena antes de qualquer sobrescrita; leitura por descritor único com teto de tamanho |
| CSV ou JSON hostil (overflow, valores absurdos, XSS) | Parse estrito, tetos de centavos, bp, quantidade e linhas, React sem HTML interno (guarda de teste), CSP estrita e frame-buster |
| Navegação ou janela externa maliciosa | Navegação bloqueada e abertura de janela negada, exceto o repositório oficial no navegador do sistema |
| Dependência comprometida | Lockfile, auditoria npm, Socket, Dependabot com cooldown, SBOM, actions por SHA com `actions.lock` |
| Segredo no repositório | Gitleaks com histórico completo, TruffleHog verificado, secret scanning e push protection |
| Parâmetro fiscal vencido induz fechamento errado | Fonte, data e validade visíveis, banner de vencimento, workflow agendado de frescor e ressalva contábil permanente |
| Crédito estimado sem prova vira decisão | Regra explícita por regime e prova, carimbo visual no item sem prova e cobertura de prova no fechamento |

## N/A por superfície inexistente

Servidor, API, banco remoto, PWA com cache, container, LLM ou MCP,
modelo de ML e domínio próprio: superfícies que este produto não tem.
Improbabilidade nunca é o motivo.

## Canário A49

URL-armadilha plantada no nascimento em 19/12/2026 (nunca acessada;
acesso dispara alerta ao mantenedor): https://9lqncrq02zdzw7ads7pr7paso.canarytokens.com/
A trava `canary-trava` confere a presença nos dois arquivos sem acessar.

Testes por camada (matriz A65): `docs/MATRIZ-TESTES.md`, incluindo a camada de concorrência e race com leitura por descritor único (correção do alerta CodeQL `js/file-system-race` em 19/12/2026).
