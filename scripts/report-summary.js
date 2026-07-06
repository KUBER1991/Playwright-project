/**
 * Summarizes reports/cucumber-report.json into a pass/fail table.
 * Used by the agent to report results in chat, and by the GitHub
 * Actions job summary. Reuses cucumber's built-in JSON output —
 * no custom reporting framework needed.
 */
const fs = require('fs');
const path = require('path');

const reportPath = process.argv[2] || path.join('reports', 'cucumber-report.json');
if (!fs.existsSync(reportPath)) {
  console.error(`No report found at ${reportPath}. Run "npm test" first.`);
  process.exit(2);
}

const features = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
let passed = 0, failed = 0, skipped = 0;
const failures = [];

for (const feature of features) {
  for (const element of feature.elements || []) {
    if (element.type !== 'scenario') continue;
    const stepStatuses = (element.steps || []).map(s => s.result?.status);
    if (stepStatuses.includes('failed')) {
      failed++;
      const failedStep = (element.steps || []).find(s => s.result?.status === 'failed');
      failures.push({
        feature: feature.name,
        scenario: element.name,
        step: failedStep ? (failedStep.keyword + failedStep.name) : 'unknown',
        error: failedStep?.result?.error_message?.split('\n')[0] || ''
      });
    } else if (stepStatuses.every(s => s === 'skipped' || s === 'undefined')) {
      skipped++;
    } else {
      passed++;
    }
  }
}

const total = passed + failed + skipped;
const lines = [];
lines.push(`## API Test Results`);
lines.push(``);
lines.push(`| Total | Passed | Failed | Skipped |`);
lines.push(`|-------|--------|--------|---------|`);
lines.push(`| ${total} | ${passed} | ${failed} | ${skipped} |`);
if (failures.length) {
  lines.push(``, `### Failures`);
  for (const f of failures) {
    lines.push(`- **${f.feature} > ${f.scenario}** at step \`${f.step}\`: ${f.error}`);
  }
}
const output = lines.join('\n');
console.log(output);

// Append to GitHub Actions job summary when running in CI
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, output + '\n');
}
process.exit(failed > 0 ? 1 : 0);
