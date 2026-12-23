# SUIVI — journal des phases

Projet : application mobile **RADIO IQRA BF** (React Native / Expo / TypeScript).
Dernière mise à jour : 22/12/2026 — **phases 7 et 8** livrées pour ce qui est exécutable : contrôles automatiques, audit d'accessibilité, documentation de publication et rapport de recette. Les builds EAS et la recette sur appareil restent NON TESTÉS / bloqués (B-09, B-12, B-14). Phases 1 à 6 livrées.

## Vue d'ensemble

| Phase | Contenu | Statut | Validation |
|---|---|---|---|
| 1 | Audit, documentation, appels API réels, preuves, contrats Types/Zod, `PLAN.md` | **Livrée — validée** | Gate phase 2 levé |
| 2 | Initialisation Expo + design system natif + i18n FR/AR RTL + thèmes + navigation | **Livrée — recette visuelle sur appareil NON TESTÉE** | — |
| 3 | Lecteur audio global (`expo-audio`), direct, plein écran, mini-lecteur, arrière-plan | **Livrée — test terrain NON TESTÉ** | — |
| 4 | Émissions on-demand, détail, recherche, favoris, téléchargements hors ligne | **Livrée — test terrain NON TESTÉ** | — |
| 5 | Horaires de prière, ville/calcul, alertes locales, Qibla, calibration | **Livrée — natif NON TESTÉ** | Replanification auto et alarmes exactes terminées en phase 7 |
| 6 | Menu Plus, Contact, À propos, Paramètres, Langue, Confidentialité, états manquants | **Livrée — recette visuelle et RTL natif NON TESTÉS** | Contenus client toujours manquants (B-04/B-05/B-08) |
| 7 | Tests (unitaires, intégration, terrain), qualité, `expo-doctor`, builds EAS, docs publication | **Livrée pour l'exécutable** (tests, qualité, docs, `eas.json`) — builds EAS bloqués B-09 | Recette terrain NON TESTÉE |
| 8 | Recette finale contre la définition de terminé, tableau exigence/preuve, corrections | **Livrée (rapport)** — recette visuelle sur appareil NON TESTÉE | `docs/RECETTE.md` |

## Phase 1 — audit (22/12/2026)

### Fait

