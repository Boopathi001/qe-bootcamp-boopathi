# qe-bootcamp-boopathi
qe-bootcamp-repo

Cucumber BDD UI automation for https://www.demoblaze.com/, written in
TypeScript and driving the browser with Playwright.

## Setup

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm test              # all scenarios, headless (same as npm run bdd)
npm run bdd:headed    # watch the browser
npm run bdd:smoke     # only scenarios tagged @smoke
npx cucumber-js --tags "@smoke and not @wip"   # any tag expression
```

The HTML report is written to `reports/cucumber-report.html`. A screenshot is
attached for each failed scenario.

### Tags

- `@smoke`: the quick checks that CI runs on every merge to `main`. Tag a
  scenario `@smoke` to add it to that run.
- `@no-retry`: never retry this scenario.

## Environments, browsers and timeouts

Each environment has a file in `config/` (`qa.json`, `stage.json`,
`prod.json`) that sets the URL, browser, headless mode, video recording and
timeouts. Pick one with `ENV` (default `qa`):

```bash
npm run bdd:stage        # or bdd:qa / bdd:prod
```

These environment variables override one setting for a single run:

| Variable   | Values                                              |
|------------|-----------------------------------------------------|
| `ENV`      | `qa`, `stage`, `prod`, or any other file in `config/` |
| `BASE_URL` | any URL                                             |
| `BROWSER`  | `chromium`, `firefox`, `webkit`, `chrome`, `msedge` |
| `HEADED`   | `true` to show the browser                          |
| `VIDEO`    | `off`, `on`, `retain-on-failure`                    |

```bash
# Git Bash
ENV=stage BROWSER=webkit npm run bdd
# PowerShell
$env:ENV="stage"; $env:BROWSER="webkit"; npm run bdd
```

Timeouts, in milliseconds:
- `step`: one Cucumber step or hook
- `navigation`: page loads
- `action`: clicks, typing and other actions
- `expect`: assertions

Install a browser before first use, e.g. `npx playwright install webkit`.
`chrome` and `msedge` use the copy already installed on the machine.

To add an environment, copy a file in `config/` (for example to `uat.json`)
and run with `ENV=uat`.

## Retries

`retries` in the environment config sets how many times a failed scenario is
retried before it counts as failed: qa `1`, stage `1`, prod `2`. Set
`RETRIES=0` to turn retries off for a run. A scenario tagged `@no-retry` is
never retried. Each failed attempt keeps its own video (`...--attempt1--...`,
`...--attempt2--...`).

## CI (GitHub Actions)

[.github/workflows/tests.yml](.github/workflows/tests.yml) runs the `@smoke`
scenarios on every push or merge to `main`, against `qa` on Chromium. You can
also start it by hand from the Actions tab ("Smoke tests", then "Run
workflow") and pick the environment and browser.

The Cucumber report, including any failure videos, is uploaded as the
`cucumber-report-<env>-<browser>` artifact on the workflow run.

## Videos

`video` in the environment config controls recording. The default is
`retain-on-failure`: videos are kept only for failed scenarios. They are saved
to `reports/videos/<feature>--<scenario>--attempt<n>--<time>.webm` and
embedded in `reports/cucumber-report.html`, along with a screenshot.

## Layout

```
features/   Gherkin feature files (*.feature)
steps/      step definitions, plus world.ts (per-scenario state) and hooks.ts (browser lifecycle)
pages/      page objects used by the steps
locators/   one JSON file per page object (locators/HomePage.json -> pages/HomePage.ts)
testdata/   one JSON file per feature file, keyed by scenario name
config/     one JSON file per environment (qa, stage, prod)
utils/      helpers: config loader, test data loader, configured expect
cucumber.js Cucumber configuration
```

### Locators

Each page object imports its own JSON file, for example
`import locators from '../locators/HomePage.json'`. A misspelled key fails at
compile time.

### Test data

`features/categories.feature` reads from `testdata/categories.json`. Each
top-level key is a scenario name, written exactly as in the feature file:

```json
{
  "Home page displays the product categories": {
    "pageTitle": "STORE",
    "categories": ["Phones", "Laptops", "Monitors"]
  }
}
```

In a step, call `this.testData<YourType>()` to get the current scenario's
entry. If the file or the scenario key is missing, the step fails with a
message saying which one.

To add a scenario: write it in `features/` and add its data under the same
name in `testdata/<feature>.json`. Run `npm run bdd` to get snippets for any
undefined steps, then implement them in `steps/` using page objects from
`pages/`. Put any new locators in `locators/<Page>.json`.
