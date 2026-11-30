const realtimeFormatter = './shared/formatters/realtime-formatter.cjs';

const initialFormats = [
  realtimeFormatter,
  ['json', 'reports/cucumber-report.json'],
  ['rerun', 'reports/failed-scenarios/web-failed.txt'],
  ['allure-cucumberjs/reporter', 'reports/allure-formatter.log'],
];

const rerunFormats = [
  realtimeFormatter,
  ['json', 'reports/rerun/web-cucumber-report.json'],
  ['rerun', 'reports/failed-scenarios/web-rerun-failed.txt'],
  ['allure-cucumberjs/reporter', 'reports/allure-rerun-formatter.log'],
];

const common = {
  requireModule: ['tsx/cjs'],
  require: ['web/tests/**/*.ts'],
  publish: false,
};

module.exports = {
  default: {
    ...common,
    paths: ['web/features/**/*.feature'],
    format: initialFormats,
    formatOptions: { resultsDir: 'allure-results' },
  },
  login: {
    ...common,
    paths: ['web/features/login.feature'],
    format: initialFormats,
    formatOptions: { resultsDir: 'allure-results' },
  },
  rerun: {
    ...common,
    paths: ['@reports/failed-scenarios/web-failed.txt'],
    format: rerunFormats,
    formatOptions: { resultsDir: 'allure-results-web-rerun' },
  },
};