- Inventaire du workspace : `stitch_radio_iqra_mobile_design_system/` (13 fichiers), aucun projet app préexistant. Création de `radio-iqra-bf-app/` pour les preuves et la documentation.
- Lecture intégrale des 13 fichiers de maquette (design system, architecture des 20 écrans, maquette interactive, planche d'identité, `01`, `02`, `03`, `04`, `04b`, `04c`, `04d`, `04e`, `05`).
- 12 séries d'appels réels exécutés et archivés dans `docs/evidence/` ; synthèse dans `docs/evidence/README.md`.
- Confirmation station 524 = `RADIO IQRA BF` (`shortcode: radio_iqra_bf`).
- Documentation officielle consultée : Expo SDK 58 (`expo-audio` ~58.0.12, `expo-location` ~58.0.24, `expo-notifications` ~58.1.12, `expo-file-system` ~58.0.18, `expo-router` ~58.1.1, onglets JS, `expo-network` ~58.0.6), documentation `UNUserNotificationCenter` d'Apple ; versions `bundledNativeModules.json` d'Expo 58.1.4 vérifiées via npm/unpkg.
- Contrats Types/Zod rédigés dans `docs/contracts/api-contract.ts` et validés contre les réponses brutes ; test de rejet d'un payload incomplet.
- Rédaction de `PLAN.md`, `BLOCAGES.md`, `docs/evidence/README.md`, `SUIVI.md`.

### Vérifications exécutées

```text
--- tsc --noEmit
tsc_exit=0
--- node validate-evidence
PASS nowplaying-524.json -> station=524 "RADIO IQRA BF" shortcode=radio_iqra_bf
PASS ondemand-524.json -> 10 éléments
PASS normalisation titres -> exemple="de deshonore pas le peche de ton frere karansamba"
PASS rejet payload incomplet -> 29 champs manquants signalés
Tous les contrats sont conformes aux réponses réelles.
node_exit=0
```

### Preuves API principales (sorties brutes résumées)

- `GET /api/nowplaying/524` → `200 OK`, JSON, `station.id=524`, `station.name="RADIO IQRA BF"`, `station.shortcode="radio_iqra_bf"`, `listen_url=https://a10.asurahosting.com:8170/radio.mp3`, `hls_url=https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8`, `hls_is_default=true`, `live.is_live=true`, `is_online=true`.
- `GET /api/ondemand/524` → `200 OK`, 10 éléments, champs stricts `track_id`, `download_url` (relatif), `media` ; ni durée ni date.
- `HEAD` téléchargement MP3 → `200 OK`, `audio/mpeg`, `Content-Length: 25019151`, `Accept-Ranges: bytes` ; plage `0-4095` → `206`, en-tête ID3 présent.
- `GET` flux MP3 `:8170` avec plage → `206`, `Server: Icecast`, `icy-br: 192`, MPEG audio.
- `GET` master HLS → `200`, 3 variantes AAC ; segment immédiat `aac_hifi_2_…ts` → `206`, `Content-Type: video/mp2t`.
- `GET` art on-demand avec `-L` → `302` puis `200`, `image/png`, 1 011 512 octets.
- DNS `radioiqraburkina.com` et `www.radioiqraburkina.com` → **NXDOMAIN**.

## Phase 2 — initialisation Expo et design system natif (22/12/2026)

### Fait

- Projet Expo SDK 58.1.4 (`react-native` 0.88.2, `react` 19.3.0, `expo-router` ~58.1.1, TypeScript 6.0.3) dans `radio-iqra-bf-app/` ; dépendances installées via `npx expo install` (`expo-audio`, `expo-location`, `expo-notifications`, `expo-file-system`, `expo-localization`, `expo-network`, `expo-font`, `expo-splash-screen`, `expo-status-bar`, `expo-system-ui`, `expo-asset` ajouté après `expo-doctor`, `react-native-svg`, `react-native-safe-area-context`, `react-native-screens`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`, AsyncStorage, `expo-constants`, `expo-linking`, `expo-dev-client`, `expo-updates`, `expo-symbols`, `@expo/ui`, `@expo/metro-runtime`, `react-native-web`, `react-dom`, `adhan`, `zod`).
- `app.json` : nom, slug `radio-iqra-bf`, scheme `radioiqrab`, icône/icône adaptative/splash + notification provisoires, `UIBackgroundModes: ["audio"]`, permissions Android `SCHEDULE_EXACT_ALARM`, `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK` ; plugins `expo-router`, `expo-splash-screen`, `expo-font`, `expo-asset`, `expo-localization` (RTL supporté, locales fr/ar), `expo-audio` (lecture arrière-plan, sans micro), `expo-location`, `expo-notifications` (canal `prayer-alerts`, icône blanche 96 px), `expo-status-bar`, `expo-updates` ; `extra.eas.projectId: null` (B-09).
- Retraits imposés par le schéma Expo SDK 58 : `newArchEnabled` et `android.edgeToEdgeEnabled` (n'existent plus dans le schéma ; nouvelle architecture par défaut).
- Outillage : `tsconfig.json` strict (`noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, alias `@/*` → `src/*`), `eslint.config.js` (flat config `eslint-config-expo`), `jest.config.js` (`jest-expo`, `testMatch` `.test.ts(x)`, mapping `@/`), `jest.setup.ts` (mocks officiels AsyncStorage et safe-area-context).
- Polices locales embarquées (aucun CDN) : Crimson Pro 600/700, PT Sans 400/700, Amiri 400/700 + licences OFL ; Material Symbols Outlined sous-ensemblé à 138 icônes (`assets/fonts/MaterialSymbolsOutlined.ttf`, 189 940 octets) généré par `scripts/build-icons.py` → `src/ui/icon-codepoints.ts` (source TTF 10,7 Mo supprimée).
- Visuels provisoires neutres générés par `scripts/build-provisional-assets.py` (Pillow) : `assets/images/icon.png`, `adaptive-icon.png`, `splash-icon.png`, `notification-icon.png` — mot-symbole typographique « IQRA / RADIO BF » + motif octogonal doré, aucun emblème inventé (B-03, B-13).
- Tokens (`src/theme/tokens.ts`) : palette claire/sombre (`#073D32`, `#101C19`, `#C9A44C`, `#F5F4EF`, rouge direct `#BA1A1A`), typographie FR (Crimson Pro / PT Sans) et AR (Amiri), espacements 4/8/12/16/24/32, rayons 6/10/12/16/20/9999, cibles 48 px, onglets 64 px, mini-lecteur 64 px, dégagement bas 144 px, durées de mouvement.
- Providers : `SettingsProvider` (AsyncStorage `iqra.settings.v1` versionné Zod, hydratation unique, erreurs de stockage signalées sans blocage), `ThemeProvider` (Système/Clair/Sombre, `SystemUI.setBackgroundColorAsync`), `I18nProvider` (FR/AR, `t()` avec interpolation, `setLanguage` avec options `markChosen`/`applyDirection`, échec de sauvegarde sans changement d'état), `direction.ts` (`reloadAppAsync('language-direction')` avec repli `DevSettings.reload` et garde-fou anti-boucle par langue `iqra.directionGuard.v1`).
- Design system natif (`src/ui/`) : `AppText`, `Icon` (miroir RTL des flèches/chevrons uniquement), `Button` (5 variantes, 48/56 px, chargement/disabled accessibles), `IconButton` (48×48, libellé obligatoire), `Card`, `StateView` (chargement/vide/erreur/hors ligne/info), `TextField` (libellé, aide, erreur, focus, RTL), `SegmentedControl`, `ListItem`, `Badge`, `Divider`, `Skeleton`, `Motif` (SVG octogonal décoratif), `BrandMark` (mot-symbole typographique provisoire « اقرأ »), `Screen`, `TabHeader`, `DetailHeader` (retour RTL), `AppTabBar` (5 onglets localisés, état sélectionné, 64 px), `useReduceMotion`.
- i18n : dictionnaires FR et AR complets pour les 20 écrans (mêmes clés, test d'égalité), détection langue appareil, formats interpolés.
- Navigation Expo Router : `app/_layout.tsx` (SafeAreaProvider > SettingsProvider > I18nProvider > ThemeProvider, `useFonts` locales + splash contrôlé, Stack racine, `StatusBar` réelle, direction racine de secours) ; `app/index.tsx` (bootstrap vers `/bienvenue` ou `/direct`) ; `app/bienvenue.tsx` (02 complet : aperçu de langue sans rechargement, Passer, Commencer avec persistance et application du sens) ; `app/(tabs)/_layout.tsx` (Tabs JS `expo-router/js-tabs`, `anchor: 'direct'`, `backBehavior: 'initialRoute'`, garde d'onboarding, `AppTabBar`) ; onglets `direct`, `emissions`, `priere`, `qibla`, `plus` ; routes `player`, `emissions/[trackId]`, `emissions/recherche`, `emissions/favoris`, `priere/ville`, `priere/alertes`, `qibla/calibration`, `plus/contact`, `plus/a-propos`, `plus/parametres`, `plus/langue`, `plus/confidentialite`, `+not-found`. Les écrans 03–20 hors Bienvenue sont des **squelettes structurels sans contenu factice** (implémentation réelle aux phases 3–6).
- Écart assumé par rapport au schéma §4.2 de `PLAN.md` : l'onglet Direct est `app/(tabs)/direct.tsx` (route `/direct`) et non `(tabs)/index.tsx`, car `app/index.tsx` occupe déjà la route `/`. Garde d'onboarding garantie sur `/direct` et les autres onglets.
- Contrats API déplacés de `docs/contracts/api-contract.ts` vers `src/api/contracts.ts` (seule source de vérité) ; validation automatisée contre `docs/evidence/nowplaying-524.json` et `ondemand-524.json` dans `__tests__/api-contracts.test.ts` ; `docs/contracts/README.md` mis à jour.

### Vérifications exécutées (22/12/2026)

```text
--- npx tsc --noEmit
tsc_exit=0
--- npm run lint
> radio-iqra-bf-app@0.1.0 lint
> eslint .
lint_exit=0
--- npx jest --ci
Test Suites: 9 passed, 9 total
Tests:       78 passed, 78 total
Snapshots:   0 total
Time:        10.453 s
--- npx expo-doctor --verbose
Running 20 checks on your project...
20/20 checks passed. No issues detected!
doctor_exit=0
--- npx expo export --platform android (bundle Metro, sortie dans %TEMP%\opencode\iqra-export)
Android Bundled 28229ms node_modules\expo-router\entry.js (1578 modules)
› android bundles (1): _expo/static/js/android/entry-fde40b2cda7ba7552b1dd7adef082cb2.hbc (3.9MB)
export_exit=0
```

Corrections issues de ces contrôles : `Tabs` n'accepte pas `initialRouteName` (remplacé par `unstable_settings.anchor` + `backBehavior: 'initialRoute'`) ; `eslint.config.js` simplifié (le plugin `@typescript-eslint` n'était pas résolu pour la règle `no-explicit-any`) ; retrait de `newArchEnabled` et `edgeToEdgeEnabled` ; ajout du peer dependency `expo-asset` requis par `expo-audio` ; `types: ["node"]` dans `tsconfig.json` pour le test contractuel lisant les preuves JSON.

Couverture des tests (9 suites) : tokens clair/sombre et typographies FR/AR ; dictionnaires FR/AR (égalité des clés, aucune traduction vide, interpolation, langue appareil) ; réglages AsyncStorage (défauts, JSON corrompu, persistance, échec d'écriture) ; configuration station et contrôle d'hôte HTTPS ; direction RTL + rechargement contrôlé + garde-fou ; providers (hydratation, erreur de lecture/écriture, thème système/sombre, changement de langue) ; contrats API sur preuves réelles ; composants UI (textes, icônes, boutons, états, champ, segmented control, liste, carte, badge, en-tête, tab bar) ; navigation réelle via `expo-router/testing-library` (redirection racine, garde d'onboarding, navigation entre les 5 onglets, aperçu arabe sans rechargement, Commencer/Passer, route inconnue).

### Non testé à ce stade (NON TESTÉ)

- **Rendu visuel réel sur téléphone/émulateur** (polices, ombres, safe areas, clair/sombre, FR/AR RTL) : aucun appareil ni SDK Android/iOS sur le poste (B-12). Procédure : sur un poste avec Android Studio ou un téléphone avec Expo Go compatible SDK 58, lancer `npx expo start`, ouvrir sur l'appareil, puis : (1) premier lancement → écran Bienvenue, basculer FR/AR (aperçu immédiat), toucher Commencer ; (2) vérifier que l'onglet Direct s'affiche avec la barre de 5 onglets et que chaque onglet s'ouvre ; (3) forcer l'arabe puis tuer/relancer l'app → le bundle se recharge en RTL (flèches retour miroir, onglets inversés) ; (4) changer le thème système clair/sombre → surfaces et barre d'état suivent ; (5) revenir en français via Bienvenue ou réinstaller.
- **Rechargement natif RTL (`reloadAppAsync`)** : testé uniquement par mocks Jest ; comportement réel sur appareil à confirmer (procédure ci-dessus).
- **Audio, notifications, capteurs, builds EAS** : non implémentés à ce stade (phases 3, 5, 7).

### Prochaine étape

## Phase 3 — lecteur audio global, direct, plein écran, mini-lecteur (22/12/2026)

### Fait

- **Couche API** (`src/api/`) : client `fetchJson` HTTPS uniquement, délai maximal 15 s (`AbortController`), erreurs typées (`invalid-url`, `http`, `invalid-payload`, `timeout`, `aborted`, `network`) ; `fetchNowPlaying` et `fetchOnDemand` valident chaque réponse avec les schémas Zod de `src/api/contracts.ts` (aucun payload brut transmis à l'interface) ; caches versionnés `iqra.cache.nowplaying.v1` / `iqra.cache.ondemand.v1` (relecture validée, corruption ignorée) ; `StationProvider` (métadonnées du direct partagées, rafraîchies toutes les 30 s quand l'app est active et en ligne, cache affiché avec son horodatage, statut honnête `loading|success|stale|error|offline`) ; `useOnDemandCatalog` (cache + rafraîchissement, consommé par l'écran Émissions en phase 4).
- **Machine d'états pure** (`src/audio/playerMachine.ts`) : `idle|connecting|playing|paused|ended|error|offline`, origine `live|on-demand`, flux `hls|mp3`, repli tenté une seule fois ; sélecteurs `isLiveBadgeVisible`, `toHomeStatus`, `toPlayerBadge`. Invariant testé : EN DIRECT est vrai **uniquement** si phase `playing` ET origine `live`.
- **`AudioProvider` unique** (`src/audio/AudioProvider.tsx`, `expo-audio` seul) : un seul lecteur pour toute l'application, HLS prioritaire (`hls_is_default`), repli automatique MP3 sur erreur ou après 15 s de connexion, machine d'états pilotée par les statuts réels du lecteur, mode arrière-plan (`shouldPlayInBackground`, `interruptionMode: 'doNotMix'`, `playsInSilentMode`), métadonnées d'écran verrouillé (`setActiveForLockScreen`, `isLiveStream` pour le direct, contrôles de seek pour l'on-demand, mise à jour du titre à l'antenne), permission de notification Android demandée à la première lecture, volume 0–1.
- **Écran 03 Accueil Direct** (`app/(tabs)/direct.tsx`) : carte direct avec les 6 états réels (prêt, connexion, EN DIRECT, pause, erreur, hors ligne), action honnête par état (jouer, annuler la connexion, pause, reprendre, réessayer, bouton désactivé hors ligne), note « qualité de secours MP3 » quand le repli est actif, section « À l'antenne » branchée sur l'API (chargement/vide/erreur/hors ligne avec horodatage du cache et bouton Réessayer réel), accès rapides Émissions/Prière, bascule de thème réelle.
- **Écran 04 Lecteur plein écran** (`app/player.tsx`) : surface toujours sombre conforme aux maquettes 04/04b/04c/04d/04e, badge d'état véridique, illustration circulaire avec motif octogonal, variantes erreur/hors ligne compactes, titre/sous-titre dynamiques (direct, émission, connexion, pause, terminé, erreur, hors ligne), partage natif, bouton principal contextuel (lire/pause/annuler/réessayer), panneau d'informations de source réel, contrôle de volume accessible (piste +/−, actions accessibilité).
- **Écran 05 Mini-lecteur global** (`src/ui/MiniPlayer.tsx`) : 64 px au-dessus de la barre d'onglets sur tous les onglets, état réel, badge EN DIRECT uniquement en lecture réelle, titre dynamique (antenne, émission, connexion, pause, erreur, hors ligne, prêt), ouverture du lecteur plein écran, action principale contextualisée (lancer/pause/reprendre/réessayer), cibles ≥ 48 px.
- i18n : clés ajoutées FR/AR (`home.themeToggleA11y`, `mini.ready`, `mini.ended`, `player.volumeDownA11y`, `player.volumeUpA11y`, `player.volumeValue`, `player.shareError`), dictionnaires toujours à égalité de clés.
- Tests : `player-machine` (transitions, repli unique, timeout, on-demand, hors ligne, invariant du badge), `api-client` (erreurs typées, timeout, annulation, validation Zod sur preuves réelles), `nowplaying-cache`, `ondemand` (cache, hook), `audio-provider` (lecture, pause, reprise, repli, émission, hors ligne, écran verrouillé, volume), `mini-player` (badge et états), navigation (EN DIRECT seulement après lecture, absence de textes prototype, ouverture/fermeture du lecteur).

### Vérifications exécutées (22/12/2026)

```text
--- npx tsc --noEmit
tsc_exit=0
--- npm run lint
> radio-iqra-bf-app@0.1.0 lint
> eslint .
lint_exit=0
--- npx jest --ci
Test Suites: 15 passed, 15 total
Tests:       125 passed, 125 total
--- npx expo-doctor
Running 20 checks on your project...
20/20 checks passed. No issues detected!
doctor_exit=0
--- npx expo export --platform android
android bundles (1): _expo/static/js/android/entry-f95053d31dd1420595db2c7c12caa05c.hbc (3.9MB)
export_exit=0
```

### Non testé à ce stade (NON TESTÉ)

- **Lecture audio réelle, HLS et repli MP3 sur appareil** (B-14) : le lecteur, le repli et la machine d'états sont testés avec un double Jest, jamais avec un flux réel. Procédure téléphone (build de développement, pas Expo Go) : lancer le direct, vérifier le son ; couper le Wi-Fi puis les données et vérifier l'état hors ligne/erreur ; rétablir le réseau et Réessayer.
- **Arrière-plan, écran verrouillé, 30 minutes de lecture** : métadonnées et contrôles système à vérifier sur Android et iOS (titre, pause/reprise depuis l'écran verrouillé, survie 30 min, notification média Android 13+). Procédure : lancer le direct, verrouiller l'écran 30 min, contrôler la notification, mettre en pause/reprendre depuis le verrouillage.
- **Interruption par appel ou autre application audio** : à vérifier sur appareil (`doNotMix`).
- **Permission de notification Android** : boîte de dialogue réelle non exécutable ici.
- **Rendu visuel** des écrans 03/04/05 (clair/sombre, FR/AR RTL) : toujours sans appareil ni SDK (B-12). Détail : chaque état peut être forcé en coupant le réseau ou en arrêtant le flux ; les états de chargement/erreur doivent être observés, jamais simulés.
- **Qibla/Prière/Émissions/Plus** : squelettes des phases 4 à 6.

### Prochaine étape

## Phase 4 — émissions on-demand, recherche, favoris, hors ligne (22/12/2026)

### Fait

- **Bibliothèque locale** (`src/storage/library.ts`, clés versionnées `iqra.favorites.v1`, `iqra.recentSearches.v1`, `iqra.downloads.v1`) : parseurs tolérants (favoris dédupliqués, recherches récentes bornées à 8, index des téléchargements validé par Zod), réconciliation des fichiers disparus.
- **Providers** : `FavoritesProvider` (ajout/retrait persisté, erreur de stockage sans état mensonger), `DownloadsProvider` (une tâche à la fois, progression réelle du `DownloadTask` d'`expo-file-system` SDK 58, annulation, suppression, taille cumulée, réconciliation au démarrage), `CatalogProvider` (catalogue on-demand partagé).
- **Téléchargements natifs isolés** dans `src/offline/downloadFile.ts` (`Directory`/`File`/`DownloadTask`, destination durable `Paths.document/emissions`, abort signal, fichier partiel supprimé en cas d'échec).
- **Recherche locale** (`src/utils/search.ts`) : normalisation sans `Intl` (accents latins, harakat et variantes arabes, casse, espaces) et correspondance à tous les mots.
- **URLs média** : `resolveOnDemandUrl` résout l'URL relative de l'API et refuse tout hôte/schéma étranger (`isAllowedMediaUrl`).
- **Écrans** :
  - 06 Catalogue (`app/(tabs)/emissions.tsx`) : liste réelle, compteur, états chargement/vide/erreur/hors ligne, cache horodaté, favori, badge hors ligne, lecture/pause dans le lecteur unique, accès recherche et favoris ;
  - 07 Détail (`app/emissions/[trackId].tsx`) : métadonnées réelles (titre, artiste, album, genre), favori, partage natif, lecture distante ou locale, téléchargement avec progression/annulation/suppression confirmée, messages d'erreur réels ;
  - 08 Recherche (`app/emissions/recherche.tsx`) : filtrage local, absence de résultat honnête, recherches récentes persistées (ajout, retrait, tout effacer), note hors ligne ;
  - 09 Favoris/hors ligne (`app/emissions/favoris.tsx`) : sélecteur, listes réelles, espace utilisé, lecture locale, suppression confirmée.
- Lecture locale hors ligne via le même `AudioProvider` (`isLocal`), sans second lecteur.
- Tests ajoutés : recherche/formatage, stockage de la bibliothèque, favoris, téléchargements (progression, échec, annulation, suppression, réconciliation), écrans 06–09 en intégration Expo Router avec les preuves réelles (catalogue, détail + lecture, recherche + récents, favori + téléchargement visibles dans la bibliothèque), résolution d'URL on-demand.

### Vérifications exécutées (22/12/2026)

```text
--- npx tsc --noEmit
tsc_exit=0
--- npm run lint
> radio-iqra-bf-app@0.1.0 lint
> eslint .
lint_exit=0
--- npx jest --ci
Test Suites: 20 passed, 20 total
Tests:       145 passed, 145 total
--- npx expo-doctor
Running 20 checks on your project...
20/20 checks passed. No issues detected!
doctor_exit=0
--- npx expo export --platform android
_expo/static/js/android/entry-2f8f474cc1a7e4c2ce9a1353e468d3ff.hbc (4MB)
export_exit=0
```

`jest.config.js` fixe désormais `testTimeout: 30000` : les suites d'intégration qui montent toute l'application dépassaient les 5 s par défaut sur une machine chargée (aucun échec masqué, les tests unitaires restent instantanés).

### Non testé à ce stade (NON TESTÉ)

- **Téléchargement réel d'une émission sur l'appareil** (`expo-file-system` natif) : testé avec un double Jest uniquement. Procédure téléphone : ouvrir une émission → Télécharger → vérifier la progression, annuler, relancer, supprimer ; vérifier l'espace utilisé et la persistance après redémarrage.
- **Lecture d'un fichier local hors ligne** et survie du fichier après mise à jour de l'app : à vérifier sur appareil.
- **Stockage plein / permission refusée** : chemins d'erreur couverts par tests avec doubles, pas sur appareil.
- **Rendu visuel** des écrans 06–09 (clair/sombre, FR/AR RTL) : sans appareil ni SDK (B-12).
- **Durée des émissions** : l'API ne la fournit pas (B-11) ; l'écran l'indique honnêtement.
- **Téléchargements en arrière-plan / reprise après pause** : non activés à ce stade (`DownloadTask` fournit pause/reprise, à tester sur appareil avant activation UI).

### Prochaine étape

## Phase 5 — prière, villes, alertes, Qibla, calibration (22/12/2026)

### Fait

- **Villes** : `scripts/build-cities.py` génère `src/prayer/bf-cities.ts` (98 lieux habités) depuis la preuve GeoNames `docs/evidence/geonames-bf/BF.txt` (CC BY 4.0) ; aucune ville inventée.
- **Calcul local** (`src/prayer/prayerTimes.ts`, `adhan`) : 13 méthodes de la station, madhab Shafi/Hanafi, six horaires du jour, prochaine prière, clé de date et temps restant ; erreurs de calcul explicites (`PrayerCalculationError`).
- **Préférences** : `src/storage/prayer.ts` (`iqra.prayer.v1` validé par Zod : ville, méthode, madhab, alertes) et `PrayerProvider` (horaires du jour mémorisés, recalcul au changement de jour, erreurs de stockage visibles).
- **Qibla** : `src/qibla/geometry.ts` (cap orthodromique vers la Kaaba, écart angulaire, alignement, précision) et `useCompassHeading` (`trueHeading` d'`expo-location`, jamais un cap magnétique présenté comme vrai ; repli en mode degrés si permission/capteur absent).
- **Écrans 10–14** : Prière (prochaine prière, liste du jour, ville/méthode provisoires, liens), Ville et calcul (recherche GeoNames hors ligne, position ponctuelle, 13 méthodes, 2 madhabs), Alertes (canal Android, permissions honnêtes, sélection des prières, planification 7 jours, notification de test), Qibla (cap vrai, boussole, alignement, mode degrés), Calibration (niveau réel du capteur, consignes).
- **Planification testable** (`src/prayer/alerts.ts`) : horaires futurs uniquement, tri chronologique, plafond 60 (< 64 iOS).
- Tests : calcul adhan (ordre des horaires, Asr hanafi ≥ shafi), prochaine prière, géométrie Qibla (caps cardinaux, Ouagadougou→Kaaba, écarts), classification de précision, planification et plafond, préférences persistées.

### Vérifications exécutées

```text
npx tsc --noEmit  → tsc_exit=0
npm run lint      → lint_exit=0
npx jest --ci     → 21 suites, 159 tests passed
npx expo-doctor   → 20/20 checks passed
npx expo export --platform android → bundle 4.3 MB, export réussi
```

### Reste à faire dans cette phase (non livré)

- Replanification automatique des alertes à chaque ouverture de l'app (actuellement : à l'activation et au changement de prières).
- Parcours d'autorisation des alarmes exactes Android 12+ (texte présent, pas encore d'action native).
- Reprise/replanification si une notification échoue.

### Non testé (NON TESTÉ, B-12/B-14)

- Capteur d'orientation réel, absence de capteur, permission refusée, calibration : double Jest uniquement.
- Notifications locales réelles (permission Android/iOS, canal, alarmes exactes, notification à l'heure, 7 jours) : procédure téléphone à exécuter.
- Horaires comparés à la référence locale de la radio : bloqué par B-07 (méthode/madhab non validés).
- Rendu visuel FR/AR RTL et clair/sombre des écrans 10–14 sur appareil.

### Prochaine étape

Terminer les trois points restants ci-dessus (reste de la phase 5).

## Phase 6 — menu Plus et écrans de contenu 15–20 (22/12/2026)

### Fait

- **15 Plus** (`app/(tabs)/plus.tsx`) : identité réelle (mot-symbole provisoire, nom, slogan), sections Informations (Contact, À propos), Réglages (Paramètres, Langue, Confidentialité), Partage natif via `Share.share` avec message réel et erreur affichée, version lue depuis `expo-constants`. Chaque entrée mène à un écran réel : aucun bouton mort.
- **16 Contact** (`app/plus/contact.tsx`) : coordonnées lues uniquement dans `config/stations` ; aucune coordonnée fournie (B-04) → état honnête « Coordonnées non fournies », aucune ligne vide cliquable. Les canaux `mailto:` / `tel:` sont construits par `src/utils/contact.ts` dès que des valeurs seront fournies (adresse affichée sans lien factice).
- **17 À propos** (`app/plus/a-propos.tsx`) : présentation réelle de la station issue de l’API (`station.description`, nettoyée et attribuée), description de l’application, version, sources et licences (GeoNames, polices, icônes), note sur les horaires de prière et sur les données. Aucun site officiel affiché tant que `websiteUrl` est `null` (domaine mort B-10).
- **18 Paramètres** (`app/plus/parametres.tsx`) : thème Système/Clair/Sombre persistant, raccourcis réels vers Langue, Alertes et Ville, statistiques de stockage (favoris, téléchargements, espace, cache daté) et actions confirmées : vider le cache du catalogue, effacer les favoris, supprimer les téléchargements, réinitialiser l’apparence. Actions désactivées quand il n’y a rien à faire ; résultat réel affiché (succès ou erreur de stockage).
- **19 Langue** (`app/plus/langue.tsx`) : options FR / العربية accessibles (rôle radio), aperçu immédiat, persistance du choix, application du sens de lecture (`setLanguage`), retour utilisateur selon `applied` / `reloading` / `reload-failed` / `save-failed`.
- **20 Confidentialité** (`app/plus/confidentialite.tsx`) : politique officielle absente (B-08) → état « document non fourni », aucun lien externe factice ; trois sections factuelles sur les données locales, les échanges réseau et les permissions. Bouton d’ouverture ajouté pour le jour où l’URL sera fournie.
- **Providers étendus** pour les actions de stockage : `FavoritesProvider.clearFavorites`, `DownloadsProvider.removeAll` (refus si une tâche est en cours), `useOnDemandCatalog.clearCache` (+ `clearOnDemandCache` dans `src/api/cache.ts`).
- **i18n** : clés ajoutées FR/AR (`about.website`, `language.saved`, `privacy.openPolicy`, `privacy.openError`) ; libellé de l’espace de stockage précisé (« Espace des téléchargements »). Dictionnaires toujours à égalité de clés.
- **Tests** (`__tests__/plus-screens.test.tsx`, 13 tests) : navigation réelle par les cinq entrées du menu Plus avec retour, partage réussi et en échec, état Contact vide, présentation API attribuée sur À propos, actions de stockage confirmées (thème, réinitialisation, favoris, téléchargements, cache) avec vérification du stockage, changement de langue persistant et appliqué, état Confidentialité honnête, et rendu des six écrans Plus en arabe avec `writingDirection: rtl`.
- Coordonnées de contact et lien de confidentialité testés comme fonctions pures pour les cas futurs ; aucune donnée factice n’est affichée dans l’application.

### Vérifications exécutées (22/12/2026)

```text
--- npm run typecheck
tsc --noEmit  → tsc_exit=0
--- npm run lint
eslint .      → lint_exit=0
--- npm test -- --ci
Test Suites: 22 passed, 22 total
Tests:       172 passed, 172 total
--- npx expo-doctor
Running 20 checks on your project...
20/20 checks passed. No issues detected!
--- npx expo export --platform android
android bundles (1): _expo/static/js/android/entry-bbb44107e94597597676907184b35b39.hbc (4.3MB)
export_exit=0
```

### Non testé à ce stade (NON TESTÉ)

- **Rendu visuel** des écrans 15–20 (clair/sombre, FR/AR RTL) sur téléphone ou émulateur : toujours sans appareil ni SDK Android/iOS sur le poste (B-12). Procédure : ouvrir l’onglet Plus, parcourir chaque entrée en français puis en arabe, vérifier le miroir, la lisibilité Amiri et les contrastes.
- **Rechargement natif RTL** après changement de langue : simulé par Jest (`applyLanguageDirection` remplacé), comportement réel à confirmer sur un build de développement.
- **Feuille de partage native** : `Share.share` espionné en Jest, pas sur appareil.
- **Liens `mailto:` / `tel:` réels** : aucune coordonnée fournie (B-04) ; logique testée en unitaire seulement.
- **Lien externe de confidentialité** : aucune URL fournie (B-08) ; le bouton reste masqué.
- **Boîtes de confirmation et opérations de fichiers réelles** : `Alert.alert` et le module de téléchargement sont doublés en Jest ; à vérifier sur appareil.

### Prochaine étape

Phase 7 (qualité, builds EAS, documentation de publication) après validation utilisateur de cette phase 6 ; les points restants de la phase 5 (replanification auto, alarmes exactes Android) restent ouverts.

## Phase 7–8 — qualité, documentation, recette finale (22/12/2026)

### Fait

- **Reste de la phase 5** :
  - `src/prayer/alertScheduler.ts` : canal Android, planification de la fenêtre glissante, **nouvelle tentative par notification** (2 essais) et comptage des échecs, autorisation des **alarmes exactes** Android 12+ (lecture et demande système), contrôle de la permission de notification.
  - `src/prayer/PrayerProvider.tsx` : **replanification automatique** à l'ouverture et à chaque retour au premier plan quand les alertes sont activées et une ville choisie ; échec silencieux retenté plus tard.
  - `app/priere/alertes.tsx` : utilise le planificateur partagé, affiche les échecs de planification et la section « alarmes exactes » avec action réelle selon l'état (accordées / refusées / indisponibles).
- **Cohérence i18n** : la date de l'écran Prière n'utilise plus `toLocaleDateString('fr-FR')` (ICU non garanti sous Hermes, mois français en interface arabe) mais `formatDate` JJ/MM/AAAA, sans dépendance ICU.
- **Accessibilité** : `useReduceMotion` est désormais consommé par la pile de navigation et la modale du lecteur. `__tests__/contrast.test.ts` vérifie 28 paires WCAG AA (texte ≥ 4,5:1, composants ≥ 3:1). Audit et limites dans `docs/ACCESSIBILITE.md`.
- **Permissions** : revue de la chaîne complète (notifications, alarmes exactes, audio arrière-plan, localisation, micro non demandé) dans `docs/PERMISSIONS.md`.
- **Documentation** : `README.md`, `docs/SETUP.md`, `docs/PUBLICATION.md`, `docs/LIMITES.md`, `docs/RECETTE.md`, `docs/ACCESSIBILITE.md`, `docs/PERMISSIONS.md`.
- **Builds** : `eas.json` créé avec les profils `development`, `preview` et `production` ; les builds réels restent bloqués par l'absence de comptes/identifiants (B-09).
- **Recette finale** : tableau exigence → statut → preuve dans `docs/RECETTE.md`, matrice des 20 écrans, langues, thèmes et états. Toute la recette visuelle sur appareil reste marquée **NON TESTÉE**.
- **Tests ajoutés** : `prayer-alerts.test.tsx` (planification, reprise, échec, alarmes exactes, permission, replanification au premier plan), `contrast.test.ts` (contrastes), `prayer-screens.test.tsx` (navigation 10–14).

### Vérifications exécutées

```text
npm run typecheck   → tsc_exit=0
npm run lint        → lint_exit=0
npm test -- --ci    → 25 suites, 207 tests passed
npx jest --coverage → lignes 79,05 % · instructions 76,46 % · branches 67,44 % · fonctions 72,23 %
npx expo-doctor     → 20/20 checks passed
npx expo export --platform android → bundle Metro construit (export_exit=0)
```

### Non testé / bloqué

- Builds EAS, installation APK/AAB/IPA, soumission stores : **BLOQUÉ B-09** (comptes et identifiants).
- Recette sur téléphone : audio réel, 30 min écran verrouillé, mode avion, permissions refusées, capteur Qibla, notifications réelles, téléchargements, partage, RTL natif, rendu des 20 écrans en clair/sombre FR/AR : **NON TESTÉ B-12/B-14**.
- Horaires comparés à la référence locale : **BLOQUÉ B-07**.
- Contenus officiels (logo, contacts, À propos, Adhan, confidentialité) : **BLOQUÉS B-03 à B-08**.

### Prochaine étape

Exécuter la recette sur appareils réels et les builds EAS dès que les comptes (B-09), l'environnement de test (B-12) et les contenus officiels sont fournis. Le code est publié sur `https://github.com/sadekhinformatique/radio-iqra-bf-app` (dépôt public, branche `master`).

### Correctif dev Android / Expo Go (22/12/2026)

- **Cause du `Failed to download remote update`** : `extra.eas.projectId: null` dans `app.json` était sérialisé en `{}` par `@expo/config`. Le serveur de développement croyait alors qu'un projet EAS était configuré et plantait (`path argument must be of type string`) dans la signature du manifeste Expo Go.
- **Correctif** : `projectId` retiré de `app.json` (`extra.eas: {}`), mises à jour OTA désactivées tant que EAS n'est pas configuré, `expo-env.d.ts` ajouté au `.gitignore` (fichier de typegen supprimé par Expo quand les routes typées sont désactivées).
- **Vérifié** : après correctif, le manifeste Expo Go est servi (`run:codesigning:eas_not_configured`) et le bundle Android a été chargé dans Expo Go sur le téléphone (logs `Android Bundled` + avertissements `expo-notifications` d'Expo Go).
- **Non testé** : captures visuelles et parcours complet sur le téléphone (connexion adb instable) ; l'application autonome installée `com.aistudio.radioiqrabf.kxmpzq` est un build externe sans lien avec ce projet et ne doit pas être utilisée avec ce serveur de développement.

### PWA, APK et dérive API (22/12/2026)

- **Dérive API corrigée** : `/api/ondemand/524` répond désormais `405` ; le chemin public actuel est `/api/station/524/ondemand` (`200`, CORS `*`, même schéma de 10 éléments). `onDemandEndpoint` et le test de configuration sont mis à jour ; la note d'historique est dans `docs/evidence/README.md`.
- **PWA** : `web` configuré (manifeste, thème, affichage standalone), `public/manifest.webmanifest`, service worker `public/sw.js` (coquille hors ligne, jamais les flux audio), icônes 192/512/maskable/apple générées par `scripts/build-pwa-icons.py`, finalisation par `scripts/finalize-pwa.js` (`404.html`, `.nojekyll`), script `npm run build:web`.
- **Compatibilité web** : confirmations via `confirmAction` (Alert est un no-op sur react-native-web), téléchargement masqué avec message honnête, alertes de prière remplacées par un état explicatif, planification automatique ignorée sur le web.
- **Déploiement** : dépôt public `radio-iqra-bf-pwa` + GitHub Pages → `https://sadekhinformatique.github.io/radio-iqra-bf-pwa/`. Chargée dans le navigateur interne : catalogue réel de 10 émissions affiché.
- **Fly.io** : déploiement sur l'app existante `radio-iqra-bf-pwa` (région `fra`) avec `Dockerfile` nginx + `fly.toml` → `https://radio-iqra-bf-pwa.fly.dev/`. Deux builds web gérés par `app.config.js`/`scripts/build-pwa.js` : sous-dossier pour GitHub Pages, racine pour Fly.io. Vérifié en navigateur : écran Bienvenue rendu, manifeste, service worker, polices et bundles servis en 200.
- **Correctifs trouvés en testant Fly.io** : après « Commencer », un rechargement RTL pouvait laisser l'utilisateur sur Bienvenue alors que l'onboarding était déjà enregistré → redirection de sécurité vers Direct si `onboardingSeen` ; sur le web, l'application attendait le chargement complet des polices (écran blanc jusqu'au timeout de 12 s) → rendu immédiat avec polices système de repli, remplacées dès chargement.
- **Lecture web vérifiée** : une émission on-demand se charge depuis l'URL AzuraCast (`paused=false`, `readyState=3`) ; sur le web, le direct démarre maintenant directement en MP3 Icecast au lieu d'attendre 15 s un HLS non lisible par le navigateur (`currentTime > 0`, `readyState=3` vérifiés dans le navigateur).
- **APK** : workflow GitHub Actions `.github/workflows/android-apk.yml` (prebuild + `assembleDebug`, artefact `radio-iqra-bf-debug-apk`). Le dépôt source a été rendu public, mais les runners GitHub Actions ne s'acquièrent toujours pas sur ce compte (`runner_id 0`, échec en 8 s, y compris pour un workflow minimal public). Le SDK Android local n'a pas pu être installé : téléchargement depuis `dl.google.com` trop lent (≈30 Ko/s). **APK NON PRODUIT** : il reste à utiliser EAS Build (compte Expo gratuit) ou un poste avec Android Studio.
- **Logo officiel** fourni par la radio : intégré dans `BrandMark`, l'icône native, l'icône adaptative, le splash, le favicon et les icônes PWA (`scripts/build-brand-assets.py`) ; B-03/B-13 résolus.
- **Page publique officielle** `https://a10.asurahosting.com/public/radio_iqra_bf` fournie : utilisée comme site dans la configuration (B-10 contourné).
- **Accès API AzuraCast** fourni pour vérification : la médiathèque expose bien durée, date d'upload et pochette par fichier ; l'API publique on-demand ne les expose toujours pas (B-11). La clé n'est stockée dans aucun fichier du dépôt.
- **Non testé** : installation de la PWA sur le téléphone (Android/iOS), exécution du workflow APK, installation de l'APK et parcours de recette sur appareil.
