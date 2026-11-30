const realtimeFormatter = './shared/formatters/realtime-formatter.cjs';

const initialFormats = [
  realtimeFormatter,
  ['json', 'reports/cucumber-mobile-report.json'],
  ['rerun', 'reports/failed-scenarios/mobile-failed.txt'],
  ['allure-cucumberjs/reporter', 'reports/allure-mobile-formatter.log'],
];

const rerunFormats = [
  realtimeFormatter,
  ['json', 'reports/rerun/mobile-cucumber-report.json'],
  ['rerun', 'reports/failed-scenarios/mobile-rerun-failed.txt'],
  ['allure-cucumberjs/reporter', 'reports/allure-mobile-rerun-formatter.log'],
];

const common = {
  requireModule: ['tsx/cjs'],
  require: ['mobile/tests/**/*.ts'],
  publish: false,
  timeout: 60000,
};

module.exports = {
  default: {
    ...common,
    paths: ['mobile/features/**/*.feature'],
    format: initialFormats,
    formatOptions: { resultsDir: 'allure-results-mobile' },
  },
  login: {
    ...common,
    paths: ['mobile/features/login.feature'],
    format: initialFormats,
    formatOptions: { resultsDir: 'allure-results-mobile' },
  },
  rerun: {
    ...common,
    paths: ['@reports/failed-scenarios/mobile-failed.txt'],
    format: rerunFormats,
    formatOptions: { resultsDir: 'allure-results-mobile-rerun' },
  },
};
