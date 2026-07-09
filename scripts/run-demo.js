/**
 * One-command demo: starts the bundled mock API + web app, points every
 * system at it, runs the example scenarios, prints the pass/fail
 * summary, then shuts down.
 * Usage:
 *   npm run demo       -> API examples only (zero setup)
 *   npm run demo:ui    -> UI examples (requires: npx playwright install chromium)
 *   npm run demo:all   -> everything
 * A cucumber tag expression can also be passed directly as the first arg.
 */
const { spawn, spawnSync } = require('child_process');
const path = require('path');

const tags = process.argv[2] || '@example and not @ui';
const mock = spawn('node', [path.join(__dirname, 'demo-mock-server.js')], { stdio: 'inherit' });

setTimeout(() => {
  const env = {
    ...process.env,
    DEMO_BASE_URL: 'http://localhost:4545',
    SYSTEM_A_BASE_URL: 'http://localhost:4545',
    SYSTEM_B_BASE_URL: 'http://localhost:4545',
    SYSTEM_C_BASE_URL: 'http://localhost:4545',
    SYSTEM_D_BASE_URL: 'http://localhost:4545',
    WEBAPP_BASE_URL: 'http://localhost:4545'
  };
  // shell: true is required on Windows, where "npx" is npx.cmd and
  // spawnSync without a shell fails with ENOENT.
  const test = spawnSync(`npx cucumber-js --tags "${tags}"`, { stdio: 'inherit', env, shell: true });
  spawnSync('node', [path.join(__dirname, 'report-summary.js')], { stdio: 'inherit', env });
  mock.kill();
  process.exit(test.status ?? 1);
}, 1000);
