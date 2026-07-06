/**
 * One-command demo: starts the bundled mock API, points every system at
 * it, runs all @example scenarios (REST, GraphQL, SOAP, hybrid,
 * data-driven Excel/JSON), prints the pass/fail summary, then shuts down.
 * Usage: npm run demo
 */
const { spawn, spawnSync } = require('child_process');
const path = require('path');

const mock = spawn('node', [path.join(__dirname, 'demo-mock-server.js')], { stdio: 'inherit' });

setTimeout(() => {
  const env = {
    ...process.env,
    DEMO_BASE_URL: 'http://localhost:4545',
    EIP_BASE_URL: 'http://localhost:4545',
    DBAAS_BASE_URL: 'http://localhost:4545',
    IFLY_BASE_URL: 'http://localhost:4545',
    BACKEND_A_BASE_URL: 'http://localhost:4545'
  };
  // shell: true is required on Windows, where "npx" is npx.cmd and
  // spawnSync without a shell fails with ENOENT.
  const test = spawnSync('npx cucumber-js --tags @example', { stdio: 'inherit', env, shell: true });
  spawnSync('node', [path.join(__dirname, 'report-summary.js')], { stdio: 'inherit', env });
  mock.kill();
  process.exit(test.status ?? 1);
}, 1000);
