/*
 * Construit la PWA pour un hébergement donné puis finalise l'export.
 * Usage : node scripts/build-pwa.js <chemin-de-base>
 *   /radio-iqra-bf-pwa  → GitHub Pages (sous-dossier)
 *   /                   → Fly.io (racine)
 */
const { spawnSync } = require('node:child_process');
const process = require('node:process');

const basePath = process.argv[2] ?? '/radio-iqra-bf-pwa';
const env = { ...process.env, PWA_BASE_PATH: basePath };
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const exportResult = spawnSync(
  npx,
  ['expo', 'export', '--platform', 'web', '--output-dir', 'dist'],
  { stdio: 'inherit', env, shell: process.platform === 'win32' },
);
if (exportResult.status !== 0) process.exit(exportResult.status ?? 1);

const finalizeResult = spawnSync(process.execPath, ['scripts/finalize-pwa.js'], {
  stdio: 'inherit',
  env,
});
process.exit(finalizeResult.status ?? 1);
