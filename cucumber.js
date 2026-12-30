// Load the TypeScript config loader so Cucumber uses the same settings
// (ENV, RETRIES, ...) as the steps and hooks.
require('ts-node/register');
const { config } = require('./utils/config');

// Feature files named on the command line (npx cucumber-js features/cart.feature)
// replace the default set instead of being added to it.
const namedFeatures = process.argv.slice(2).some((arg) => /^features[\/]|\.feature(:\d+)*$/.test(arg));

module.exports = {
  default: {
    paths: namedFeatures ? [] : ['features/**/*.feature'],
    requireModule: ['ts-node/register'],
    require: ['steps/**/*.ts'],
    // Retry failed scenarios. @no-retry opts a scenario out; @known-gap scenarios fail for a known reason, so they are not retried.
    retry: config.retries,
    retryTagFilter: config.retries > 0 ? 'not @no-retry and not @known-gap' : '',
    format: [
      'progress-bar',
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json',
    ],
    formatOptions: { snippetInterface: 'async-await' },
  },
};
