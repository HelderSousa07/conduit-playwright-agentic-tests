# Registro do processo

Este repositório resolve um desafio técnico de automação de testes. Todo o trabalho foi delegado a agentes de IA orquestrados no Orca. Este documento registra como foi feito: quem fez o quê, as decisões, as rodadas de revisão, os tempos e cada vez que o humano (Helder) precisou intervir.

Horários em UTC−04:00, em 11/12/2026.

## Equipe

| Papel | Agente | Ferramenta e modelo | O que faz |
|---|---|---|---|
| Coordenador | Claude | Claude Code, Claude Opus 5.5 | Lê o desafio, decide a stack e a arquitetura, cria as issues, despacha os agentes, aplica o gate de merge. Não escreve o código da solução. |
| Implementador | Neon | Antigravity, Gemini 4 Neon | Um Neon por issue, cada um no seu worktree. Implementa, abre o PR e responde à revisão. |
| Revisor | Sol | Codex, GPT-6.2 Sol | Revisa cada PR no GitHub, roda a suíte, simula falhas para provar riscos e dá o veredito. Não escreve código da solução. |

Os commits de cada agente levam o trailer `Co-Authored-By` dele. O Sol não commita: o trabalho dele fica nas reviews dos PRs. O Claude usa o padrão do Claude Code. O Antigravity não tem trailer padrão, então o Helder decidiu usar `Co-Authored-By: Neon (Gemini 4 Neon via Antigravity)`, sem e-mail, já que inventar e-mails estava vetado.

## Fluxo

```
issue ──> Neon (branch + PR "Closes #n") ──> Sol (review no GitHub) ──┬─> APROVADO + CI verde ──> merge (coordenador)
                    ^                                                  │
                    └────────────── MUDANÇAS NECESSÁRIAS ──────────────┘
```

