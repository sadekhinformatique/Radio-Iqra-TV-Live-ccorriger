/**
 * Configuration dynamique Expo : permet de choisir le chemin de base web
 * selon l'hébergement (GitHub Pages en sous-dossier, Fly.io à la racine).
 * app.json reste la source des valeurs par défaut.
 */
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    baseUrl: process.env.PWA_BASE_PATH ?? config.experiments?.baseUrl ?? '',
  },
});
