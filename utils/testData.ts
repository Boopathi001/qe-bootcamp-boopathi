import fs from 'node:fs';
import path from 'node:path';

const TESTDATA_DIR = path.resolve(__dirname, '..', 'testdata');

/**
 * Loads the test data for one scenario.
 *
 * Data lives in testdata/<feature>.json, one file per feature file, with one
 * top-level key per scenario name:
 *   features/categories.feature -> testdata/categories.json -> ["<scenario name>"]
 *
 * @param feature feature file path or base name, e.g. "features/categories.feature" or "categories"
 * @param scenario scenario name exactly as written in the feature file
 */
export function getTestData<T = Record<string, unknown>>(feature: string, scenario: string): T {
  const featureName = path.basename(feature, '.feature');
  const file = path.join(TESTDATA_DIR, `${featureName}.json`);

  if (!fs.existsSync(file)) {
    throw new Error(`Test data file not found: ${path.relative(process.cwd(), file)} (for feature "${featureName}")`);
  }

  const data = JSON.parse(fs.readFileSync(file, 'utf-8')) as Record<string, T>;
  if (!(scenario in data)) {
    throw new Error(
      `No test data for scenario "${scenario}" in ${path.relative(process.cwd(), file)}. ` +
        `Available: ${Object.keys(data).map((k) => `"${k}"`).join(', ') || '(none)'}`,
    );
  }
  return data[scenario];
}
