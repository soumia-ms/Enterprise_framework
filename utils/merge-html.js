import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const playwrightCli = require.resolve('@playwright/test/cli');
const projectRoot = process.cwd();
const blobRoot = path.join(projectRoot, 'blob-report');
const reportRoot = path.join(projectRoot, 'playwright-report');
const combinedReportDir = path.join(reportRoot, 'both');
const mergeInputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'playwright-blob-'));
const environments = ['qa', 'prod'];

try {
  let copiedBlobCount = 0;

  for (const environment of environments) {
    const environmentBlobDir = path.join(blobRoot, environment);
    const environmentReportDir = path.join(reportRoot, environment);
    const blobFiles = fs.existsSync(environmentBlobDir)
      ? fs
          .readdirSync(environmentBlobDir, { withFileTypes: true })
          .filter((entry) => entry.isFile() && entry.name.endsWith('.zip'))
          .map((entry) => entry.name)
      : [];

    if (blobFiles.length === 0 || !fs.existsSync(path.join(environmentReportDir, 'index.html'))) {
      throw new Error(
        `Missing ${environment.toUpperCase()} Playwright results or HTML report. Run "npm run test:both" first.`,
      );
    }

    for (const blobFile of blobFiles) {
      const destination = `${environment}-${blobFile}`;
      fs.copyFileSync(
        path.join(environmentBlobDir, blobFile),
        path.join(mergeInputDir, destination),
      );
      copiedBlobCount += 1;
    }
  }

  console.log(
    `Merging ${copiedBlobCount} Playwright blob report(s) into the combined HTML report.`,
  );

  execFileSync(
    process.execPath,
    [playwrightCli, 'merge-reports', mergeInputDir, '--reporter', 'html'],
    {
      env: {
        ...process.env,
        PLAYWRIGHT_HTML_OUTPUT_DIR: path.join(combinedReportDir, 'combined'),
        PLAYWRIGHT_HTML_OPEN: 'never',
        PLAYWRIGHT_HTML_TITLE: 'QA and Prod Environment Results',
      },
      stdio: 'inherit',
    },
  );

  for (const environment of environments) {
    const destination = path.join(combinedReportDir, environment);
    fs.rmSync(destination, { recursive: true, force: true });
    fs.cpSync(path.join(reportRoot, environment), destination, { recursive: true });
  }

  const environmentLinks = environments
    .map((environment) => {
      const label = environment.toUpperCase();
      const summaryPath = path.join(reportRoot, 'summaries', `${environment}.json`);
      if (!fs.existsSync(summaryPath)) {
        throw new Error(
          `Missing ${label} test summary at ${summaryPath}. Run "npm run test:${environment}" before generating reports.`,
        );
      }

      const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf-8'));
      const statuses = ['passed', 'failed', 'flaky', 'skipped'];
      const total = statuses.reduce((count, status) => count + summary[status], 0);
      if (
        statuses.some((status) => !Number.isInteger(summary[status]) || summary[status] < 0) ||
        summary.total !== total
      ) {
        throw new Error(
          `Invalid ${label} test summary at ${summaryPath}. Run the tests again before generating reports.`,
        );
      }

      const statusCounts = statuses
        .map(
          (status) =>
            `<li class="status ${status}"><span>${status}</span><strong>${summary[status]}</strong></li>`,
        )
        .join('\n');

      return `<a class="report-card ${environment}" href="./${environment}/index.html">
      <span class="label">${label}</span>
      <ul class="counts" aria-label="${label} test results">${statusCounts}</ul>
      <span class="action">View ${label} report &rarr;</span>
    </a>`;
    })
    .join('\n');

  fs.writeFileSync(
    path.join(combinedReportDir, 'index.html'),
    `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>QA and Prod Playwright Reports</title>
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #101827; color: #f8fafc; }
    main { width: min(900px, calc(100% - 40px)); }
    h1 { margin-bottom: 8px; font-size: clamp(2rem, 5vw, 3rem); }
    p { color: #b8c4d6; }
    .reports { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; margin: 32px 0; }
    .report-card { display: grid; gap: 12px; padding: 24px; border: 1px solid #334155; border-radius: 12px; color: inherit; text-decoration: none; background: #172235; }
    .report-card:hover, .report-card:focus-visible { border-color: #93c5fd; outline: 2px solid #93c5fd; }
    .label { font-size: 1.5rem; font-weight: 700; }
    .qa .label { color: #60a5fa; }
    .prod .label { color: #fbbf24; }
    .counts { display: grid; gap: 8px; margin: 4px 0; padding: 0; list-style: none; }
    .status { display: flex; justify-content: space-between; gap: 16px; padding: 8px 10px; border-radius: 6px; background: #0f172a; }
    .status.passed strong { color: #4ade80; }
    .status.failed strong { color: #f87171; }
    .status.flaky strong { color: #facc15; }
    .status.skipped strong { color: #cbd5e1; }
    .action { margin-top: 8px; font-weight: 600; }
    .combined { color: #cbd5e1; }
  </style>
</head>
<body>
  <main>
    <h1>Playwright Test Reports</h1>
    <p>Choose an environment to view its results separately.</p>
    <section class="reports" aria-label="Environment reports">
      ${environmentLinks}
    </section>
    <p><a class="combined" href="./combined/index.html">View the combined report</a></p>
  </main>
</body>
</html>`,
    'utf-8',
  );
} finally {
  fs.rmSync(mergeInputDir, { recursive: true, force: true });
}
