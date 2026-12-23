/*
 * Finalise l'export web Expo en PWA installable :
 * - injecte le manifeste, les métadonnées iOS et l'enregistrement du service worker ;
 * - duplique index.html en 404.html (repli SPA de GitHub Pages) ;
 * - ajoute .nojekyll pour que GitHub Pages serve le dossier _expo.
 *
 * Exécution : node scripts/finalize-pwa.js (après expo export --platform web)
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const indexPath = path.join(dist, 'index.html');

const appJson = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
const configuredBase =
  process.env.PWA_BASE_PATH ?? appJson.expo?.experiments?.baseUrl ?? '';
const basePath = `${String(configuredBase).replace(/\/+$/, '')}/`;

if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html introuvable : lancez d’abord « expo export --platform web ».');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf8');

const tags = [
  `<link rel="manifest" href="${basePath}manifest.webmanifest" />`,
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />',
  '<meta name="apple-mobile-web-app-title" content="RADIO IQRA BF" />',
  `<link rel="apple-touch-icon" href="${basePath}icons/apple-touch-icon.png" />`,
  `<script>
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('${basePath}sw.js').catch(function () {});
  });
}
</script>`,
];

for (const tag of tags) {
  if (!html.includes(tag)) html = html.replace('</head>', `  ${tag}\n</head>`);
}

fs.writeFileSync(indexPath, html);
fs.copyFileSync(indexPath, path.join(dist, '404.html'));
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log(`PWA finalisée (base « ${basePath} ») : manifeste, meta iOS, service worker, 404.html, .nojekyll.`);
