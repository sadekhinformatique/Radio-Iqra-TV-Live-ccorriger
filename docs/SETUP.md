# Installation et exécution

## Prérequis

| Outil | Version | Usage |
|---|---|---|
| Node.js | 20 LTS ou plus | Metro, Jest, scripts npm |
| npm | fourni avec Node | dépendances |
| Android Studio + SDK Android | API récente | build/émulateur Android (`expo run:android`) |
| Xcode + CocoaPods | macOS uniquement | build/simulateur iOS |
| Un téléphone Android/iOS | — | recette réelle (audio, notifications, capteurs) |

`node_modules/` n'est pas versionné : lancer `npm install` à la racine du projet.

> Sous Windows PowerShell avec une politique d'exécution restrictive, utiliser `npm.cmd` / `npx.cmd`
> (ex. `npm.cmd test`) ou passer en ligne de commande.

## Lancer le projet

```bash
npm install
npm start
```

- `npm start` ouvre le serveur Expo (QR code, choix de plateforme).
- Certains modules natifs (audio, notifications, fichier, capteurs) exigent un **build de développement**,
  pas Expo Go :

```bash
npm run android   # compile et installe sur un appareil/émulateur Android
npm run ios       # macOS : simulateur iOS
```

Un build de développement EAS peut aussi être produit (compte EAS requis, voir `docs/PUBLICATION.md`) :

```bash
npx eas build --profile development --platform android
```

## PWA (web)

```bash
npm run build:web        # hébergement en sous-dossier (GitHub Pages)
npm run build:web:root   # hébergement à la racine (Fly.io)
```

La commande exporte le site web dans `dist/` puis `scripts/finalize-pwa.js` injecte le manifeste,
les métadonnées iOS et l'enregistrement du service worker, copie `index.html` en `404.html` et
ajoute `.nojekyll`.

Hébergements actuels :

- **Fly.io** : `https://radio-iqra-bf-pwa.fly.dev/` (`fly.toml` + `Dockerfile` nginx).
  Redéploiement : `npm run build:web:root` puis `fly deploy`.
- **GitHub Pages** : `https://sadekhinformatique.github.io/radio-iqra-bf-pwa/`.
  Redéploiement : `npm run build:web` puis pousser `dist/` sur le dépôt `radio-iqra-bf-pwa`.

Pour tester localement, servir le dossier parent avec le sous-dossier `radio-iqra-bf-pwa`
(`experiments.baseUrl` vaut `/radio-iqra-bf-pwa`) et ouvrir
`http://localhost:8090/radio-iqra-bf-pwa/`.

## APK Android

Le workflow `.github/workflows/android-apk.yml` compile un APK debug sur GitHub Actions
(Java et SDK Android fournis par le runner) et publie l'artefact
`radio-iqra-bf-debug-apk`. Il s'exécute à la demande depuis l'onglet Actions du dépôt.

## Contrôles qualité

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm test            # jest --runInBand
npx expo-doctor     # cohérence des dépendances/config Expo
npx expo export --platform android   # vérifie que le bundle Metro se construit
```

Aucun test ne touche le réseau réel : les réponses API sont les preuves enregistrées dans
`docs/evidence/` et les modules natifs sont doublés sous `__tests__/fakes/`.

## Configuration

- **Station** : `config/stations/radio-iqra-bf.ts` (URLs vérifiées, aucun secret).
- **Expo** : `app.json` (plugins, permissions, splash, icône).
- **Build** : `eas.json` (profils `development`, `preview`, `production`).
- **Réglages utilisateur** : AsyncStorage versionné (`iqra.settings.v1`, `iqra.prayer.v1`,
  `iqra.favorites.v1`, `iqra.downloads.v1`, caches `iqra.cache.*`).

Identifiants d'application (`android.package`, `ios.bundleIdentifier`), comptes EAS/Google Play/Apple
Developer et contenu officiel : **à fournir par la radio** (voir `BLOCAGES.md`).

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| « exec policy » / `npm.ps1` refusé sous Windows | politique PowerShell | utiliser `npm.cmd` / `npx.cmd` |
| Module natif introuvable au lancement | Expo Go au lieu d'un build de développement | `npm run android` ou build EAS `development` |
| Métro cache incohérent | ancien cache | `npx expo start --clear` |
| Tests lents / timeouts | machine chargée | relancer `npm test` ; le timeout est fixé à 30 s |
| RTL non appliqué après changement de langue | le rendu natif exige un rechargement | l'app recharge le bundle si nécessaire ; sinon fermer/rouvrir |
| Direct muet | flux ou réseau | vérifier le réseau, réessayer ; le repli MP3 s'applique automatiquement |

## Recette sur téléphone

La procédure détaillée, écran par écran, est dans `PLAN.md` (§ 10.2) et `SUIVI.md`.
Tout ce qui n'a pas été exécuté sur un appareil est marqué **NON TESTÉ**.
