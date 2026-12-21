# Especialistas por disciplina: estoque-credito-2027 (ESP-01 a ESP-21)

Parecer de nascimento em 19/12/2026, um especialista por disciplina, com evidência no repositório. Numeração conferida contra o ROSTER oficial em 19/12/2026, na passada ESP-01 a ESP-07: cada código abaixo é o departamento do ROSTER, sem disciplina inventada. N/A só por superfície inexistente, com o motivo na linha.

| Código | Disciplina | Veredito | Evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | dor, regra por regime e ressalva contábil no README, em `docs/PRODUTO.md` e na interface, fonte e validade conferidas com frescor executável |
| ESP-02 | Arquitetura de software | PASSA | núcleo local puro em `src/lib`, decisão em `docs/architecture.md` e `docs/adr/0001-registro-de-decisoes.md`, quarentena de estado |
| ESP-03 | UX/UI/design system | PASSA | identidade de almoxarifado com tokens em `docs/DESIGN.md`, estados completos, QA visual nos três viewports |
| ESP-04 | Front-end | PASSA | React tipado, sem HTML interno, CSP restritiva, console silencioso, UI até 500 linhas |
| ESP-05 | Back-end/API | N/A | sem servidor por desenho: superfície inexistente, núcleo local puro e zero rede |
| ESP-06 | Dados/BI | PASSA | centavos inteiros, pontos-base, dicionário em `docs/DICIONARIO-DE-DADOS.md` e frescor da regra fiscal |
| ESP-07 | Mobile/PWA | PASSA | demo web responsiva em tablet e celular sem overflow, safe-area e alvo de toque conferidos; app nativo e PWA instalável N/A em `docs/MOBILE.md`, produto principal é o desktop local |
| ESP-08 | Desktop | PASSA no gratuito integral; NÃO PASSA só no pago nomeado | Protocolo próprio `estoquecredito2027app://` com fuse de privilégio `file://` desligado provado no binário, permissão negada por padrão, IPC por remetente e esquema (A159) com teste, fuses completos, matriz Windows/macOS/Linux com build e fumaça no CI, updater por Releases com sha512, release com SHA256SUMS + assinatura cosign keyless verificada + SBOM por SO e macOS ad-hoc, tudo aplicado e verificado em 2026-12-21; impossível sem pagar, nomeado com fonte em `docs/DESKTOP.md`: Authenticode Windows (certificado pago; rota gratuita SignPath Foundation exige aplicação do mantenedor) e Developer ID + notarização macOS (Apple Developer Program, US$ 99/ano) |
| ESP-09 | IoT/embarcados | N/A | sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | workflows por SHA com actions.lock, permissões mínimas, timeout, SLO em `docs/SLO.md` e rollback em `docs/ROLLBACK.md` |
| ESP-11 | Segurança ofensiva | PASSA | fuzz e testes adversariais na suite, canário A49, `docs/TESTE-ADVERSARIO.md` |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP, Zod, parse estrito, frame-buster, ZAP com fail_action e regras documentadas, scanners no CI |
| ESP-13 | Privacidade/LGPD/governança de IA Aplicada | PASSA | zero rede, cofre local, minimização e `PRIVACY.md` |
| ESP-14 | QA/testes | PASSA | unidade, componente, fuzz, mutação, visual e axe, matriz em `docs/MATRIZ-TESTES.md` |
| ESP-15 | Performance | PASSA | budget medido e ratchet executável no CI |
| ESP-16 | Acessibilidade | PASSA | axe, skip link com âncora para o conteúdo, foco visível, contraste, reduced-motion e teclado em `scripts/teclado-check.mjs` |
| ESP-17 | Código limpo/higiene | PASSA | lint, typecheck, format-check e pt-BR direto com termo explicado na tela |
| ESP-18 | Documentação/DX | PASSA | README com screenshot, threat model, matriz, ADR e arsenal |
| ESP-19 | Release/supply chain | PASSA | lockfile, SBOM, Dependabot com cooldown, Socket e release fechada em `.github/workflows/release.yml` |
| ESP-20 | Observabilidade/incidente | PASSA | uptime da demo, console silencioso, SLO e resposta a incidente documentada com canal privado |
| ESP-21 | Dados/ML/IA Aplicada | N/A | sem modelo nem ML real: superfície inexistente |

## Passada ESP-08 em 2026-12-21 (frente D, especialistas ESP-08 a ESP-14)

Aplicado no commit desta passada, que é o novo HEAD ao publicar:
permissão de plataforma negada por padrão com nenhuma permissão
necessária nomeada; validação do remetente de todo canal IPC
(quadro principal, URL própria exata, janela principal, argumento
por esquema) com teste automatizado chamando o canal de origem
estranha, de quadro embutido e com argumento fora do esquema;
fuses do Electron no empacotamento pelo electron-builder;
atualização pelo electron-updater nas Releases do GitHub, com o
workflow de release publicando AppImage, deb, latest-linux.yml e
SBOM. Segue aberto nomeado, sem fingir: assinatura de código (não
há certificado; no Linux o AppImage confere o sha512 do
latest-linux.yml por HTTPS e o deb é manual) e alvo e matriz
Windows/macOS no CI. Detalhe e prova em `docs/DESKTOP.md`.

## Correção de rótulo em 2026-12-21 (verificação cética independente)

O veredito ESP-08 sai de "PASSA com abertos nomeados" para PARCIAL: permissão e IPC estão aplicados e verificados, mas assinatura de código, matriz Windows/macOS e o privilégio extra de `file://` são núcleo de desktop e seguem abertos nomeados na linha do ESP-08 acima, com dono (passadas ESP-08 dos especialistas) e prazo (2026-12-28). Nenhum código foi alterado nesta correção, só o rótulo honesto.

## Resolução integral ESP-08 em 2026-12-21

Ordem de Manoel: tudo integral, nada pela metade, gratuito sempre.
Fechado nesta passada: interface por protocolo próprio
`estoquecredito2027app://` com o fuse de privilégio extra de `file://`
desligado e provado no binário empacotado nos 3 SOs, matriz
Windows/macOS/Linux de build e fumaça no CI, alvos NSIS/portable,
dmg/zip e AppImage/deb, release com SHA256SUMS, assinatura cosign
keyless verificada, SBOM por SO e proveniência, macOS com
assinatura ad-hoc. O que resta é só o impossível sem pagar,
nomeado com fonte em `docs/DESKTOP.md`: Authenticode e
notarização. Sem prazo escondido e sem PARCIAL disfarçado.
