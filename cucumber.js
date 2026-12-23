// Load the TypeScript config loader so Cucumber uses the same settings
// (ENV, RETRIES, ...) as the steps and hooks.
require('ts-node/register');
const { config } = require('./utils/config');

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['ts-node/register'],
    require: ['steps/**/*.ts'],
    // Retry failed scenarios. Tag a scenario @no-retry to opt it out.
    retry: config.retries,
    retryTagFilter: config.retries > 0 ? 'not @no-retry' : '',
    format: [
      'progress-bar',
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json',
    ],
    formatOptions: { snippetInterface: 'async-await' },
  },
};
