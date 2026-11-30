const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const sources = ['allure-results', 'allure-results-mobile'];
const combinedDir = 'reports/allure-results-combined';
const outputDir = 'reports/allure-report-combined';

fs.rmSync(combinedDir, { recursive: true, force: true });
fs.mkdirSync(combinedDir, { recursive: true });

let copied = 0;
for (const source of sources) {
  if (!fs.existsSync(source)) {
    console.warn(`[allure-combine] Skipping missing directory: ${source}`);
    continue;
  }

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const from = path.join(source, entry.name);
    const to = path.join(combinedDir, entry.name);

    // Allure result and attachment files use UUID-based names. A collision
    // should be treated as an error rather than silently overwriting evidence.
    if (fs.existsSync(to)) {
      console.error(`[allure-combine] Filename collision: ${entry.name}`);
      process.exit(1);
    }

    fs.copyFileSync(from, to);
    copied += 1;
  }
}

if (copied === 0) {
  console.error('[allure-combine] No Allure result files found in Web or Mobile result directories.');
  process.exit(1);
}

console.log(`[allure-combine] Collected ${copied} files from Web and Mobile results.`);
const generate = spawnSync(
  'npx',
  ['--yes', 'allure-commandline', 'generate', combinedDir, '--clean', '-o', outputDir],
  { stdio: 'inherit', shell: process.platform === 'win32' }
);

if (generate.error) {
  console.error(`[allure-combine] Could not start Allure CLI: ${generate.error.message}`);
  process.exit(1);
}
process.exit(generate.status === null ? 1 : generate.status);
