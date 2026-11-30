import fs from 'fs';
import path from 'path';
import os from 'os';

export default async function globalTeardown() {
  const currentEnv = (process.env.ENV || process.env.TEST_ENV || 'qa').toLowerCase();
  const envPrefix = currentEnv.toUpperCase();
  const targetBaseUrl = process.env[`${envPrefix}_BASE_URL`] || process.env.BASE_URL;

  // Write Allure metadata into this environment's subfolder
  const envResultsDir = path.resolve(
    process.cwd(),
    process.env.ALLURE_RESULTS_DIR || 'allure-results',
    currentEnv,
  );
  if (!fs.existsSync(envResultsDir)) {
    fs.mkdirSync(envResultsDir, { recursive: true });
  }

  const envPropsContent = [
    `Environment=${currentEnv.toUpperCase()}`,
    `Base_URL=${targetBaseUrl}`,
    `Platform=${os.platform()} (${os.arch()})`,
    `Node_Version=${process.version}`,
    `Test_Framework=Playwright Test`,
  ].join('\n');

  fs.writeFileSync(path.join(envResultsDir, 'environment.properties'), envPropsContent, 'utf-8');

  // NOTE: Auth deletion removed. Files remain in test-data/auth/ permanently.
}
