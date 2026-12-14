# AI_CONTEXT.md — рабочая память проекта

> Обновлять после каждого значимого этапа. Читать в начале сессии и сверять с реальным состоянием проекта.

## Схема памяти агента

- `AGENTS.md` — автозагружается, инструкция: читать `AI_CONTEXT.md` перед задачей, сверять с реальным состоянием, поддерживать файлы в актуальном состоянии.
- `AI_CONTEXT.md` — текущее рабочее состояние (этот файл).
- `AI_CHANGELOG.md` — хронология изменений для глубокого восстановления контекста.

## Цель проекта

Учебная песочница: одна BDD-спецификация (Gherkin) исполняется двумя ранерами — Cypress (@badeball/cypress-cucumber-preprocessor) и Playwright (playwright-bdd). Логика шагов и сценарии общие, ранеры — тонкие адаптеры. Пользователь — Java-разработчик без практики TypeScript: объяснения давать через аналоги Java.

## Структура проекта

```text
features/
  api/echo.feature              # @api — Postman Echo GET /get?foo=bar
  ui/login.feature              # @ui — the-internet.herokuapp.com login
bdd/                            # раннер-агностичная реализация
  config.ts                     # baseURL, echoBaseURL
  log.ts
  steps/stepDefinitions.ts      # общие планы шагов (login + echo) как списки операций
  world/
    BddWorld.ts                 # контракт мира + типы ResponseLike, BddState, StepOperation
    cypressWorld.ts             # реализация на cy.*
    playwrightWorld.ts          # реализация на page/request
cypress/
  support/{e2e.ts, commands.ts}
  steps/cypressSteps.ts         # Gherkin-биндинги -> bdd/steps, выполнение через cy.then()
playwright/
  steps/fixtures.ts             # фикстура world из page/request
  steps/playwrightSteps.ts      # Gherkin-биндинги, последовательный await операций
playwright.config.ts            # bddgen steps: ["playwright/steps/**/fixtures.ts", "playwright/steps/**/playwrightSteps.ts"]
.cypress-cucumber-preprocessorrc.json  # stepDefinitions: ["cypress/steps/cypressSteps.ts"]
util/exp                        # утилитарный экспорт (не трогать, gitignore не покрывает)
```

## Принятые решения

1. **Нейминг файлов**: camelCase для модулей (`stepDefinitions.ts`, `cypressSteps.ts`, `playwrightSteps.ts`, `config.ts`, `log.ts`); PascalCase только там, где главный экспорт — тип/интерфейс (`BddWorld.ts`). Это конвенция TS (PascalCase резервируется под классы/компоненты).
2. **Архитектура переиспользования**: `bdd/steps/stepDefinitions.ts` содержит раннер-агностичные планы шагов; каждый ранер только мапит фразы Gherkin на эти планы и исполняет по-своему (Cypress — цепочка `cy.then()`, Playwright — последовательный `await`).
3. **Операция мира**: `StepOperation<T>` — единый контракт действий над `BddWorld`.
4. `playwright.config.ts` в `steps` включает и `fixtures.ts`, и `playwrightSteps.ts` — иначе bddgen не находил кастомный test.
5. Удалён `baseUrl` у playwright (источник warning'а); URL берутся из `bdd/config.ts`.

## История коммитов (последние)

```text
3449823 docs: add AGENTS.md and AI_CHANGELOG.md for agent context workflow
6c6712e docs: add AI_CONTEXT.md working memory file
a7323c5 refactor: align file names with TypeScript naming conventions  (включая case-rename bdd/steps)
17aa413 refactor(bdd): rename steps entry module to StepDefinitions
f6b3a0c chore: add previous agent session export                        <- origin/master здесь
```

**НЕ ЗАПУШЕНО**: `17aa413`, `a7323c5`, `6c6712e`, `3449823` живут только локально. Пуш делать по просьбе пользователя.

## Команды и проверки

```powershell
# Node не в PATH — добавлять каталог:
$env:PATH = "C:\Users\Valentin\AppData\Local\Programs\Strata\node;" + $env:PATH

node_modules\.bin\tsc.cmd --noEmit -p tsconfig.json   # typecheck
node_modules\.bin\bddgen.cmd                          # генерация .features-gen
node_modules\.bin\playwright.cmd test                 # Playwright (2 passed)
node_modules\.bin\cypress.cmd run                     # Cypress (2 passed)
```

npm-скрипты: `cy:run`, `cy:run:ui`, `cy:run:api`, `pw:test`, `pw:test:ui`, `pw:test:api`, `pw:report`.
В PowerShell аргументы с `@` кавычить: `"--grep=@api"`.

Последняя полная проверка (после переименований): tsc=0, bddgen=0, Playwright 2/2, Cypress 2/2.

## Предпочтения пользователя

- Отчёт `playwright-report/` генерировать как обычно, но **не прикладывать к сообщениям** и не открывать во встроенном браузере (показывается пустым; корректный просмотр — `npm run pw:report`).
- Нейминг — по TS-конвенциям + информативность.
- Deep-объяснения через призму Java приветствуются.

## Известные обстоятельства среды

- Node.js: `C:\Users\Valentin\AppData\Local\Programs\Strata\node\node.exe` (в PATH нет).
- Docker Desktop установлен, демон обычно не запущен (не используется).
- Cypress 14.5.4 закэширован в `%LOCALAPPDATA%\Cypress\Cache`; браузеры Playwright в `%LOCALAPPDATA%\ms-playwright`.
- `.features-gen/` и `playwright-report/`, `test-results/` — генерируемые артефакты, gitignore.

## Нерешённое / следующие шаги

- Отправить `17aa413`, `a7323c5`, `6c6712e`, `3449823` на origin по запросу пользователя.
- Механизм долговременной памяти проверен пользователем через контрольный файл `MEMORY_TEST.md` (одноразовый, удалить после проверки).
- Пользователь изучает архитектуру: возможен следующий шаг — подробный trace одного сценария или шпаргалка-гайд (обсуждалось, выбор не сделан).