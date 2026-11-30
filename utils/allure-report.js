import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const runAllure = require('allure-commandline');
const action = process.argv[2];

if (!['generate', 'serve'].includes(action)) {
  throw new Error('Specify the Allure action as "generate" or "serve".');
}

const projectRoot = process.cwd();
const resultsRoot = path.resolve(projectRoot, process.env.ALLURE_RESULTS_DIR || 'allure-results');
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'allure-results-'));
const mergedResultsDir = path.join(tempRoot, 'results');
const reportDir = path.join(projectRoot, 'allure-report', 'both');
const environmentProperties = [];
const testCaseIds = new Set();

fs.mkdirSync(mergedResultsDir);

try {
  for (const environment of ['qa', 'prod']) {
    const sourceDir = path.join(resultsRoot, environment);
    if (!fs.existsSync(sourceDir)) {
      throw new Error(`Missing ${environment.toUpperCase()} Allure results at ${sourceDir}.`);
    }

    const files = fs
      .readdirSync(sourceDir, { withFileTypes: true })
      .filter((entry) => entry.isFile());
    const resultFiles = files.filter((entry) => entry.name.endsWith('-result.json'));
    if (resultFiles.length === 0) {
      throw new Error(`No ${environment.toUpperCase()} Allure test results found in ${sourceDir}.`);
    }

    for (const file of files) {
      const source = path.join(sourceDir, file.name);
      if (file.name === 'environment.properties') {
        const properties = fs
          .readFileSync(source, 'utf-8')
          .split(/\r?\n/)
          .filter(Boolean)
          .map((line) => {
            const separator = line.indexOf('=');
            return separator < 0
              ? `${environment.toUpperCase()}_${line}`
              : `${environment.toUpperCase()}_${line.slice(0, separator)}=${line.slice(separator + 1)}`;
          });
        environmentProperties.push(...properties);
        continue;
      }

      const destination = path.join(mergedResultsDir, file.name);
      if (fs.existsSync(destination)) {
        throw new Error(`Allure result filename collision: ${file.name}`);
      }
      if (file.name.endsWith('-result.json')) {
        const result = JSON.parse(fs.readFileSync(source, 'utf-8'));
        const testCaseId = result.testCaseId || result.fullName || result.name;
        if (testCaseId) {
          testCaseIds.add(`${environment}:${testCaseId}`);
          if (result.testCaseId) {
            result.testCaseId = `${environment}:${result.testCaseId}`;
          }
          if (result.historyId) {
            result.historyId = `${environment}:${result.historyId}`;
          }
        }
        fs.writeFileSync(destination, JSON.stringify(result), 'utf-8');
      } else {
        fs.copyFileSync(source, destination);
      }
    }
  }

  console.log(`Combining ${testCaseIds.size} distinct Allure test case(s) from QA and PROD.`);

  if (environmentProperties.length > 0) {
    fs.writeFileSync(
      path.join(mergedResultsDir, 'environment.properties'),
      `${environmentProperties.join('\n')}\n`,
      'utf-8',
    );
  }
} catch (error) {
  fs.rmSync(tempRoot, { recursive: true, force: true });
  throw error;
}

const args =
  action === 'generate'
    ? ['generate', '--clean', mergedResultsDir, '--output', reportDir]
    : ['serve', mergedResultsDir];

const child = runAllure(args);
child.once('error', (error) => {
  console.error('Failed to start Allure:', error);
  fs.rmSync(tempRoot, { recursive: true, force: true });
  process.exitCode = 1;
});
child.once('close', (code, signal) => {
  if (signal) {
    console.error(`Allure stopped by signal ${signal}.`);
  }
  process.exitCode = code ?? 1;
  if (action === 'generate' && process.exitCode === 0) {
    const summaryPath = path.join(reportDir, 'widgets', 'summary.json');
    if (!fs.existsSync(summaryPath)) {
      console.error(`Allure report summary was not generated at ${summaryPath}.`);
      process.exitCode = 1;
    } else {
      const { statistic } = JSON.parse(fs.readFileSync(summaryPath, 'utf-8'));
      if (statistic?.total !== testCaseIds.size) {
        console.error(
          `Allure report contains ${statistic?.total ?? 'an unknown number of'} tests; expected ${testCaseIds.size}.`,
        );
        process.exitCode = 1;
      }
    }
  }
  fs.rmSync(tempRoot, { recursive: true, force: true });
});
