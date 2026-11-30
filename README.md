# SauceDemo — Web & Mobile QA Automation

BDD test automation for the SauceDemo web application and the Sauce Labs sample
mobile application using TypeScript, Cucumber, Playwright, Appium, and Allure.

## Project Overview

This repository demonstrates a Behavior-Driven Development (BDD) test automation
workflow across Web and Android Mobile platforms.

| Platform | Tools |
|---|---|
| Web | Playwright, Cucumber BDD, TypeScript |
| Mobile | Appium, WebdriverIO, Cucumber BDD, TypeScript |
| Design pattern | Page Object Model (POM) |
| Reporting | Cucumber JSON, Allure |
| CI | GitHub Actions |

## Web Automation

- Application: https://www.saucedemo.com/
- Page Objects: `web/pages/`
- Feature files: `web/features/`
- Step definitions, hooks, and World: `web/tests/`

### Web commands

```bash
npm run test:web
npm run test:web:login
npm run test:web:rerun
```

- `test:web` runs the full Web suite.
- `test:web:login` runs the login feature.
- `test:web:rerun` reruns only scenarios recorded as failed by the most recent initial Web execution.

## Mobile Automation

The Mobile suite runs against the official Sauce Labs sample app (release 2.7.1):

https://github.com/saucelabs/sample-app-mobile/releases

- Page Objects: `mobile/pages/`
- Feature files: `mobile/features/`
- Step definitions, hooks, and World: `mobile/tests/`

### Mobile prerequisites

- Node.js v22 (the project was previously validated with v22.3.0)
- Java 17
- Android SDK and an Android Virtual Device
- Appium and the UiAutomator2 driver (included as development dependencies)

Configure the Android SDK environment variables as appropriate for your machine:

```sh
export ANDROID_HOME="$HOME/Library/Android/sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
```

Start an emulator:

```sh
emulator -avd Medium_Phone_API_36 -no-snapshot -gpu host &
adb wait-for-device
adb shell getprop sys.boot_completed
```

Download and install the sample app if it is not already installed:

```sh
curl -L -o /tmp/saucelabs.apk \
  https://github.com/saucelabs/sample-app-mobile/releases/download/2.7.1/Android.SauceLabs.Mobile.Sample.app.2.7.1.apk
adb install -r /tmp/saucelabs.apk
```

Start Appium in a separate terminal:

```sh
npm run appium:start
```

Run Mobile tests:

```bash
npm run test:mobile
npm run test:mobile:login
npm run test:mobile:rerun
```

- `test:mobile` runs the full Mobile suite.
- `test:mobile:login` runs the login feature.
- `test:mobile:rerun` reruns only scenarios recorded as failed by the most recent initial Mobile execution.

## Real-time Execution Logging

Both Web and Mobile use a custom Cucumber formatter.

During execution, the terminal displays compact scenario progress:

```text
[RUN ] web/features/login.feature :: Login with valid credentials
[PASS] Login with valid credentials
[RUN ] web/features/login.feature :: Login with locked out user
[FAIL] Login with locked out user
       Feature: web/features/login.feature
       Error:
         <failure message and stack trace>
```

- `[RUN]` indicates a scenario has started.
- `[PASS]`, `[FAIL]`, `[PEND]`, `[UNDEF]`, and `[SKIP]` indicate its final status.
- Failure messages are printed when the failed scenario finishes; you do not need to wait for the full suite to complete to see the failure detail.
- Other scenarios continue according to the Cucumber execution configuration. A failure does not automatically stop the suite.

This is scenario-level real-time feedback. It does not hot-reload source code into an already-running test process. Fixes should be applied after the current execution has finished, then the failed scenarios can be rerun.

## Failed Scenario Rerun

The Cucumber Rerun Formatter records failed scenario locations.

Initial failed-scenario files:

- Web: `reports/failed-scenarios/web-failed.txt`
- Mobile: `reports/failed-scenarios/mobile-failed.txt`

Run only those scenarios:

```bash
npm run test:web:rerun
npm run test:mobile:rerun
```

If no failed scenarios were recorded, the rerun command exits successfully and reports that there is nothing to rerun.

The rerun uses separate JSON and Allure result locations so the rerun does not overwrite the initial execution evidence.

## Reports and Output Locations

| Output | Location |
|---|---|
| Web Cucumber JSON | `reports/cucumber-report.json` |
| Mobile Cucumber JSON | `reports/cucumber-mobile-report.json` |
| Web failed scenarios | `reports/failed-scenarios/web-failed.txt` |
| Mobile failed scenarios | `reports/failed-scenarios/mobile-failed.txt` |
| Web rerun JSON | `reports/rerun/web-cucumber-report.json` |
| Mobile rerun JSON | `reports/rerun/mobile-cucumber-report.json` |
| Web Allure results | `allure-results/` |
| Mobile Allure results | `allure-results-mobile/` |
| Web rerun Allure results | `allure-results-web-rerun/` |
| Mobile rerun Allure results | `allure-results-mobile-rerun/` |

Generate HTML reports:

```bash
npm run report:allure
npm run report:allure:mobile
npm run report:allure:combine
```

The combined report collects the Web and Mobile Allure result files into
`reports/allure-results-combined/` and generates the HTML report at
`reports/allure-report-combined/`.

Open the standard Web Allure report:

```bash
npm run report:allure:open
```

Allure result directories and generated reports are local/CI artifacts and should
not be committed unless intentionally publishing a report snapshot.

## Exit Code Behavior

The execution runner preserves the Cucumber process exit code.

- A passing suite returns exit code `0`.
- A failing suite returns a non-zero exit code.
- The Cucumber summary is generated after execution when its JSON report is available.
- A summary/reporting error must not turn a failed test run into a successful one.

## Mobile CI (GitHub Actions)

`.github/workflows/mobile-tests.yml` runs the Android Mobile suite on GitHub-hosted
Ubuntu runners.

- Trigger: push or pull request to `main`/`master` when relevant Mobile, shared,
  package, or workflow files change; also supports manual `workflow_dispatch`.
- Environment: Node.js, Java 17, Android API 34 emulator, Appium, and UiAutomator2.
- The CI helper waits for Android boot completion, verifies ADB, installs the
  sample APK, starts Appium, runs Mobile login scenarios, then runs the full suite.
- Reports and diagnostics are uploaded as workflow artifacts.

`.github/workflows/web-tests.yml` runs the Web suite and uploads Cucumber and
Allure artifacts.

## Mobile Scenarios

The Mobile login screen advertises three users: `standard_user`, `locked_out_user`,
and `problem_user`.

- `mobile/features/login.feature` — successful login, locked-out user, unknown user,
  and empty credentials.
- `mobile/features/inventory.feature` — add to cart and remove from cart.
- `mobile/features/cart.feature` — cart screen, continue shopping, and proceed to checkout.
- `mobile/features/checkout.feature` — checkout information, overview, and completion.

## Known Limitations

- Mobile execution requires a booted Android emulator/device and an available
  Appium server.
- Each Mobile scenario creates its own Appium session for isolation, so the
  Mobile suite takes longer than the Web suite.
- Emulator/Appium stability can vary during long runs. If UiAutomator2 or ADB
  becomes unresponsive, restart the emulator and Appium server before retrying.
- Real-time output is scenario-level. Individual step logs are not streamed as
  separate progress lines; failure details are displayed as soon as the scenario
  finishes.
