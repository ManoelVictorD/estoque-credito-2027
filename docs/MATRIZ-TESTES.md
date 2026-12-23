# Matriz de testes (A65): Estoque e Crédito 2027

Camadas com ferramenta real e comando, N/A por superfície inexistente
(nunca por improbabilidade) ou GAP nomeado com dono e prazo.
Superfície: desktop local e offline (Electron e React) com demo web
estática do mesmo código; sem servidor, conta, API ou rede.
Nascimento em 19/12/2026 com piso dos 694, design e QA visual e gate
AUD-01 a AUD-09 (`docs/AUDITORIA-NASCIMENTO.md`).

| # | Camada | Teste, evidência, N/A ou GAP |
|---|---|---|
| 1 | Unidade | Crédito por regime e prova ao centavo, débito CBS, cenários, CSV e JSON, frescor, prazo: `src/lib/__tests__/core.test.ts` (`npm test`) |
| 2 | Componente | Exemplo, inventário, importar e exportar CSV e JSON, erro sem quebrar, vazio, relatório, checklist, campos inválidos revertem: `src/components/__tests__/App.test.tsx` |
| 3 | Integração | Núcleo, Zod e importação juntos; IPC real automatizado em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): os três canais do main montados com canalProtegido, remetente legítimo executa, cinco remetentes hostis e argumento fora do esquema não executam handler, guarda amarra o teste ao registro real em electron/main.ts |
| 4 | Contrato/API | N/A: sem API nem servidor; contrato interno é o schema Zod testado com entradas hostis |
| 5 | Sistema | Build web e Electron, pacote AppImage e deb com fumaça no CI, demo com uptime e conteúdo |
| 6 | E2E/UI | Chromium headless: exemplo, importar CSV, prova documental, relatório, 0 console, 0 rede externa: `scripts/console-check.mjs` |
| 7 | Acessibilidade | axe-core em `scripts/elevacao-ui.mjs` nos 3 viewports e demo tablet e celular, falha em critical e serious |
| 8 | Visual/regressão | Screenshot contra baselines versionadas 1440x900, 1024x768 e 900x620, diff máximo de 2%, fonte determinística, baselines olhadas |
| 9 | Performance | Budget em `scripts/elevacao-ui.mjs`: medido 322.135 bytes, teto ratchet 355.000 bytes, load até 8.000 ms |
| 10 | Carga | N/A: sem servidor próprio; demo estática e cálculo local de usuário único |
| 11 | Estresse | CSV até 500 linhas com erro por linha, JSON até 5 MB, tetos de centavos, bp e quantidade |
| 12 | Soak | Teste executando no CI a cada push: `src/lib/__tests__/soak.test.ts` na suíte `npm run test:coverage`, sessão declarada de 20 segundos (SOAK_MS ajusta de 5 a 50 segundos em corrida manual) refazendo calcular com 500 itens, cenários, exportar e reimportar CSV, validar o estado JSON pelo schema do IPC e gerar relatório, com tetos declarados de crescimento de heap de 64 MB entre o primeiro e o último quarto da sessão, RSS de 512 MB, crescimento de handles ativos de no máximo 5 e nenhum processo filho; resultado numérico idêntico em todo ciclo. Corrida local de 2026-12-22 verde em 20.034 ms de teste |
| 13 | Spike | N/A: sem servidor para pico; hospedagem estática absorve a demo |
| 14 | Segurança SAST | CodeQL security-extended, Semgrep e Trivy bloqueantes, ESLint e tsc estrito |
| 15 | Segurança DAST | ZAP baseline contra a demo publicada, gate em HIGH |
| 16 | Segurança IAST | N/A: sem servidor ou runtime instrumentável; app local sem rede |
| 17 | SCA | npm audit, Socket, Dependabot com cooldown 7d e 30d major, SBOM CycloneDX, lockfile |
| 18 | Secret scan | Gitleaks histórico completo, TruffleHog verificado, secret scanning e push protection |
| 19 | Fuzz | fast-check: itens extremos, CSV e parse arbitrários nunca lançam: `src/lib/__tests__/fuzz.test.ts` |
| 20 | Pentest | Pentest dedicado automatizado em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): JSON hostil com poluição de protótipo e versão futura recusados, CSV exportado neutraliza fórmula de planilha (correção em exportarCsv na mesma passada) e CSV hostil recusado por linha sem derrubar o importador |
| 21 | Mutação | Stryker em core, validate e App, workflow semanal e manual; break 60 no config; corrida parcial medida no nascimento: 26/470 mutantes no trecho inicial, 24 mortos e 2 sobreviventes (92,3% no trecho), corrida completa no workflow semanal |
| 22 | Property/metamórfico | Mais aproveitamento nunca reduz o crédito; crédito nunca negativo; CSV ida e volta |
| 23 | Snapshot | Baselines visuais versionadas e snapshot local sincronizado com o HEAD remoto |
| 24 | Compatibilidade | Node 24.24.0 ou maior, Electron e Chromium, com matriz Windows e macOS no CI: job Pacote Electron em ubuntu, windows e macos com NSIS, portable, dmg, zip e fumaça com fuses nos três sistemas, conferido por teste em src/lib/__tests__/resolucao-23-12.test.ts |
| 25 | Dispositivo | Perfis de dispositivo emulados com viewport, breakpoints de 1180, 860 e 760 px e alvo de toque de 44 px conferidos por teste em src/lib/__tests__/resolucao-23-12.test.ts, mais baselines visuais 1440x900, 1024x768 e 900x620 e demo tablet e celular no gate de acessibilidade |
| 26 | Responsivo | Breakpoints e overflow horizontal zero nos viewports do gate, demo tablet e celular |
| 27 | Offline/PWA | Desktop offline por desenho; demo não é PWA instalável, N/A cache e sincronização |
| 28 | Migração/dados | Estado Zod, ilegível em quarentena datada e migração entre versões em migrarEstado (src/lib/validate.ts, 2026-12-23): estado legado sem versão, prova e crédito sobe para a versão 1 com prova ausente e crédito zero, versão futura recusada, tudo provado em src/lib/__tests__/resolucao-23-12.test.ts |
| 29 | Cobertura | Vitest v8 com threshold ratchet medido 93,43/80,41/93,65/95,29 (statements/branches/functions/lines), thresholds 92/79/92/94: `npm run test:coverage` reprova abaixo |
| 30 | Console silencioso | `scripts/console-check.mjs`: 0 mensagens e 0 rede externa (A39) |
| 31 | Frescor de dados | Fonte, data e validade, banner de vencimento e workflow `frescor-dados.yml` |
| 32 | innerHTML | Zero em `src/`; guarda de teste reprova HTML interno e document.write |
| 33 | Monolito de UI | App.tsx até 500 linhas; guarda reprova UI acima de 800 |
| 34 | Design/personalidade | Tokens de almoxarifado e grade de prateleira; teste reprova paleta Armadaine e modelo |
| 35 | Estados de UI | Carregando (skeleton com `role=status` e `aria-busy`, testado com IPC pendente em `src/components/__tests__/App.test.tsx`), vazio, erro, sucesso, vencido, foco, reduced-motion e impressão |
| 36 | Golden/diferencial | Crédito conferido contra cálculo manual: estoque de R$ 10.000,00 credita R$ 925,00 a 9,25% |
| 37 | Concorrência/race | Escrita atômica exclusiva com fsync e rename; leitura por descritor único (`openSync` + `fstatSync` + `readFileSync(fd)`) em Electron e nos scripts, sem `statSync`/`existsSync` pelo caminho; regressão funcional e guarda em `src/lib/__tests__/elevacao-guard.test.ts` (alerta CodeQL `js/file-system-race` #6 corrigido em 19/12/2026) |
| 38 | Proveniência | Actions por SHA com `actions.lock`, SBOM, Scorecard, zizmor, dependency-review |
| 39 | Rollback | Quarentena do estado, artefato de release e drill de restore datado automatizado em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): estado corrompido é recusado, cópia restaura e o saldo calculado volta idêntico ao anterior |
| 40 | Docs executáveis | Comandos do README são os scripts reais do package.json |

Resolução integral 2026-12-23: nenhuma linha aberta nesta matriz; cada fechamento cita o teste ou job que o prova.

Correção de 19/12/2026 (auditoria recorrente do lote): alerta CodeQL
`js/file-system-race` #6 fechado pelo padrão de descritor único nos
scripts, estado carregando provado por teste de componente com IPC
pendente e esta matriz referenciada no README e no THREAT-MODEL.
