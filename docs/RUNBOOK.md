# Runbook de operação: Estoque e Crédito 2027

Procedimento derivado do README, dos workflows em `.github/workflows/`
e de `docs/SLO.md` e `docs/ROLLBACK.md` deste repositório. Nada aqui
foi inventado: sem endpoint, contato ou etapa que o repositório não
tenha.

## Escopo

Aplicativo desktop local e demo web do mesmo núcleo para fechamento de estoques e créditos de PIS e Cofins na virada para a CBS em 01/01/2027. Nenhum dado sai da máquina. É estimativa educativa e exige conferência contábil.

## Subida local

```bash
npm ci
npm run dev
npm run dev:electron
npm test
npm run build
```

Requer Node 24.24.0 ou maior, como pede o README. A demo web e o aplicativo desktop usam o mesmo núcleo de cálculo.

## Publicação

Push na branch principal dispara `ci.yml`, `canary-trava.yml`, `scorecard.yml` e `secret-scan.yml`. O workflow `pages.yml` publica a demo em https://manoelvictord.github.io/estoque-credito-2027/ e `release.yml` cuida das releases do aplicativo. O workflow `frescor-dados.yml` é agendado e vigia a validade dos parâmetros.

## Saúde e verificação

O `docs/SLO.md` pede demo web disponível e íntegra, com o workflow de uptime conferindo HTTP 200 e título, console silencioso, zero requisição externa, build e testes verdes no HEAD e parâmetros dentro da validade. Sem servidor próprio, não há SLO de API.

## Incidente

- Parâmetro vencido ou regra fiscal mudada: trate como incidente de conteúdo, atualize o parâmetro com fonte, data e validade e registre no `CHANGELOG.md`.
- Valor divergente: dinheiro é calculado em centavos inteiros, sem float; reproduza com o inventário informado e confira a regra de reconhecimento por regime e prova documental.
- Roteiro geral em `docs/INCIDENT-RESPONSE.md`.
- Registre o observado, o commit em produção e o horário antes de
  corrigir. Correção entra pelo fluxo normal, com CI verde, nunca por
  edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md`.

## Rollback

- Código: reverta o commit no GitHub e republique a demo pelo workflow de Pages, como manda `docs/ROLLBACK.md`.
- Estado do usuário: restaure da cópia de quarentena datada ou da exportação JSON e CSV de backup manual, nunca sobrescrevendo sem cópia.
- Verifique depois: demo abrindo, console limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.
- Exercite este roteiro a cada release maior, como pede
  `docs/ROLLBACK.md`.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona do repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo fora de `SUPPORT.md` e `docs/SLO.md`.
