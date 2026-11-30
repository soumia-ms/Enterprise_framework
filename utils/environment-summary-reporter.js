import fs from 'node:fs';
import path from 'node:path';

export default class EnvironmentSummaryReporter {
  constructor(options = {}) {
    this.outputFile = path.resolve(
      process.cwd(),
      options.outputFile || 'test-results/environment-summary.json',
    );
    this.testResults = new Map();
  }

  onTestEnd(test, result) {
    let attempts = this.testResults.get(test.id);
    if (!attempts) {
      attempts = new Map();
      this.testResults.set(test.id, attempts);
    }

    attempts.set(result.retry, result.status);
  }

  onEnd() {
    if (this.testResults.size === 0) {
      return;
    }

    const counts = { passed: 0, failed: 0, flaky: 0, skipped: 0 };

    for (const attempts of this.testResults.values()) {
      const orderedStatuses = [...attempts.entries()]
        .sort(([retryA], [retryB]) => retryA - retryB)
        .map(([, status]) => status);
      const finalStatus = orderedStatuses.at(-1);

      if (finalStatus === 'skipped') {
        counts.skipped += 1;
      } else if (finalStatus === 'passed') {
        const hadFailedAttempt = orderedStatuses
          .slice(0, -1)
          .some((status) => status !== 'passed' && status !== 'skipped');
        counts[hadFailedAttempt ? 'flaky' : 'passed'] += 1;
      } else {
        counts.failed += 1;
      }
    }

    fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
    fs.writeFileSync(
      this.outputFile,
      `${JSON.stringify({ ...counts, total: this.testResults.size }, null, 2)}\n`,
      'utf-8',
    );
  }
}
