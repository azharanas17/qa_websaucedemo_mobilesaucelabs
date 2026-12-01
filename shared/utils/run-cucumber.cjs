const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const platform = process.argv[2];
const profileIndex = process.argv.indexOf('--profile');
const profile = profileIndex >= 0 ? process.argv[profileIndex + 1] : 'default';

const configs = {
  web: {
    config: 'cucumber.cjs',
    initialJson: 'reports/cucumber-report.json',
    rerunJson: 'reports/rerun/web-cucumber-report.json',
    failedFile: 'reports/failed-scenarios/web-failed.txt',
    rerunFailedFile: 'reports/failed-scenarios/web-rerun-failed.txt',
    initialAllure: 'allure-results',
    rerunAllure: 'allure-results-web-rerun',
  },
  mobile: {
    config: 'mobile/cucumber.cjs',
    initialJson: 'reports/cucumber-mobile-report.json',
    rerunJson: 'reports/rerun/mobile-cucumber-report.json',
    failedFile: 'reports/failed-scenarios/mobile-failed.txt',
    rerunFailedFile: 'reports/failed-scenarios/mobile-rerun-failed.txt',
    initialAllure: 'allure-results-mobile',
    rerunAllure: 'allure-results-mobile-rerun',
  },
};

function fail(message) {
  console.error(`[runner] ${message}`);
  process.exit(1);
}

const config = configs[platform];

if (!config) {
  fail('Usage: node shared/utils/run-cucumber.cjs <web|mobile> [--profile login|rerun]');
}

const isRerun = profile === 'rerun';
const failedFile = config.failedFile;
let failedScenarios = [];

if (isRerun) {
  if (!fs.existsSync(failedFile)) {
    console.log(`[runner] No failed ${platform} scenarios recorded. Nothing to rerun.`);
    process.exit(0);
  }

  failedScenarios = fs
    .readFileSync(failedFile, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (failedScenarios.length === 0) {
    console.log(`[runner] No failed ${platform} scenarios recorded. Nothing to rerun.`);
    process.exit(0);
  }
} else {
  fs.mkdirSync(path.dirname(failedFile), { recursive: true });
  fs.writeFileSync(failedFile, '', 'utf8');
}

const jsonPath = isRerun ? config.rerunJson : config.initialJson;
const allureDir = isRerun ? config.rerunAllure : config.initialAllure;

fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
fs.rmSync(jsonPath, { force: true });
fs.rmSync(allureDir, { recursive: true, force: true });
fs.mkdirSync(allureDir, { recursive: true });

if (isRerun) {
  fs.rmSync(config.rerunFailedFile, { force: true });
}

const cucumberArgs = [
  '--config',
  config.config,
  '--profile',
  profile,
  ...(isRerun ? failedScenarios : []),
];

console.log(
  `\n[runner] Starting ${platform.toUpperCase()} ${
    isRerun ? 'failed-scenario rerun' : 'test execution'
  }...`
);

if (isRerun) {
  console.log(`[runner] Found ${failedScenarios.length} failed scenario location(s):`);

  failedScenarios.forEach((scenario) => {
    console.log(`  - ${scenario}`);
  });
}

const run = spawnSync(
  'npx',
  ['--no-install', 'cucumber-js', ...cucumberArgs],
  {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      QA_RUN_MODE: isRerun ? 'rerun' : 'initial',
    },
  }
);

let exitCode = run.status;

if (run.error) {
  console.error(`[runner] Could not start Cucumber: ${run.error.message}`);
  exitCode = 1;
}

if (exitCode === null || exitCode === undefined) {
  exitCode = 1;
}

const summary = spawnSync(
  process.execPath,
  [
    'shared/utils/report-summary.cjs',
    jsonPath,
    String(exitCode),
    allureDir,
  ],
  { stdio: 'inherit' }
);

if (summary.error) {
  console.error(`[runner] Could not generate execution summary: ${summary.error.message}`);
  exitCode = exitCode || 1;
} else if (summary.status !== 0) {
  exitCode = exitCode || summary.status || 1;
}

if (isRerun) {
  console.log(`[runner] Rerun failed-scenario list: ${config.rerunFailedFile}`);
} else {
  console.log(`[runner] Failed-scenario list: ${config.failedFile}`);
}

process.exit(exitCode);
