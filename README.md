# Conduit — Suíte de Testes de API e E2E com Playwright

Suíte enxuta de testes automatizados de integração/contrato de API e ponta a ponta (E2E) com **Playwright** e **TypeScript** para a aplicação pública [Conduit (Bondar Academy)](https://conduit.bondaracademy.com).

> **Aviso sobre o ambiente público:** os testes rodam contra `https://conduit.bondaracademy.com` e `https://conduit-api.bondaracademy.com/api` por padrão. Não execute testes de carga ou estresse contra esse ambiente.

## Pré-requisitos e instalação

- **Node.js `>= 22`** (LTS) e **npm**

```bash
git clone https://github.com/HelderSousa07/conduit-playwright-agentic-tests.git
cd conduit-playwright-agentic-tests
npm ci
npx playwright install chromium
```

> Em ambientes Linux/CI sem as bibliotecas de sistema do navegador, instale com `npx playwright install --with-deps chromium`.

## Comandos de execução

| Comando | O que faz |
|---|---|
| `npm test` | Executa toda a suíte (`api` + `e2e`) em modo headless |
| `npm run test:api` | Executa apenas os testes de API (projeto `api`, sem abrir navegador) |
| `npm run test:e2e` | Executa apenas os testes E2E no Chromium headless (projeto `e2e`) |
| `npm run test:headed` | Executa os testes E2E localmente com o navegador visível |
| `npm run report` | Abre o relatório HTML gerado em `playwright-report/` |
| `npm run lint` | Executa o ESLint (TypeScript + regras do `eslint-plugin-playwright`) |
| `npm run typecheck` | Valida a tipagem estrita com `tsc --noEmit` |

### Rodar em modo headless como no CI

Definir `CI=true` ativa `workers: 2`, `forbidOnly: true` e os reporters `github`, `list` e `html`:

```bash
# Linux / macOS (bash/zsh)
CI=true npm test
```

```powershell
# Windows (PowerShell)
$env:CI='true'; npm test
```

### Apontar para outro ambiente (`UI_URL` e `API_URL`)

Por padrão, `UI_URL` aponta para `https://conduit.bondaracademy.com` e `API_URL` para `https://conduit-api.bondaracademy.com/api`. `API_URL` altera o cliente HTTP usado pela suíte (setup de usuário, teardown e testes da Parte A), enquanto `UI_URL` define a URL da aplicação web aberta pelo navegador — por isso, ao apontar para outro ambiente, `UI_URL` precisa servir uma SPA configurada para o mesmo backend de `API_URL` (trocar apenas `API_URL` mantém a SPA usando o próprio backend):

```bash
# Linux / macOS (bash/zsh)
UI_URL=https://conduit.bondaracademy.com API_URL=https://conduit-api.bondaracademy.com/api npm test
```

```powershell
# Windows (PowerShell)
$env:UI_URL='https://conduit.bondaracademy.com'; $env:API_URL='https://conduit-api.bondaracademy.com/api'; npm test
```

## Cenários cobertos

| Parte | Cenário do desafio | Arquivo de teste | Issue |
|---|---|---|---|
| Parte A — API | Cadastro de usuário dinâmico (`POST /users`), login com validação de JWT (`POST /users/login`) e rejeição de senha inválida | [`tests/api/auth.spec.ts`](tests/api/auth.spec.ts) | [#8](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/8) |
| Parte A — API | Criação de artigo autenticado (`POST /articles`, status `201`) e validação de contrato da resposta | [`tests/api/article-contract.spec.ts`](tests/api/article-contract.spec.ts) | [#10](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/10) |
| Parte A — API | Controle de acesso: bloqueio (`401`) na criação (`POST /articles`) e exclusão (`DELETE /articles/:slug`) sem token | [`tests/api/access-control.spec.ts`](tests/api/access-control.spec.ts) | [#11](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/11) |
| Parte B — E2E | Fluxo crítico com autenticação programática via API, publicação pela UI e validação na página do artigo e no Global Feed | [`tests/e2e/publish-article.spec.ts`](tests/e2e/publish-article.spec.ts) | [#9](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/9) |
| Parte B — E2E | Isolamento de dados em paralelo com massa única, validação na UI e exclusão via API no `afterEach` (confirmando `404`) | [`tests/e2e/data-isolation.spec.ts`](tests/e2e/data-isolation.spec.ts) | [#12](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/12) |
| Parte B — E2E | Resiliência na publicação com erro `500` simulado (`POST /api/articles` com ou sem barra final): valida erro visível (com `errors`) ou lista vazia (sem `errors`), formulário preservado, reenvio e ausência de `pageerror` | [`tests/e2e/publish-failure.spec.ts`](tests/e2e/publish-failure.spec.ts) | [#13](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/13) |

## Arquitetura e estrutura de pastas

A solução usa **Page Object Model** na UI, um **cliente HTTP tipado** (`ConduitApi`) sobre o `APIRequestContext` nativo do Playwright, **factories de massa única** e **fixtures** (`test.extend`) que compõem as camadas e gerenciam autenticação. Page objects e cliente de API não fazem `expect`: todas as asserções ficam nos specs para manter explícito o que cada teste valida. O `playwright.config.ts` separa a execução em dois projetos — `api` (sem navegador) e `e2e` (apenas Chromium) — com dependências mínimas (sem faker nem validador externo de schema). Veja as decisões completas em [#2](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/2) e [#3](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/3).

```text
.
├── .github/workflows/ci.yml   # Pipeline de lint, typecheck e testes headless no GitHub Actions
├── docs/
│   └── PROCESSO.md            # Registro do processo de orquestração dos agentes (#15)
├── src/
│   ├── api/                   # ConduitApi (HTTP puro) e tipos dos contratos de API
│   ├── data/                  # Factories de usuário e artigo com dados únicos
│   ├── fixtures/              # test.extend: api, workerUser, authenticatedPage e page objects
│   └── pages/                 # Page Objects com locators semânticos e ações (Home, Editor, Article)
├── tests/
│   ├── api/                   # Specs da Parte A (projeto api)
│   └── e2e/                   # Specs da Parte B (projeto e2e, Chromium)
├── eslint.config.mjs          # Lint TypeScript + travas do eslint-plugin-playwright
├── playwright.config.ts       # Projetos api/e2e, paralelismo, reporters e retenção de artefatos
└── tsconfig.json              # Configuração estrita do TypeScript
```

## Como evitamos flakiness

As decisões anti-flakiness estão documentadas na [#4](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/4) e aplicadas em toda a suíte:

- **Dados únicos por execução e worker:** as factories em `src/data/` combinam `workerIndex` com prefixo de `crypto.randomUUID()`, evitando colisões entre execuções e workers paralelos.
- **Autenticação programática:** a fixture `workerUser` (`scope: 'worker'`) registra e autentica um usuário via API uma vez por worker, e `authenticatedPage` injeta o JWT no `localStorage` (`jwtToken`) via `page.addInitScript` antes do primeiro `goto`, sem passar pela tela de login.
- **Web-first assertions na UI e sincronismo explícito:** na UI, usamos asserções com reavaliação automática (`toBeVisible`, `toHaveURL`, `toHaveText`) e `page.waitForResponse` acoplado à ação que dispara a requisição; nos specs de API, status e contrato são validados diretamente com `toBe` e `toMatchObject`.
- **Zero esperas fixas (decisão #4 + trava no lint):** a decisão #4 proíbe tanto `waitForTimeout` quanto `sleep` ou timers fixos. O ESLint barra automaticamente `page.waitForTimeout()` via `playwright/no-wait-for-timeout: 'error'` em `src/` e `tests/` (além de `playwright/no-networkidle: 'error'` em `src/`), checado no CI; outras esperas fixas (como `sleep()` do Node) são barradas na revisão dos PRs.
- **Seletores resilientes:** prioridade para `getByRole`, `getByPlaceholder` e `getByText`; seletores CSS só aparecem quando a SPA não fornece landmark semântico e sempre com comentário explicando o motivo.
- **Teardown garantido no `afterEach`:** o slug criado é capturado assim que a resposta HTTP chega e excluído via `DELETE /articles/:slug` no `test.afterEach` (que falha se a exclusão falhar), limpando a massa mesmo quando uma asserção de UI falha.
- **Mock cirúrgico:** na simulação de falha `500`, `page.route` filtra o pathname `/api/articles` com ou sem barra final (`/\/api\/articles\/?$/`, pois a SPA envia `POST /api/articles/`), intercepta apenas `POST` e delega demais métodos (como `GET`) com `route.fallback()`, mantendo o restante do fluxo real. Quando o `500` retorna `{ errors }`, a SPA exibe a mensagem de erro no editor; sem `errors`, mantém a lista vazia — em ambos os casos permanece em `/editor`, preserva os campos preenchidos e habilitados para reenvio e não dispara `pageerror`.
- **Sem retries (`retries: 0`) e paralelismo controlado:** retries escondem testes instáveis; preferimos expor qualquer falha imediatamente com trace, screenshot e vídeo retidos sob demanda. O paralelismo (`fullyParallel: true`) fica limitado a `workers: 2` no CI para não sobrecarregar o ambiente público.

## CI (GitHub Actions)

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda em todo `push` e `pull_request` para a branch `main` (cancelando execuções anteriores no mesmo PR) e executa em sequência:

1. `npm ci` (Node.js 22 com cache npm)
2. `npm run lint`
3. `npm run typecheck`
4. `npx playwright install --with-deps chromium`
5. `npm test` em modo headless com `CI=true`

### Onde encontrar relatório e traces quando falha

Na aba **Actions** do repositório no GitHub, abra a execução desejada e vá até a seção **Artifacts** (retenção de 14 dias):

- **`playwright-report`**: relatório HTML gerado pelo Playwright, publicado quando o job não é cancelado e a pasta `playwright-report/` existe.
- **`playwright-failure-artifacts`**: publicado quando o job falha e os arquivos existem, reunindo `playwright-report/` e `test-results/` (traces, screenshots e vídeos configurados com `retain-on-failure` / `only-on-failure`).

Como ambos os passos de upload usam `if-no-files-found: ignore`, falhas anteriores à execução do Playwright (em `npm ci`, `npm run lint`, `npm run typecheck` ou na instalação do Chromium) não geram relatório nem traces e não publicam esses artefatos.

Para inspecionar um trace baixado localmente:

```bash
npx playwright show-trace caminho/para/trace.zip
```

## Feito por agentes de IA

Este repositório foi projetado, implementado e revisado por agentes de IA coordenados no **Orca**, deixando o processo de engenharia visível e auditável (incluindo `AGENTS.md`, `CLAUDE.md`, `.claude/` e commits com `Co-Authored-By`):

- **Claude (coordenador):** decisões técnicas, decomposição em issues, despacho paralelo de tarefas em worktrees isolados e merge após revisão aprovada e CI verde.
- **Neon (implementador — Gemini 4 Neon via Antigravity):** implementação da fundação, testes e documentação em branches dedicadas.
- **Sol (revisor):** revisão técnica dos PRs no GitHub com comentários inline e verificação de estabilidade (`--repeat-each=3`).

Links para acompanhar o processo:

- [Registro completo da orquestração (`docs/PROCESSO.md`)](docs/PROCESSO.md)
- [Issues do repositório](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues) — incluindo as decisões técnicas [#2 (stack)](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/2), [#3 (arquitetura)](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/3), [#4 (anti-flakiness)](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/4) e [#5 (fluxo e revisão)](https://github.com/HelderSousa07/conduit-playwright-agentic-tests/issues/5).
