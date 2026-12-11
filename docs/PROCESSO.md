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
| [#4](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/4) | Flakiness e isolamento | Dados únicos, login via API com token injetado, espera fixa proibida (o lint trava `page.waitForTimeout()`; `sleep()` e similares são fiscalizados na revisão), teardown no `afterEach`, sem retries |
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

Fontes de cada horário:
- abertura de PR, publicação de review e merge: `createdAt`, `submitted_at` e `mergedAt` do GitHub;
- commits: horário do commit;
- despachos e mensagens: registros do Orca;
- eventos marcados com *: relato do coordenador, sem registro independente.

| Horário | Evento |
|---|---|
| 13:50* | Helder entrega o desafio e as regras ao coordenador |
| 13:57:36 | Repositório privado criado, depois do commit inicial (`AGENTS.md`, `CLAUDE.md`, `.claude/`) |
| 14:00:39 | Issue #1 criada. As issues #2–#15 vêm em seguida, até 14:01:08, e depois as sub-issues são ligadas |
| 14:05* | Helder aprova o plano e define o backup do Neon |
| 14:06:15 | Neon despachado na #6 |
| 14:10* | Neon pergunta sobre o trailer e a branch; a pergunta do trailer vai para o Helder |
| 14:19:13 | Decisão do Helder sobre o trailer repassada ao Neon |
| 14:20:10 | PR #16 (#6, #7, #8, #9) aberto |
| 14:21:06 | CI do #16 verde (50 s) |
| 14:27:31 | Review do #16, rodada 1: MUDANÇAS NECESSÁRIAS (3 bloqueios) |
| 14:28:32 | Coordenador ajusta a decisão #2 (`@types/node`); os outros 2 bloqueios voltam ao Neon |
| 14:30:35 | Correção do Neon (`e0b2e1f`) |
| 14:33:54 | Review do #16, rodada 2: APROVADO |
| 14:34:21 | Merge do #16; issues #6–#9 fechadas |
| 14:34:32 | Onda 2 despachada: 5 Neons em paralelo (#10–#14) |
| 14:38:54 | PR #17 (A2, #10) aberto |
| 14:40:12 | PR #18 (A3, #11) aberto |
| 14:41:20 | PR #19 (README, #14) aberto |
| 14:41:57 | PR #20 (B2, #12) aberto |
| 14:45:29 | PR #21 (B3, #13) aberto. Achados da investigação: o POST sai com barra final (`/api/articles/`); depois do 500 a SPA reabilita o formulário e preserva os campos; a mensagem de erro só aparece se o corpo do 500 tiver `errors` |
| 14:46:42 | Review do #17, rodada 1: MUDANÇAS NECESSÁRIAS (`createdAt` aceitava 30 de fevereiro) |
| 14:48:40 | Review do #20, rodada 1: APROVADO |
| 14:49:25 | Review do #19, rodada 1: MUDANÇAS NECESSÁRIAS (3 imprecisões de texto) |
| 14:49:31 | Merge do #20; #12 fechada |
| 14:49:38 | Review do #18, rodada 1: MUDANÇAS NECESSÁRIAS (falso negativo na prova de não criação; header herdável) |
| 14:49:56 | Correção do Neon no #17 (`6574199`) |
| 14:50:51 | Coordenador ajusta o critério da #11 |
| 14:52:05 | Correção do Neon no #19 (`03f3887`) |
| 14:53:35 | Review do #21, rodada 1: MUDANÇAS NECESSÁRIAS (mensagem oculta passaria; seletor CSS evitável) |
| 14:53:36 | Review do #17, rodada 2: MUDANÇAS NECESSÁRIAS (a correção rejeitava ISO 8601 válido) |
| 14:54:29 | O coordenador manda ao Neon do #17 a receita exata de validação ISO |
| 14:54:50 | Review do #19, rodada 2: APROVADO. O merge fica para depois da conferência final |
| 14:55:51 | Correção do Neon no #18 (`4dab6fe`) |
| 14:56:42 | Correção do Neon no #21 (`9a7b8a4`) |
| 14:56:46 | Correção do Neon no #17 (`ce1c756`), seguindo a receita |
| 14:59:27 | Review do #18, rodada 2: APROVADO |
| 14:59:51 | Merge do #18; #11 fechada |
| 15:00:07 | Review do #17, rodada 3: APROVADO |
| 15:00:30 | Review do #21, rodada 2: APROVADO |
| 15:00:33 | Merge do #17; #10 fechada |
| 15:00:57 | Merge do #21; #13 fechada. Os 6 cenários estão na `main` |
| 15:01:22 | Rebase final do README sobre a `main` integrada |
| 15:03:21 | Ajuste do README à descrição real do B3 (`b588390`) |
| 15:05 | Sol despachado para a conferência final do README |
| 15:06:31 | PR #22 (este registro, #15) aberto |
| 15:06:52 | Review do #19, conferência final: APROVADO |
| 15:07:15 | Merge do #19; #14 fechada |
| depois | Merge deste PR (#22), com o horário no histórico do GitHub. Quando este registro foi escrito, a aprovação do Helder para tornar o repositório público ainda estava pendente |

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
| Bloqueio: `createdAt`/`updatedAt` aceitavam uma data impossível | Simulou `2030-02-30T12:00:00.000Z` com o relógio em 2 de março: `Date.parse` normalizou a data e o teste passou | 1ª tentativa: exigir ida e volta com `toISOString()`. A solução final, da rodada 2, valida o calendário pelos componentes e exige `Z` ou deslocamento de fuso; só a fração de segundo é opcional |
| Sugestão: um slug de tipo errado levava o teardown a `DELETE /articles/123` | Simulou `slug: 123` | Validar que o slug é uma string não vazia antes de guardá-lo |

**Rodada 2, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/17#pullrequestreview-6304599687)). As duas correções funcionaram, mas a de data criou um problema novo. A sugestão de ida e volta do coordenador era estreita demais e virou uma regex que só aceitava UTC com milissegundos. Com isso, o teste rejeitava `2030-03-02T08:00:00-04:00` e `2030-03-02T12:00:00Z`, que são ISO 8601 válidos. A lição é que o coordenador também erra, e a revisão pegou. Para não estourar o limite de rodadas, o coordenador mandou uma receita exata: regex ISO 8601 com fuso, validação de calendário pelos componentes, `Date.parse` e recência.

**Rodada 3, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/17#pullrequestreview-6304708025)). O spec aceitou os timestamps ISO válidos (com fuso e sem milissegundos) e rejeitou o 30 de fevereiro e o slug numérico.

### PR #20: B2, isolamento e teardown (1 rodada)

**Rodada 1, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/20#pullrequestreview-6304511339)). O Sol rodou o spec `tests/e2e/data-isolation.spec.ts` com 2 workers e `--repeat-each=3` (6/6) e com 1 worker (2/2), o que significa o mesmo usuário nos dois testes. A suíte completa passou 5/5. Também injetou duas falhas intencionais de UI e confirmou que o `afterEach` excluiu os dois artigos (DELETE 204) e que o GET seguinte deu 404.

### PR #18: A3, controle de acesso

**Rodada 1, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/18#pullrequestreview-6304529009)).

| Bloqueio | Como o Sol provou | Resolução |
|---|---|---|
| A prova de que o POST sem token não criou o artigo, feita via `GET /articles` por título, dava falso negativo | Criou um artigo de controle (200 por slug), e a listagem anônima não o mostrou. Num controle local, o spec falhou corretamente com o título na 1ª página, mas passou com ele na posição 51 | O coordenador corrigiu o próprio critério da #11: um artigo anônimo não teria autor, então não há leitura confiável. A checagem e o `listArticles` saem; a prova de que a operação não teve efeito fica no DELETE |
| Chamadas "sem token" herdariam um `Authorization` padrão do contexto | Capturou as requisições em loopback com `extraHTTPHeaders` configurado: o header saiu e o spec aceitou o 401 | Usar um contexto HTTP explicitamente anônimo |

**Rodada 2, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/18#pullrequestreview-6304697178)). O Sol repetiu a captura em loopback com um `Authorization` padrão configurado: POST, DELETE e GET anônimos saíram sem o header, e o setup e o teardown continuaram autenticados.

### PR #19: README

**Rodada 1, MUDANÇAS NECESSÁRIAS** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/19#pullrequestreview-6304525078)). O Sol rodou cada comando documentado no PowerShell e no Git Bash, abriu o relatório e um trace. Os bloqueios eram de precisão do texto:
- `API_URL` sozinho não muda o backend da SPA.
- O lint trava `page.waitForTimeout()`, mas não `sleep()` do Node.
- Uma falha antes do Playwright não gera artefatos.

Resolução: o texto foi corrigido para não prometer mais do que o código faz.

**Rodada 2, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/19#pullrequestreview-6304619796)). O Sol conferiu o B2 integrado e a compatibilidade com o ajuste da #11.

**Conferência final, APROVADO** ([review](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/pull/19#pullrequestreview-6304811435)). Depois do merge de todos os specs, o Neon fez rebase e corrigiu a única divergência, a descrição do mock e do comportamento do B3. O Sol conferiu o README inteiro contra o código final. No B3, o reenvio efetivo é exercitado no caso em que o 500 traz `errors`; no caso sem `errors`, o teste verifica a edição e o botão habilitado.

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

Fora essas intervenções, nenhuma decisão técnica precisou do Helder. Os ajustes de decisão e critério (#2, #5 e #11) foram decididos pelo coordenador, os de #2 e #11 a partir das revisões do Sol. O critério da #10 não mudou: o que mudou na A2 foi a implementação do spec. A divergência mais longa, a validação de data da A2, fechou na 3ª rodada, dentro do limite, sem precisar escalar.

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
| Tempo total, do desafio aos 6 cenários na `main` | 13:50* → 15:00:57 (cerca de 1h11) |
| Fundação (#6), do despacho ao merge | 28 min 06 s (14:06:15 → 14:34:21) |
| Onda 2, do despacho ao último dos 5 PRs abertos (em paralelo) | 10 min 57 s (14:34:32 → 14:45:29) |
| PRs | 7 (#16–#21 e este) |
| Rodadas de revisão do Sol (#16–#21) | 12, mais a conferência final do README |
| Bloqueios levantados pelo Sol e resolvidos | 12 |
| Intervenções do Helder | 4 (mais a aprovação para tornar o repositório público) |
| Commits de trabalho (sem merge) com `Co-Authored-By`, em `12527e3` (fim da onda 2, com o README) | 18 de 18 (17 do Neon, 1 do Claude). Os commits deste PR também têm o trailer. Os merge commits são criados pelo GitHub no merge do coordenador |

## O que a revisão pegou

Os 12 bloqueios incluem imprecisões do README, um seletor CSS, uma dependência fora da lista e um teste que falhava com uma resposta válida (o ISO com fuso na A2). Cinco deles eram falsos verdes, testes que passariam por engano:
- um token na raiz da resposta de erro aceito na A1;
- uma data impossível aceita na A2;
- uma mensagem de erro invisível aceita no B3;
- uma listagem que podia omitir um artigo existente, por visibilidade ou paginação, na A3;
- um header `Authorization` herdado nas chamadas "sem token" da A3.

Nesses casos, o Sol provou o problema com uma resposta simulada ou capturando as requisições. Depois da correção, repetiu a mesma prova, com uma exceção: na A3, a prova por listagem saiu do spec, e a segunda revisão verificou a checagem que a substituiu (simulando um `401` com `article` no corpo).
