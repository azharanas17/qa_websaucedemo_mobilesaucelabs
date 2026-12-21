# SauceDemo — Web & Mobile QA Automation

[![Web BDD Tests](https://github.com/azharanas17/qa_websaucedemo_mobilesaucelabs/actions/workflows/web-tests.yml/badge.svg?branch=main)](https://github.com/azharanas17/qa_websaucedemo_mobilesaucelabs/actions/workflows/web-tests.yml)
[![Mobile BDD Tests](https://github.com/azharanas17/qa_websaucedemo_mobilesaucelabs/actions/workflows/mobile-tests.yml/badge.svg?branch=main)](https://github.com/azharanas17/qa_websaucedemo_mobilesaucelabs/actions/workflows/mobile-tests.yml)
[![Allure report](https://img.shields.io/badge/Allure-latest%20web%20report-orange)](https://azharanas17.github.io/qa_websaucedemo_mobilesaucelabs/)

A personal portfolio project: BDD test automation for the SauceDemo web shop and the Sauce Labs Android sample app, using TypeScript, Cucumber, Playwright, Appium, WebdriverIO, and Allure.

**What this project shows**

- **17 web and 10 Android scenarios** that check behaviour, not just that pages load: exact error messages, the full 6-product catalogue with prices, sort order changes, and checkout totals parsed to integer cents.
- **Negative paths:** invalid, locked-out and empty logins, and each missing checkout field.
- **CI in GitHub Actions:** the web suite and its unit tests run on every push and pull request, and the Android suite runs on an emulator whenever mobile or shared code changes, with the login scenarios as a gate.
- **Failure handling:** real-time scenario output, screenshots on failure, failed-scenario reruns, and exit codes that CI can trust.
- **Reporting:** the Allure report from the latest web run on `main` is published at **[https://azharanas17.github.io/qa_websaucedemo_mobilesaucelabs/](https://azharanas17.github.io/qa_websaucedemo_mobilesaucelabs/)**.

## Project Overview

This repository demonstrates a Behavior-Driven Development (BDD) test automation workflow across Web and Android Mobile platforms.

| Platform | Tools |
|---|---|
| Web | Playwright, Cucumber BDD, TypeScript |
| Mobile | Appium, WebdriverIO, Cucumber BDD, TypeScript |
| Design Pattern | Page Object Model (POM) |
| Reporting | Cucumber JSON, Allure |
| CI/CD | GitHub Actions |

The project focuses on reusable test automation architecture, scenario-level execution feedback, failure handling, failed-scenario reruns, and centralized test reporting.

## Test Review Notes

A review of the suite found four tests that could pass without proving the behaviour they name. They were reworked in commit `485eca4`:

| Test | Problem | Change |
|---|---|---|
| Web: sort by name A to Z | SauceDemo already lists products A to Z, so the test passed even if sorting was broken. | Sorts Z to A first and checks that it took, then A to Z, and checks the dropdown value and the full order. |
| Web: inventory displays products | Only checked that one product existed with a non-empty name and price. | Checks the exact 6 products and prices, and that each card shows its name, price and Add to cart button. |
| Web: checkout negative validation script | Only checked that Node's `assert` throws; it never touched the app and did not run in CI. | Replaced with unit tests for the currency parser the checkout totals use (`npm run test:web:unit`, run in CI). |
| Mobile: cart badge count | Swallowed every error and returned 0, so a wrong locator or a dead session still passed. | Waits for the cart icon, lets real errors fail the step, and waits for the expected count. |

## Web Automation

- Application: https://www.saucedemo.com/
- Page Objects: `web/pages/`
- Feature files: `web/features/`
- Step definitions, hooks, and World: `web/tests/`

The Web test suite covers the following functional areas:

- Login — valid credentials, invalid credentials, locked-out users, and empty credentials.
- Inventory — product display and sorting by name and price.
- Cart — adding, viewing, and removing products.
- Checkout — checkout information validation, order summary verification, monetary calculations, and order completion. Assertions validate product details, subtotal, tax, and grand total using explicit expected values, with monetary values parsed into integer cents to avoid floating-point precision issues.

### Web Commands

```bash
npm run test:web
npm run test:web:login
npm run test:web:rerun
npm run test:web:unit
```

| Command | Description |
|---|---|
| `test:web` | Runs the full Web test suite. |
| `test:web:login` | Runs the Web login feature. |
| `test:web:rerun` | Reruns only scenarios recorded as failed by the most recent initial Web execution. |
| `test:web:unit` | Runs unit tests for the currency parser that the checkout totals depend on (no browser needed). |

## Mobile Automation

The Mobile suite runs against the official Sauce Labs sample application, release 2.7.1.

Application source and release:
https://github.com/saucelabs/sample-app-mobile/releases

- Page Objects: `mobile/pages/`
- Feature files: `mobile/features/`
- Step definitions, hooks, and World: `mobile/tests/`

### Mobile Prerequisites

- Node.js v22 (previously validated locally with v22.3.0).
- Java 17.
- Android SDK and an Android Virtual Device.
- Appium and the UiAutomator2 driver (included as development dependencies).

Configure the Android SDK environment variables as appropriate for your machine:

```bash
export ANDROID_HOME="$HOME/Library/Android/sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
```

Start an emulator:

```bash
emulator -avd Medium_Phone_API_36 -no-snapshot -gpu host &
adb wait-for-device
adb shell getprop sys.boot_completed
```

Download and install the sample application if it is not already installed:

```bash
curl -L -o /tmp/saucelabs.apk \
  https://github.com/saucelabs/sample-app-mobile/releases/download/2.7.1/Android.SauceLabs.Mobile.Sample.app.2.7.1.apk
adb install -r /tmp/saucelabs.apk
```

Start Appium in a separate terminal:

```bash
npm run appium:start
```

Run Mobile tests:

```bash
npm run test:mobile
npm run test:mobile:login
npm run test:mobile:rerun
```

| Command | Description |
|---|---|
| `test:mobile` | Runs the full Mobile test suite. |
| `test:mobile:login` | Runs the Mobile login feature. |
| `test:mobile:rerun` | Reruns only scenarios recorded as failed by the most recent initial Mobile execution. |

## Real-time Execution Logging

Both Web and Mobile use a custom Cucumber formatter to provide real-time scenario-level execution feedback.

Example terminal output:

```text
[RUN ] web/features/login.feature :: Login with valid credentials
[PASS] Login with valid credentials
[RUN ] web/features/login.feature :: Login with locked out user

[FAIL] Step failed: the user logs in
       Scenario: Login with locked out user
       Feature : web/features/login.feature
       Error:
         <failure message and stack trace>

[FAIL] Login with locked out user
```

Execution status indicators:

- `[RUN]` — Scenario execution has started.
- `[PASS]` — Scenario passed.
- `[FAIL]` — Scenario failed.
- `[PEND]` — Scenario is pending.
- `[UNDEF]` — Scenario contains undefined steps.
- `[SKIP]` — Scenario was skipped.

The formatter provides:

- Immediate scenario progress updates.
- Scenario-level PASS/FAIL status.
- Failure details and stack traces when a failed step is reported.
- Execution progress counters.
- A final execution summary.

A scenario failure does not automatically stop the remaining scenarios. The suite continues according to the Cucumber execution configuration.

This is scenario-level real-time feedback. Individual step logs are not streamed as separate progress lines. It does not hot-reload source code into an already-running test process. Fixes should be applied after the current execution has finished, then failed scenarios can be rerun.

## Failed Scenario Rerun

The Cucumber Rerun Formatter records failed scenario locations during the initial execution.

Initial failed-scenario files:

- Web: `reports/failed-scenarios/web-failed.txt`
- Mobile: `reports/failed-scenarios/mobile-failed.txt`

Run only the previously failed scenarios:

```bash
npm run test:web:rerun
npm run test:mobile:rerun
```

The runner reads the corresponding failed-scenario file and passes the recorded scenario locations explicitly to Cucumber.

This runner-driven approach ensures that only the recorded failed scenarios are selected for rerun.

If no failed scenarios were recorded, the rerun command exits successfully and reports that there is nothing to rerun.

Rerun execution uses separate JSON and Allure result locations. This preserves the initial execution evidence and prevents rerun results from overwriting the original results.

Rerun failed-scenario files:

- Web: `reports/failed-scenarios/web-rerun-failed.txt`
- Mobile: `reports/failed-scenarios/mobile-rerun-failed.txt`

## Reports and Output Locations

### Cucumber Reports

| Output | Location |
|---|---|
| Web Cucumber JSON | `reports/cucumber-report.json` |
| Mobile Cucumber JSON | `reports/cucumber-mobile-report.json` |
| Web rerun JSON | `reports/rerun/web-cucumber-report.json` |
| Mobile rerun JSON | `reports/rerun/mobile-cucumber-report.json` |

### Failed Scenario Lists

| Output | Location |
|---|---|
| Web failed scenarios | `reports/failed-scenarios/web-failed.txt` |
| Mobile failed scenarios | `reports/failed-scenarios/mobile-failed.txt` |
| Web rerun failed scenarios | `reports/failed-scenarios/web-rerun-failed.txt` |
| Mobile rerun failed scenarios | `reports/failed-scenarios/mobile-rerun-failed.txt` |

### Allure Results

| Platform / Execution | Location |
|---|---|
| Web initial results | `allure-results/` |
| Mobile initial results | `allure-results-mobile/` |
| Web rerun results | `allure-results-web-rerun/` |
| Mobile rerun results | `allure-results-mobile-rerun/` |

### Generate Allure HTML Reports

Generate the Web report:

```bash
npm run report:allure
```

Generate the Mobile report:

```bash
npm run report:allure:mobile
```

Generate the combined Web and Mobile report:

```bash
npm run report:allure:combine
```

The combined report collects initial Web and Mobile Allure result files into:

```text
reports/allure-results-combined/
```

The generated HTML report is available at:

```text
reports/allure-report-combined/
```

Open the standard Web Allure report:

```bash
npm run report:allure:open
```

Open the combined report:

```bash
npx --yes allure-commandline open reports/allure-report-combined
```

**Combined Report Scope**

The combined Allure report includes initial Web and Mobile execution results only.

Failed-scenario rerun results are maintained separately and are not included in the combined report. This keeps the initial test execution results distinct from subsequent recovery attempts.

Allure result directories, generated reports and everything under `reports/` are local or CI output and are ignored by Git. The latest Web report from `main` is published to GitHub Pages by CI instead of being committed.

## Exit Code Behavior

The execution runner preserves the Cucumber process exit code.

- A passing suite returns exit code `0`.
- A failing suite returns a non-zero exit code.
- The Cucumber summary is generated after execution when its JSON report is available.
- A summary or reporting error must not turn a failed test run into a successful one.

This allows the test execution commands to be used reliably in local workflows and CI pipelines.

## GitHub Actions CI

This repository includes separate GitHub Actions workflows for Web and Android Mobile test automation.

### Web CI

Workflow: `.github/workflows/web-tests.yml`

- Triggers on push and pull requests targeting `main` or `master`, and can be started manually (`workflow_dispatch`).
- Runs on GitHub-hosted Ubuntu runners.
- Uses the latest available Node.js LTS version, with the npm cache enabled.
- Installs dependencies using `npm ci`.
- Runs the currency parser unit tests using `npm run test:web:unit`.
- Installs Playwright Chromium with its required system dependencies.
- Executes the full Web test suite using `npm run test:web:report`.
- Generates a Web Allure HTML report.
- Uploads Cucumber reports and Allure results as workflow artifacts.
- On `main` only (push or manual run, never pull requests), publishes the Allure HTML report to GitHub Pages at https://azharanas17.github.io/qa_websaucedemo_mobilesaucelabs/. The report is published even when tests fail, so failures stay visible.

### Android Mobile CI

Workflow: `.github/workflows/mobile-tests.yml`

- Triggers on push and pull requests targeting `main` or `master` when relevant Mobile, shared, package, or workflow files change.
- Supports manual execution through `workflow_dispatch`.
- Runs on GitHub-hosted Ubuntu runners.
- Uses the latest available Node.js LTS version and Java 17.
- Installs dependencies using `npm ci`.
- Verifies Appium and the UiAutomator2 driver, installing the driver if necessary.
- Downloads Sauce Labs Sample App version 2.7.1.
- Starts a hardware-accelerated Android API 34 emulator.

The Mobile CI execution is handled by `mobile/ci/run-mobile-tests.sh`, which:

1. Waits for Android emulator boot completion and verifies ADB connectivity.
2. Installs the sample APK and verifies its package installation.
3. Starts the Appium server and waits until its status endpoint is available.
4. Runs the Mobile login scenarios as a preliminary validation stage.
5. Runs the full Mobile test suite only if the login scenarios pass.
6. Captures separate login, full-suite, and Appium logs under `reports/`.

The workflow generates a Mobile Allure HTML report and uploads test reports and diagnostic artifacts.

Both workflows retain their execution results as GitHub Actions artifacts for inspection after a workflow run.

## Mobile Scenarios

The Mobile test suite covers the following functional areas:

- `mobile/features/login.feature` — successful login, locked-out user, unknown user, and empty credentials.
- `mobile/features/inventory.feature` — add products to the cart and remove products from the inventory screen.
- `mobile/features/cart.feature` — view cart, continue shopping, and proceed to checkout.
- `mobile/features/checkout.feature` — complete checkout with valid information.

The Mobile login screen advertises three users:

- `standard_user`
- `locked_out_user`
- `problem_user`

## Known Limitations

- Mobile execution requires a booted Android emulator/device and an available Appium server.
- Each Mobile scenario creates its own Appium session for isolation, so the Mobile suite takes longer than the Web suite.
- Emulator and Appium stability can vary during long runs. If UiAutomator2 or ADB becomes unresponsive, restart the emulator and Appium server before retrying.
- Real-time execution output is scenario-level. Individual step logs are not streamed as separate progress lines; failure details are displayed when the failed step is reported.
- Node.js v22.3.0 was previously validated locally. The GitHub Actions workflows use the latest available Node.js LTS version, so runtime versions may differ.

## Tech Stack

- TypeScript
- Cucumber BDD
- Playwright
- Appium
- WebdriverIO
- Allure
- GitHub Actions
- Android Emulator