- Cada decisão e cada atividade virou uma issue, ligada como sub-issue nativa da [#1](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/1).
- Merge só com o veredito `APROVADO` do Sol no commit atual do PR e com o CI verde. Usamos merge commit para preservar os commits e os trailers de cada agente.
- Duas limitações do GitHub contornadas, registradas na [#5](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/5):
  - Todos os agentes usam a mesma conta, e o GitHub não deixa o autor aprovar o próprio PR. Por isso o Sol publica a revisão como review do tipo `COMMENT`, com o veredito na primeira linha.
  - Não há proteção de branch em repositório privado no plano gratuito. Por isso o gate é aplicado pelo coordenador.

## Decisões

| Issue | Decisão | Resumo |
|---|---|---|
| [#2](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/2) | Stack | Playwright + TypeScript, Node 22, só o Chromium, dependências mínimas |
| [#3](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/3) | Arquitetura | Page objects + cliente de API tipado + factories + fixtures; asserções só nos specs |
| [#4](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/4) | Flakiness e isolamento | Dados únicos, login via API com token injetado, espera fixa bloqueada no lint, teardown no `afterEach`, sem retries |
| [#5](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/5) | Processo | Fluxo por issue, gate de merge, critérios de revisão, limite de 3 rodadas |

Decisões ajustadas durante o trabalho:
- **#5, nome das branches:** passou a ser `HelderSousa07/issue-<n>-<slug>`, que é o nome que o Orca dá ao worktree. Assim não existe uma segunda branch por worktree.
- **#2, `@types/node`:** entrou na lista de dependências permitidas. O motivo foi o bloqueio 1 do Sol no PR #16: o pacote só traz tipos, e sem ele o `tsc` não compila.

## Plano e paralelismo

| Onda | Issues | Execução |
|---|---|---|
| 0 | #2–#5 decisões | coordenador |
| 1 | #6 fundação, que fecha #7 (CI), #8 (A1) e #9 (B1) | 1 Neon: caminho crítico |
| 2 | #10 A2, #11 A3, #12 B2, #13 B3, #14 README | 5 Neons em paralelo |
| 3 | #15 este registro | coordenador |

A fundação já incluiu um cenário de API (A1) e um de UI (B1). Assim o CI teve testes reais desde o primeiro PR, e os page objects ficaram prontos antes da onda paralela, sem conflito de arquivos.

## Linha do tempo

| Horário | Evento |
|---|---|
| 13:50 | Helder entrega o desafio e as regras ao coordenador |
| 13:57 | Coordenador confirma o `gh` autenticado e os agentes no Orca; faz `git init` e o commit inicial, e cria o repositório privado |
| 14:03 | Issues #1–#15 criadas, com as sub-issues ligadas; plano apresentado ao Helder |
| 14:05 | Helder aprova o plano |
| 14:06 | Neon despachado na #6 |
| 14:10 | Neon pergunta sobre o trailer e a branch; o trailer vai para o Helder |
| 14:16 | Neon termina a implementação local e espera o trailer |
| 14:20 | Helder decide o trailer; Neon faz os commits e o push |
| 14:21 | PR #16 aberto, CI verde em 50 s |
| 14:22 | Sol despachado para revisar o #16 |
| 14:27 | Sol: MUDANÇAS NECESSÁRIAS (3 bloqueios) |
| 14:28 | Coordenador resolve o bloqueio 1 (decisão); bloqueios 2 e 3 voltam ao Neon |
| 14:30 | Neon corrige (`e0b2e1f`); CI verde |
| 14:33 | Sol: APROVADO |
| 14:34 | Merge do #16; issues #6–#9 fechadas; onda 2 despachada (5 Neons) |
| 14:40 | PR #17 (A2, #10) aberto: só o spec novo, CI verde |
| 14:41 | Sol despachado para revisar o #17 |
| 14:42 | PR #18 (A3, #11) aberto: spec + `listArticles` no cliente, CI verde; Sol despachado para revisar |
| 14:43 | PR #19 (README, #14) aberto: Neon rodou cada comando documentado, CI verde; Sol despachado para revisar |
| 14:43 | PR #20 (B2, #12) aberto: spec + 2 métodos de page object, CI verde; Sol despachado para revisar |
| 14:46 | PR #21 (B3, #13) aberto. Achados da investigação: POST sai com barra final (`/api/articles/`); após o 500 a SPA reabilita o formulário e preserva os campos; mensagem de erro só aparece se o corpo do 500 tiver `errors`. CI verde |
| 14:47 | Sol despachado para revisar o #21. Todos os 5 PRs da onda 2 abertos em ~13 min; 5 revisões em paralelo |
| 14:47 | Sol: #17 MUDANÇAS NECESSÁRIAS (createdAt aceitava 30 de fevereiro); devolvido ao Neon |
| 14:49 | Sol: #20 APROVADO na 1ª rodada (simulou duas falhas de UI: teardown fez DELETE 204 e GET 404 nos dois slugs; estável com 1 e 2 workers). Merge do #20; #12 fechada |
| 14:50 | Sol: #19 (README) MUDANÇAS NECESSÁRIAS (3 imprecisões de texto) e #18 (A3) MUDANÇAS NECESSÁRIAS (falso negativo na prova de não criação; header herdável). Coordenador ajusta o critério da #11; ambos voltam aos Neons, com rebase na main |
| 14:53 | Sol: #17 rodada 2 MUDANÇAS NECESSÁRIAS. A correção (sugerida pelo coordenador) ficou estreita demais e rejeitava ISO 8601 válido com fuso ou sem ms. O coordenador manda uma receita exata para a última rodada |
| 14:54 | Sol: #21 (B3) MUDANÇAS NECESSÁRIAS (mensagem oculta passaria; seletor CSS evitável); devolvido ao Neon |
| 14:56 | Sol: #19 (README) APROVADO na rodada 2. O merge fica para o fim, depois da checagem final contra A2, A3 e B3 integrados |
| 14:57 | #18 corrigido (4dab6fe): `src/api` voltou a ficar igual à main; fixture de contexto anônimo. Sol revalida |
| 14:58 | #17 corrigido (ce1c756) com a receita; Sol revalida (rodada 3, a última) |
| 14:58 | #21 corrigido (9a7b8a4); Sol revalida |
| 14:59 | Sol: #18 APROVADO na rodada 2 (provou em loopback que nenhum Authorization vaza nas chamadas anônimas). Merge do #18; #11 fechada |
| 15:00 | Sol: #17 APROVADO na rodada 3. Merge do #17; #10 fechada |
| 15:01 | Sol: #21 APROVADO na rodada 2 (a simulação da mensagem oculta agora falha no `toBeVisible`). Merge do #21; #13 fechada. Os 6 cenários estão na main |
| 15:01 | Neon do README faz rebase e confere o texto contra os specs integrados |
| 15:05 | CI da `main` verde nos 4 merges da onda 2. O Sol faz a conferência final do README; o coordenador abre o PR deste registro (#15) |
| 15:06 | PR #22 (este registro, #15) aberto; Sol despachado para checar a fidelidade |
| 15:07 | Sol: #19 (README) APROVADO na conferência final contra os specs integrados (10/10 testes). Merge do #19; #14 fechada |
| depois | Merge deste PR (#22) depois da aprovação do Sol. O horário fica no histórico do GitHub. Em seguida, o Helder aprova tornar o repositório público |

## Rodadas de revisão

### PR #16: fundação, CI, A1 e B1 (2 rodadas)

**Rodada 1, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/16#pullrequestreview-6304194766)).

O Sol também confirmou de forma independente, com dois usuários, que o Global Feed autenticado mostra só os artigos do próprio usuário mais os artigos-semente. Esse era o ponto que deixaria o B1 instável se fosse falso.

| Bloqueio | Como o Sol provou | Resolução |
|---|---|---|
| `@types/node` fora da lista da #2 | `npm ls @types/node` | O coordenador ajustou a decisão #2: o pacote só traz tipos e é necessário para o `tsc` |
| A1 aceitaria um 403 com `token` na raiz do corpo | Rodou o teste contra uma resposta simulada com `token` na raiz, e o teste passou | O Neon passou a validar a estrutura de erro e a ausência de qualquer token |
| B1 validava o status antes de guardar o slug, então um status inesperado deixaria o artigo sem limpeza | Simulou HTTP 200 com slug: o `afterEach` fez zero DELETEs | O Neon passou a registrar o slug antes de validar o 201 |
| Sugestão: `ApiResponse.raw` sem uso | Leitura do código | Removido |

**Rodada 2, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/16#pullrequestreview-6304299788)). O Sol repetiu as mesmas simulações contra o código corrigido.

### PR #17: A2, contrato do artigo

**Rodada 1, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/17#pullrequestreview-6304480695)).

| Item | Como o Sol provou | Resolução |
|---|---|---|
| Bloqueio: `createdAt`/`updatedAt` aceitavam uma data impossível | Simulou `2030-02-30T12:00:00.000Z` com o relógio em 2 de março: `Date.parse` normalizou a data e o teste passou | Exigir ida e volta: `new Date(v).toISOString() === v` |
| Sugestão: um slug de tipo errado levava o teardown a `DELETE /articles/123` | Simulou `slug: 123` | Validar que o slug é uma string não vazia antes de guardá-lo |

**Rodada 2, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/17#pullrequestreview-6304599687)). As duas correções funcionaram, mas a de data criou um problema novo. A sugestão de ida e volta do coordenador era estreita demais e virou uma regex que só aceitava UTC com milissegundos. Com isso, o teste rejeitava `2030-03-02T08:00:00-04:00` e `2030-03-02T12:00:00Z`, que são ISO 8601 válidos. A lição é que o coordenador também erra, e a revisão pegou. Para não estourar o limite de rodadas, o coordenador mandou uma receita exata: regex ISO 8601 com fuso, validação de calendário pelos componentes, `Date.parse` e recência.

**Rodada 3, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/17#pullrequestreview-6304708025)). O spec aceitou os timestamps ISO válidos (com fuso e sem milissegundos) e rejeitou o 30 de fevereiro e o slug numérico.

### PR #20: B2, isolamento e teardown (1 rodada)

**Rodada 1, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/20#pullrequestreview-6304511339)). O Sol rodou a suíte com 2 workers (6/6, com `--repeat-each=3`) e com 1 worker (2/2), o que significa o mesmo usuário nos dois testes. Também injetou duas falhas intencionais de UI e confirmou que o `afterEach` excluiu os dois artigos (DELETE 204) e que o GET seguinte deu 404.

### PR #18: A3, controle de acesso

**Rodada 1, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/18#pullrequestreview-6304529009)).

| Bloqueio | Como o Sol provou | Resolução |
|---|---|---|
| A prova de que o POST sem token não criou o artigo, feita via `GET /articles` por título, dava falso negativo | Criou um artigo de controle (200 por slug), e a listagem anônima não o mostrou. Num controle local, o spec falhou com o título na 1ª página e passou com ele na posição 51 | O coordenador corrigiu o próprio critério da #11: um artigo anônimo não teria autor, então não há leitura confiável. A checagem e o `listArticles` saem; a prova de que a operação não teve efeito fica no DELETE |
| Chamadas "sem token" herdariam um `Authorization` padrão do contexto | Capturou as requisições em loopback com `extraHTTPHeaders` configurado: o header saiu e o spec aceitou o 401 | Usar um contexto HTTP explicitamente anônimo |

**Rodada 2, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/18#pullrequestreview-6304697178)). O Sol repetiu a captura em loopback com um `Authorization` padrão configurado: POST, DELETE e GET anônimos saíram sem o header, e o setup e o teardown continuaram autenticados.

### PR #19: README

**Rodada 1, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/19#pullrequestreview-6304525078)). O Sol rodou cada comando documentado no PowerShell e no Git Bash, abriu o relatório e um trace. Os bloqueios eram de precisão do texto:
- `API_URL` sozinho não muda o backend da SPA.
- O lint trava `page.waitForTimeout()`, mas não `sleep()` do Node.
- Uma falha antes do Playwright não gera artefatos.

Resolução: o texto foi corrigido para não prometer mais do que o código faz.

**Rodada 2, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/19#pullrequestreview-6304619796)). O Sol conferiu o B2 integrado e a compatibilidade com o ajuste da #11.

**Conferência final, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/19#pullrequestreview-6304811435)). Depois do merge de todos os specs, o Neon fez rebase e corrigiu a única divergência, a descrição do mock e do comportamento do B3. O Sol conferiu o README inteiro contra o código final.

### PR #21: B3, erro 500 simulado

**Rodada 1, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/21#pullrequestreview-6304599445)). O Sol confirmou que as asserções de "não quebrou" pegam regressões: simulou uma saída do editor e um `pageerror`, e o teste falhou nos dois casos, como esperado.

| Bloqueio | Como o Sol provou | Resolução |
|---|---|---|
| Mensagem de erro oculta passaria no teste | Forçou largura e altura zero na mensagem: `toHaveText` continuou verde | Acrescentar `toBeVisible()` |
| Locator da tag com CSS (`.tag-list`) quando havia alternativa semântica | `getByText(tag, { exact: true })` acha um único elemento visível | Usar `getByText` com uma tag única vinda da factory |

**Rodada 2, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/21#pullrequestreview-6304714354)). A simulação da mensagem oculta passou a falhar no `toBeVisible`, a tag usa texto exato e o segundo POST confirma o título editado.

## Intervenções do Helder

| # | Quando | O quê | Por quê |
|---|---|---|---|
| 1 | 13:50 | Entregou o desafio, os papéis e as regras inegociáveis | Início |
| 2 | 14:05 | Aprovou o plano. Definiu o backup do Neon, caso o Antigravity estoure o limite: Claude com Sonnet em esforço alto | Gate pedido por ele antes do primeiro despacho |
| 3 | 14:20 | Decidiu o trailer do Neon | O Antigravity não tem trailer padrão e inventar e-mail estava vetado: decisão dele |
| 4 | 14:36 | Pediu uma previsão e avisou que a entrega tem de sair hoje (último dia do prazo) | O coordenador antecipou este registro e passou a fazer o merge de cada PR assim que aprovado |

Fora essas intervenções, nenhuma decisão técnica precisou do Helder. Os ajustes de critério (#2, #5, #10 e #11) foram decididos pelo coordenador a partir das revisões do Sol. A divergência mais longa, a validação de data da A2, fechou na 3ª rodada, dentro do limite, sem precisar escalar.

## Problemas encontrados

- **Aprovação de PR com a mesma conta:** o GitHub não permite. O veredito passou a ir na primeira linha de uma review do tipo `COMMENT`.
- **Proteção de branch:** indisponível em repositório privado no plano gratuito. O gate ficou com o coordenador.
- **Orca e git:** o Orca tinha registrado a pasta como projeto do tipo "folder". Depois do `git init` e do push, reconheceu o Git e o remoto sozinho, e os worktrees por worker funcionaram.
- **Resposta à pergunta do Neon:** a resposta sobre o trailer não pôde ir como `reply`, porque a pergunta já tinha uma resposta parcial. Foi enviada como mensagem nova à tarefa do worker.
- **Aviso que virou tarefa:** no Orca, uma mensagem a um worker que já terminou vira uma tarefa nova. Um aviso do coordenador ao Sol ("aguarde a correção") gerou um despacho vazio. Dali em diante, o revisor só recebeu mensagens com trabalho a fazer.
- **Erro do coordenador:** a correção de data sugerida ao Neon na A2 era estreita demais e rejeitava ISO 8601 válido. O Sol pegou na revisão seguinte.
- **Critério mal escrito pelo coordenador:** a #11 pedia provar a não criação de um artigo anônimo por listagem, o que é impossível de forma confiável. O Sol mostrou o falso negativo, e o critério foi corrigido.

## Números

| Métrica | Valor |
|---|---|
| Tempo total, do desafio aos 6 cenários na `main` | 13:50 → 15:01 (1h11) |
| Fundação (#6), do despacho ao merge | 28 min |
| Onda 2, do despacho aos 5 PRs abertos (em paralelo) | 13 min |
| PRs | 7 (#16–#21 e este) |
| Rodadas de revisão do Sol (#16–#21) | 12, mais a conferência final do README |
| Bloqueios levantados pelo Sol e resolvidos | 12 |
| Intervenções do Helder | 4 (mais a aprovação para tornar o repositório público) |
| Commits de trabalho com `Co-Authored-By` (até a onda 2) | 15 de 15 (14 do Neon, 1 do Claude). Os merge commits são criados pelo GitHub no merge do coordenador |

## O que a revisão pegou

Quase todos os bloqueios do Sol eram defeitos que deixariam um teste verde por engano:
- um token na raiz da resposta de erro;
- uma data impossível;
- uma mensagem de erro invisível;
- uma listagem que nunca encontraria o artigo;
- um header herdado.

Em cada caso, o Sol provou o problema com uma resposta simulada ou capturando as requisições, e repetiu a prova depois da correção.
