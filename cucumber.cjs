module.exports = {
  default: {
    paths: ['web/features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['web/tests/**/*.ts'],
    format: [
      'progress',
      ['json', 'reports/cucumber-report.json'],
      ['allure-cucumberjs/reporter', 'reports/allure-formatter.log'],
    ],
    formatOptions: {
      resultsDir: 'allure-results',
    },
    publish: false,
  },
  login: {
    paths: ['web/features/login.feature'],
    requireModule: ['tsx/cjs'],
    require: ['web/tests/**/*.ts'],
    format: [
      'progress',
      ['json', 'reports/cucumber-report.json'],
      ['allure-cucumberjs/reporter', 'reports/allure-formatter.log'],
    ],
    formatOptions: {
      resultsDir: 'allure-results',
    },
    publish: false,
  },
};
