# RADIO IQRA BF

Application mobile officielle de **RADIO IQRA BF** (*La Voix du saint Coran*), radio islamique du Burkina Faso.
Direct audio, émissions à la demande, horaires de prière, Qibla et contenus d'information, en **français** et en **arabe (RTL)**.

> **État actuel** : le code des 20 écrans est livré et les contrôles automatisés passent.
> La recette sur téléphone réel (audio, écran verrouillé, capteurs, notifications, rendu RTL)
> reste **NON TESTÉE** faute d'appareil dans l'environnement de développement, et certains
> contenus officiels (logo, contacts, politique de confidentialité) sont **à fournir par la radio**.
> Voir [`docs/LIMITES.md`](docs/LIMITES.md) et [`BLOCAGES.md`](BLOCAGES.md).
>
> Dépôt source : `https://github.com/sadekhinformatique/radio-iqra-bf-app` (public, branche `master`).

## Fonctionnalités

- **Direct** : lecteur audio global unique (`expo-audio`), HLS prioritaire avec repli MP3 Icecast, badge **EN DIRECT** affiché uniquement pendant une lecture réelle.
- **Émissions** : catalogue on-demand de la station, détail, recherche locale, favoris, téléchargements pour lecture hors ligne.
- **Prière** : horaires calculés localement (`adhan`) pour une ville du Burkina Faso ou la position de l'appareil, alertes locales planifiées sur 7 jours, autorisation des alarmes exactes sur Android 12+.
- **Qibla** : cap vrai vers la Kaaba, précision du capteur, mode degrés de repli, écran de calibration.
- **Plus** : contact, à propos, paramètres, langue FR/AR, confidentialité.
- **Thèmes** clair / sombre / système et **interface bilingue** avec sens de lecture natif.

## Pile technique

Expo SDK 58 · React Native 0.88 · React 19 · TypeScript strict · Expo Router · `expo-audio` · `expo-notifications` · `expo-location` · `expo-file-system` · `adhan` · Zod · AsyncStorage · `react-native-svg`.

Aucune dépendance CDN : polices (Crimson Pro, PT Sans, Amiri) et icônes Material Symbols sont embarquées.

## Démarrage rapide

```bash
npm install
npm start          # serveur Expo
npm run android    # build de développement Android (SDK requis)
npm run ios        # build de développement iOS (macOS requis)
```

Contrôles :

```bash
npm run typecheck
npm run lint
npm test
npx expo-doctor
```

Détail complet : [`docs/SETUP.md`](docs/SETUP.md).

### Version web / PWA

```bash
npm run build:web   # export web + manifeste + service worker dans dist/
```

PWA en ligne :

- **Fly.io** : https://radio-iqra-bf-pwa.fly.dev/
- GitHub Pages : https://sadekhinformatique.github.io/radio-iqra-bf-pwa/

Installable depuis Chrome/Android et Safari/iOS. Limites du web : [`docs/LIMITES.md`](docs/LIMITES.md).

## Structure

```text
app/                écrans Expo Router (20 écrans)
src/api/            client HTTP, contrats Zod, caches, catalogue
src/audio/          lecteur global unique et machine d'états
src/prayer/         calcul, villes, planification des alertes
src/qibla/          géométrie et cap vrai
src/library/        favoris et téléchargements
src/storage/        persistance AsyncStorage versionnée
src/i18n/           dictionnaires FR/AR et direction RTL
src/theme/          tokens clair/sombre et typographies
src/ui/             composants natifs du design system
config/stations/    configuration isolée de la station
docs/               preuves API, contrats, documentation technique
```

## Documentation

- [`SUIVI.md`](SUIVI.md) : journal des phases et preuves d'exécution
- [`PLAN.md`](PLAN.md) : plan de réalisation et architecture cible
- [`BLOCAGES.md`](BLOCAGES.md) : éléments manquants ou non testables
- [`docs/RECETTE.md`](docs/RECETTE.md) : exigence → statut → preuve
- [`docs/LIMITES.md`](docs/LIMITES.md) : limites connues
- [`docs/PUBLICATION.md`](docs/PUBLICATION.md) : préparation des stores
- [`docs/ACCESSIBILITE.md`](docs/ACCESSIBILITE.md) : audit accessibilité et contrastes
- [`docs/PERMISSIONS.md`](docs/PERMISSIONS.md) : permissions système et replis

## Données et crédits

- Métadonnées et catalogue : API publique de la station AzuraCast n° 524 (`https://a10.asurahosting.com`).
- Villes : [GeoNames](https://www.geonames.org/) (CC BY 4.0).
- Polices : Crimson Pro, PT Sans, Amiri (SIL OFL 1.1).
- Icônes : Material Symbols (Apache 2.0).

Le domaine `radioiqraburkina.com` observé dans les métadonnées de la station ne résout plus (NXDOMAIN au 22/12/2026) et n'est jamais utilisé comme lien actif.
