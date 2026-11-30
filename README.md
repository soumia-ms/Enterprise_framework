# Enterprise Playwright Framework

An end-to-end UI test framework built with Playwright Test and JavaScript. It uses the Page
Object Model (POM), custom fixtures for authenticated and unauthenticated sessions, Faker for
test data, and both Playwright HTML and Allure reporting.

The project is configured for separate QA and PROD runs and reports. Tests interact with the
configured target environment, so only run them against environments you are authorized to test.

## Contents

- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Running tests](#running-tests)
- [Reports](#reports)
- [Project structure](#project-structure)
- [How tests are configured](#how-tests-are-configured)
- [Continuous integration](#continuous-integration)
- [Code formatting](#code-formatting)
- [Security and Git hygiene](#security-and-git-hygiene)
- [Troubleshooting](#troubleshooting)

## Requirements

- Node.js 24 or newer
- npm 10 or newer
- Git
- Chromium browser (installed in the setup steps below)
- Access to a configured QA or PROD web application and valid credentials for tests that log in

The supported Node.js and npm versions are declared in `package.json`.

## Getting started

Open a terminal in the project directory and install the locked dependencies:

```powershell
npm ci
npx playwright install chromium
```

Create a QA environment file from the example:

```powershell
Copy-Item .env.example .env.qa
```

Edit `.env.qa` and replace the example values with your authorized QA URL and test account
credentials. See [Environment configuration](#environment-configuration) for the variable names.

To run tests against PROD, create `.env.prod` with authorized PROD values. Do not use a production
account or environment unless your team has explicitly approved automated testing there.

## Environment configuration

The Playwright configuration selects the environment in this order:

1. `ENV`
2. `TEST_ENV`
3. `qa` when neither is set

It loads `.env.<environment>` from the project root if the file exists. Environment variables
already set in the process (including CI secrets) are used as well.

| Variable             | Required for             | Description                                                         |
| -------------------- | ------------------------ | ------------------------------------------------------------------- |
| `QA_BASE_URL`        | QA runs                  | Root URL of the QA application                                      |
| `QA_USERNAME`        | Authenticated QA tests   | QA test account username                                            |
| `QA_PASSWORD`        | Authenticated QA tests   | QA test account password                                            |
| `PROD_BASE_URL`      | PROD runs                | Root URL of the PROD application                                    |
| `PROD_USERNAME`      | Authenticated PROD tests | PROD test account username                                          |
| `PROD_PASSWORD`      | Authenticated PROD tests | PROD test account password                                          |
| `BASE_URL`           | Optional fallback        | Base URL used when the selected environment-specific URL is not set |
| `ALLURE_RESULTS_DIR` | Optional                 | Root directory for Allure results; defaults to `allure-results`     |

Use the environment-specific variable names for QA and PROD. The `BASE_URL` fallback does not
provide credentials; authenticated tests still require the appropriate `QA_USERNAME` /
`QA_PASSWORD` or `PROD_USERNAME` / `PROD_PASSWORD` values.

The `.env.example` file is a template, not a file the tests load automatically. Local `.env.*`
files are ignored by Git; do not commit credentials.

## Running tests

| Command                 | What it does                                                        |
| ----------------------- | ------------------------------------------------------------------- |
| `npm run test:qa`       | Runs the suite against QA                                           |
| `npm run test:prod`     | Runs the suite against PROD                                         |
| `npm run test:both`     | Runs QA, then PROD, and creates the combined Playwright HTML report |
| `npm run test:discover` | Lists tests without executing them                                  |

`test:both` runs the two environments sequentially, not in parallel. Each environment gets its
own Allure results, blob report, HTML report, and summary output.

To run a single spec directly with Playwright, select an environment and provide its base URL.
For example, in PowerShell:

```powershell
$env:ENV = 'qa'
$env:QA_BASE_URL = 'https://your-qa-url.example'
npx playwright test tests\pim-smoke.spec.js
```

Direct Playwright commands do not run the cleanup wrapper in `utils/run-tests.js`; use the npm
environment scripts for normal QA/PROD runs.

## Reports

Each test run creates reports under environment-specific folders:

| Report               | QA                                    | PROD                                    |
| -------------------- | ------------------------------------- | --------------------------------------- |
| Playwright HTML      | `playwright-report/qa`                | `playwright-report/prod`                |
| Allure results       | `allure-results/qa`                   | `allure-results/prod`                   |
| Playwright blob data | `blob-report/qa`                      | `blob-report/prod`                      |
| Test summary         | `playwright-report/summaries/qa.json` | `playwright-report/summaries/prod.json` |

Open or generate an individual Playwright HTML report:

```powershell
npm run report:html:qa
npm run report:html:prod
```

After both environments have run, create and open the combined Playwright report:

```powershell
npm run report:html:both
npm run report:html:both:open
```

`report:html:both:open` also runs the merge command, so it can be used by itself after both runs
have completed.

Generate individual Allure reports:

```powershell
npm run report:allure:qa
npm run report:allure:prod
```

Serve the individual environments' Allure results locally:

```powershell
npm run allure:serve:qa
npm run allure:serve:prod
```

After both environments have run, create a combined Allure report or serve the merged results:

```powershell
npm run report:allure:both
npm run allure:serve:both
```

`allure:serve:*` commands start a local server for the selected environment's results. Report
generation and merging require the corresponding test results to exist first.

Reports, result files, and downloaded test files are generated artifacts and are excluded from
Git by `.gitignore`.

## Project structure

```text
.
├── .github/workflows/       # GitHub Actions workflow
├── fixtures/                # Shared Playwright fixtures
├── pages/                   # Page Object Model classes
├── test-data/
│   ├── auth/                # Runtime authentication state (ignored)
│   ├── downloads/           # Runtime downloads (ignored)
│   ├── uploads/             # Files used by upload tests
│   └── user.factory.js      # Faker-based employee test data
├── tests/                   # Playwright test specifications
├── utils/                   # Test runner, date helpers, and report utilities
├── .env.example             # Environment variable template
├── package.json             # Commands and dependencies
└── playwright.config.js     # Playwright and reporter configuration
```

The current tests cover login, dashboard navigation, employee management, profile details,
attachments, and file operations. Some scenarios are duplicated in Allure-labelled spec files
to demonstrate Allure reporting.

## How tests are configured

- `playwright.config.js` sets the target URL, Chromium desktop project, timeouts, retries, and
  reporters.
- `fixtures/test.js` provides `page` (authenticated) and `unauthenticatedPage` (not logged in)
  fixtures. Authenticated tests require the selected environment's username and password.
- `pages/` holds page objects used by tests to interact with the application.
- `test-data/user.factory.js` creates employee data with Faker.
- `utils/date.helper.js` provides date operations using the Temporal API.
- `utils/run-tests.js` runs the selected environment, removes that environment's previous
  generated outputs, and sets a failing exit code if a test run fails. For `both`, QA runs before
  PROD and the Playwright reports are merged afterward.
- The custom environment summary reporter counts passed, failed, flaky, and skipped tests for the
  combined HTML landing page.

By default, Playwright records a trace on the first retry, takes screenshots on failure, and
retains video on failure. In CI, retries are enabled and worker count is limited to two.

## Continuous integration

The workflow in `.github/workflows/playwright.yml`:

- Runs on pull requests, on a daily schedule, and when manually dispatched.
- Uses Node.js 24 and installs dependencies with `npm ci`.
- Runs the `quality` job: formatting validation and Playwright test discovery.
- Runs QA tests on pull requests. The scheduled job runs QA and PROD; manual runs allow QA, PROD,
  or both.
- Generates and uploads Playwright HTML and Allure reports as workflow artifacts.

Configure these GitHub Actions repository secrets for actual test runs:

- `QA_BASE_URL`, `QA_USERNAME`, `QA_PASSWORD`
- `PROD_BASE_URL`, `PROD_USERNAME`, `PROD_PASSWORD`

Tests on pull requests from forks generally cannot access repository secrets. Configure branch
protection or a ruleset separately if the `quality` and automation checks must be required before
merging; adding a workflow alone does not make checks required.

## Code formatting

Prettier is configured in `.prettierrc.json`.

Check formatting:

```powershell
npm run format:check
```

Format a file or the whole project:

```powershell
npx prettier --write tests\pim-smoke.spec.js
npx prettier --write .
```

Review formatting changes before committing them. Formatting changes layout, not test behavior.

## Security and Git hygiene

- Never commit `.env.qa`, `.env.prod`, credentials, authentication state, or other secrets.
- Check the staged files before committing:

  ```powershell
  git status --short
  git diff --cached --stat
  git diff --cached
  ```

- Do not run PROD tests or modify production data without explicit authorization.
- Playwright traces, screenshots, videos, and reports can contain page data. Share generated
  artifacts only with people authorized to see that information.

## Troubleshooting

### Missing base URL

Set `QA_BASE_URL` or `PROD_BASE_URL` in the matching `.env.qa` / `.env.prod` file or in the
process environment. The selected environment is controlled by `ENV` or `TEST_ENV`.

### Missing credentials

Authenticated tests need the selected environment's `*_USERNAME` and `*_PASSWORD`. Confirm the
variable names match the environment being run.

### Browser executable is missing

Install Chromium with:

```powershell
npx playwright install chromium
```

### Combined report says results are missing

Run both environments successfully first:

```powershell
npm run test:both
```

Then generate or open the combined report using the commands in [Reports](#reports).
