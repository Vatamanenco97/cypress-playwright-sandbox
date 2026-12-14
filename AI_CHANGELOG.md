# AI_CHANGELOG.md — хронология изменений

Дополнительная история для восстановления контекста. Формат: дата, что сделано, зачем.

## 2026-12-14

### Initial commit (`2774747`)
Стартовая заготовка песочницы Cypress + Playwright с BDD (Gherkin), общие features для UI (the-internet login) и API (Postman Echo).

### refactor(bdd): state в мире, унифицированные логи (`4be461a`)
Состояние сценария (response и т.п.) перенесено в `BddWorld` вместо свободных переменных в степ-файлах; логи взаимодействия с SUT унифицированы через `bdd/log.ts`. Зачем: мир — единый контракт для обоих ранеров, состояние сценария должно жить в одном месте.

### chore: экспорт сессии (`f6b3a0c`)
Добавлен `util/exp` — утилитарный экспорт предыдущей агентской сессии (служебный файл, не часть фреймворка).

### refactor(bdd): переименование модуля степов (`17aa413`)
`bdd/steps/index.ts` → `bdd/steps/StepDefinitions.ts`. Почему: `index.ts` неinformative; в Java-мире аналог — класс StepDefinitions. (Позже приведено к TS-конвенции — см. ниже.)

### refactor: конвенции нейминга файлов (`a7323c5`)
Итоговые имена: `bdd/steps/stepDefinitions.ts`, `cypress/steps/cypressSteps.ts`, `playwright/steps/playwrightSteps.ts`. Правило: camelCase для модулей, PascalCase только для файлов с типом/классом как главным экспортом (`BddWorld.ts`). Обновлены ссылки: импорты в обоих ранерах, `.cypress-cucumber-preprocessorrc.json`, `playwright.config.ts` (глоб bddgen), README. Проверка после переименований: tsc ✓, bddgen ✓, Playwright 2/2 ✓, Cypress 2/2 ✓.

Замечание: при первом коммите case-rename `bdd/steps/StepDefinitions.ts → stepDefinitions.ts` потерялся из-за pathspec; исправлен amend'ом того же коммита.

### docs: файлы памяти агента (`6c6712e` и следующий)
- `AI_CONTEXT.md` — рабочая память проекта (цель, структура, решения, команды, нерешённое).
- `AGENTS.md` — автозагружаемые инструкции: читать `AI_CONTEXT.md` перед задачей, сверять с реальным состоянием, поддерживать актуальность после значимых этапов.
- `AI_CHANGELOG.md` — этот файл.

## Предпочтения пользователя (зафиксированы)

- Нейминг — по TS-конвенциям + информативность.
- `playwright-report/` генерировать, но не прикладывать к ответам/не открывать во встроенном браузере.
- Объяснения — через призму Java (пользователь изучает TS).

## Состояние на конец записи

- `origin/master` = `f6b3a0c`; локально впереди: `17aa413`, `a7323c5`, `6c6712e` (+ коммит с AGENTS.md/AI_CHANGELOG.md). Не запушено.
- Тесты зелёные: Cypress 2/2, Playwright 2/2.