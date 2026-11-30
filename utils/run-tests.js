import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const requestedEnvironment = process.argv[2]?.toLowerCase();
const environments = requestedEnvironment === 'both' ? ['qa', 'prod'] : [requestedEnvironment];

if (environments.some((environment) => !['qa', 'prod'].includes(environment))) {
  throw new Error('Specify the target environment as "qa", "prod", or "both".');
}

const require = createRequire(import.meta.url);
const playwrightCli = require.resolve('@playwright/test/cli');
const projectRoot = process.cwd();

async function runEnvironment(environment) {
  const allureResultsDir = path.resolve(
    projectRoot,
    process.env.ALLURE_RESULTS_DIR || 'allure-results',
    environment,
  );

  fs.rmSync(allureResultsDir, { recursive: true, force: true });
  fs.rmSync(path.join(projectRoot, 'blob-report', environment), { recursive: true, force: true });
  fs.rmSync(path.join(projectRoot, 'playwright-report', environment), {
    recursive: true,
    force: true,
  });
  fs.rmSync(path.join(projectRoot, 'playwright-report', 'summaries', `${environment}.json`), {
    force: true,
  });

  return new Promise((resolve) => {
    const testRun = spawn(process.execPath, [playwrightCli, 'test'], {
      cwd: projectRoot,
      env: { ...process.env, ENV: environment },
      stdio: 'inherit',
    });

    testRun.once('error', (error) => {
      console.error(`Failed to start the ${environment.toUpperCase()} test run:`, error);
      resolve(1);
    });

    testRun.once('close', (code, signal) => {
      if (signal) {
        console.error(`${environment.toUpperCase()} test run stopped by signal ${signal}.`);
      }
      resolve(code ?? 1);
    });
  });
}

let failed = false;
for (const environment of environments) {
  console.log(`\nStarting ${environment.toUpperCase()} test run...\n`);
  if ((await runEnvironment(environment)) !== 0) {
    failed = true;
  }
}

if (requestedEnvironment === 'both') {
  console.log('\nGenerating the combined Playwright HTML report...\n');
  try {
    execFileSync(process.execPath, [path.join(projectRoot, 'utils', 'merge-html.js')], {
      cwd: projectRoot,
      stdio: 'inherit',
    });
  } catch (error) {
    console.error('Failed to generate the combined Playwright HTML report:', error);
    failed = true;
  }
}

process.exitCode = failed ? 1 : 0;
