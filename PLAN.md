# PLAN.md — Application mobile RADIO IQRA BF

> **Statut : phases 1 à 8 exécutées dans le code ; recette sur appareil et publication NON TESTÉES / BLOQUÉES.**
> Le journal détaillé, les preuves d'exécution et les limites actuelles sont dans `SUIVI.md`,
> `docs/RECETTE.md` et `docs/LIMITES.md`. Ce document reste le contrat de réalisation de référence.
> Date : 22/12/2026 · Workspace : `C:\Users\HP\Pictures\maquette radio validé` · Dossier cible : `radio-iqra-bf-app\`

---

## 1. Résumé exécutif

L'application cible est une application **React Native / Expo / TypeScript strict**, bilingue **français (LTR) / arabe (RTL)**, thèmes **clair / sombre / système**, construite autour d'un **lecteur audio global unique** (`expo-audio`), de **10 émissions on-demand réelles** (station AzuraCast/AzuraCast-like n° 524), d'horaires de prière calculés localement, d'alertes locales, d'une boussole Qibla et d'un menu Plus.

Points confirmés par l'audit :

1. La station **524** est bien **RADIO IQRA BF** (`shortcode: radio_iqra_bf`).
2. L'API réelle expose `nowplaying` (métadonnées live, morceau en cours, suivant, historique) et `ondemand` (10 émissions). Elle **n'expose ni durée, ni date, ni nombre d'écoutes** pour les émissions. Aucune donnée ne sera inventée.
3. La station expose un flux **HLS AAC adaptatif** (`hls_is_default: true`) et un flux **Icecast MP3 192 kbps**. Les deux répondent. Le HLS est proposé en priorité, avec repli MP3 automatique ; la décision définitive sera prise après test terrain.
4. Le domaine `radioiqraburkina.com`, présent dans les métadonnées de la station, est **mort (NXDOMAIN)**. Aucun lien actif ne pointera vers ce domaine.
5. 13 fichiers de maquette seulement sont présents ; les documents et dossiers annexes cités par le prompt (`docs/ARCHITECTURE.md`, `docs/RAPPORT_CONTROLE.md`, `tailwind.config.js`, `assets/theme.css`, `components/`, `screens/`) sont **absents**. Les écrans 06 à 20 n'ont pas de maquette HD, uniquement la maquette interactive basse fidélité.
6. Les éléments fournisseur (logos, contacts, texte À propos définitif, sons Adhan, méthode de prière validée, politique de confidentialité, comptes Play/Apple) sont **absents** et suivis dans `BLOCAGES.md`.

**Décision demandée : valider ce plan (§ 12) pour démarrer la phase 2.**

---

## 2. Audit de l'existant

### 2.1 Fichiers réellement présents

```text
stitch_radio_iqra_mobile_design_system/
├── radio_iqra_bf_design_system.md
├── architecture_des_20_crans_radio_iqra_bf.md
├── RADIO_IQRA_BF_maquette_interactive.html
├── planche_d_identit_visuelle_radio_iqra_bf/code.html
├── 01_splash_screen/code.html
├── 02_bienvenue/code.html
├── 03_accueil_direct/code.html
├── 04_lecteur_plein_cran/code.html
├── 04b_lecteur_plein_cran_pause/code.html
├── 04c_lecteur_plein_cran_connexion/code.html
├── 04d_lecteur_plein_cran_erreur/code.html
├── 04e_lecteur_plein_cran_hors_ligne/code.html
└── 05_mini_lecteur_tats/code.html
```

### 2.2 Écarts entre les documents attendus par le prompt et le workspace

| Élément attendu | Présent ? | Conséquence |
|---|---|---|
| `radio_iqra_bf_design_system.md` | Oui | Tokens complets (couleurs, typo, espacements, rayons, mouvement, contenus) |
| `architecture_des_20_crans_radio_iqra_bf.md` | Oui | Liste des 20 écrans et contraintes transverses |
| `docs/ARCHITECTURE.md` | **Non** | Architecture cible définie au § 4 du présent plan |
| `docs/RAPPORT_CONTROLE.md` | **Non** | Rapport de contrôle reconstitué via le tableau du § 12 |
| `tailwind.config.js` | **Non** | Tokens réimplémentés en TypeScript (`src/theme/tokens.ts`), pas de Tailwind en natif |
| `assets/theme.css` | **Non** | Variables CSS remplacées par tokens TS clair/sombre |
| `components/` (8 fichiers HTML) | **Non** | Composants natifs créés à partir du design system et des maquettes 01–05 |
| `screens/` (20 écrans HTML) | **Non** (seulement 01–05) | Écrans 06–20 conçus à partir de la maquette interactive + design system, à valider visuellement |
| Maquettes HD 06–20 | **Non** | Voir `BLOCAGES.md` B-02 |

La maquette interactive contient des textes et états de démonstration (faux horaires, coordonnées « à valider », mentions prototype, liens morts). Ils ne seront **jamais recopiés** : ils servent uniquement de repère de structure et de parcours.

### 2.3 Inventaire de l'identité à respecter

- **Couleurs** : vert profond `#073D32`, vert nuit `#101C19`, or `#C9A44C`, on-or `#251A00`, live `#BA1A1A`, surfaces claires `#F5F4EF` / `#FFFFFF`, sombres `#101C19` / `#152320`, etc. (palette complète clair/sombre du design system).
- **Typographie** : Crimson Pro (titres), PT Sans (interface, `tabular-nums` pour horaires/compteurs), Amiri (arabe, interlignage 1,6–1,8). Tailles minimales : 12 px. Chargement **local embarqué**, aucun CDN.
- **Formes** : rayons 6 / 10 / 12 / 16 / 20 / 9999 px. Bordures 1 px, ombres douces, liseré doré sur mini-lecteur sombre.
- **Espacements** : grille 4/8 px, marges page 16 px, gouttières 12 px, cible tactile ≥ 48 px, barre d'onglets 64 px, mini-lecteur 64 px, dégagement bas de contenu 144 px.
- **Navigation** : 5 onglets — Direct (`radio`), Émissions (`library_music`), Prière (`mosque`), Qibla (`explore`), Plus (`menu`) — icônes **Material Symbols Outlined**.
- **Motif** : étoile octogonale / Rub el Hizb stylisée en filigrane très faible opacité, jamais concurrente du texte.
- **Voix** : sobre, respectueuse ; « Direct », « Émissions », « Prière », « Qibla », « Plus » ; badge **EN DIRECT** réservé à une lecture réelle du flux.
- **Interdits** : barre de contrôle prototype, badges « Aperçu prototype » / « Écran préparé », fausse barre d'état 9:41, boutons morts, `TODO`, `any`, données inventées, WebView, `expo-av`.

---

## 3. Preuves API et contrats de données

### 3.1 Preuves brutes (détail : `docs/evidence/README.md`)

| Ressource | Observation réelle |
|---|---|
| `GET /api/nowplaying/524` | `200`, JSON, cache `max-age=15`, `Access-Control-Allow-Origin: *`. `station.id=524`, `name="RADIO IQRA BF"`, `shortcode="radio_iqra_bf"`, `frontend=icecast`, `backend=liquidsoap`, `timezone=UTC`. `live.is_live=true`, `is_online=true`. |
| `GET /api/station/524/ondemand` (ancien `/api/ondemand/524`, 405 depuis le 22/12/2026) | `200`, JSON, **10 éléments**, chacun avec exactement `track_id`, `download_url`, `media`. `download_url` relatif. Pas de durée/date/écoutes. |
| Téléchargement on-demand | `HEAD` : `200`, `audio/mpeg`, `Content-Length: 25019151` (≈ 25 Mo), `Accept-Ranges: bytes`, `Content-Disposition` avec nom de fichier. Plage `0-4095` : `206`, début ID3. |
| Art on-demand | `302` vers `/static/uploads/radio_iqra_bf/album_art.1774272029.png` puis `200`, `image/png`, 1 011 512 octets. Image générique partagée. |
| Flux direct MP3 | `https://a10.asurahosting.com:8170/radio.mp3` : `206`, Icecast, `audio/mpeg`, 192 kbps, 44,1 kHz, stéréo, `icy-name: RADIO IQRA BF`. |
| Flux direct HLS | `https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8` : master `200` avec 3 variantes AAC (`aac_lofi` 52,8 kbps, `aac_midfi` 105,6 kbps, `aac_hifi` 211,2 kbps). Segment immédiat : `206`, `video/mp2t`, ~2 s. |
| Site officiel | `radioiqraburkina.com` et `www.radioiqraburkina.com` : **NXDOMAIN**. |

Les réponses brutes, en-têtes et binaires d'en-tête sont archivés dans `radio-iqra-bf-app/docs/evidence/`.

### 3.2 Contrats Types/Zod (phase 1)

Fichiers : `docs/contracts/api-contract.ts` (schémas + types inférés + helpers) et `docs/contracts/validate-evidence.ts` (validation contre les captures). Ils seront déplacés dans `src/api/contracts.ts` en phase 2.

Principes :

- Types dérivés par `z.infer` : aucune interface dupliquée, aucun `any`.
- Champs validés strictement sur ce qui existe réellement ; Zod ignore les champs inconnus supplémentaires (tolérance aux ajouts API) sans masquer les champs requis manquants.
- `cache` et `playlist_chain` typés `unknown | null` car aucune structure réelle n'est fournie ; `remotes` et `custom_fields` en tableaux `unknown`.
- URLs : `z.url()` pour les URLs absolues ; `art` accepte `""` (repli visuel) ; `download_url` est une chaîne non vide résolue par `resolveApiUrl(value, baseUrl)` avec contrôle de protocole.
- `ondemand` : **aucun champ durée/date ajouté**. `displayTitle()` nettoie les espaces initiaux et se replie sur `text` si `title` est vide.
- Test réel exécuté (copie temporaire, `tsc --strict --noEmit` + Node) : `tsc_exit=0`, 4 contrôles `PASS`, rejet d'un payload incomplet avec 29 champs manquants signalés. Sortie complète dans `SUIVI.md`.

Extrait du contrat (voir fichier complet) :

```ts
export const SongSchema = z.object({
  id: z.string(), art: z.union([HttpUrlSchema, z.literal('')]),
  custom_fields: z.array(z.unknown()), text: z.string(), artist: z.string(),
  title: z.string(), album: z.string(), genre: z.string(), isrc: z.string(), lyrics: z.string(),
});

export const OnDemandItemSchema = z.object({
  track_id: z.string().min(1),
  download_url: z.string().min(1), // relatif dans la réponse réelle
  media: SongSchema,
});
export const OnDemandResponseSchema = z.array(OnDemandItemSchema);

export const NowPlayingResponseSchema = z.object({
  station: StationSchema, listeners: ListenerCountsSchema, live: LiveSchema,
  now_playing: CurrentSongPlaySchema, playing_next: NextSongPlaySchema,
  song_history: z.array(HistorySongPlaySchema), is_online: z.boolean(), cache: z.unknown().nullable(),
});
```

### 3.3 Conséquences produit imposées par l'API

- **Titres nettoyés** : `title.trim()`, espaces multiples réduits ; pas d'affichage brut d'un espace initial.
- **Pas de durée/date dans le catalogue** : la durée n'apparaît qu'une fois le média réellement chargé dans le lecteur ; aucune date de publication, aucun nombre d'écoutes, aucune catégorie inventée.
- **`artist` vide** : la ligne artiste est masquée. Le libellé principal est le titre nettoyé.
- **Pochettes génériques** : affichage réel de l'image distante avec repli local (motif + icône) si vide/erreur ; pas de pochettes génératives par émission.
- **Métadonnées live partielles** : `duration=0` et `remaining=0` ne sont pas affichés comme durée ; l'état « à l'antenne » provient de l'API, tandis que le badge **EN DIRECT** provient uniquement de l'état réel du lecteur.
- **URLs d'art et de téléchargement** résolues contre `https://a10.asurahosting.com` ; hôtes autorisés limités à la configuration station (`https:` uniquement) pour éviter toute URL arbitraire.
- **Cache** : `nowplaying` rafraîchi au plus toutes les 15–20 s (cache API 15 s), uniquement au premier plan ; `ondemand` mis en cache local pour permettre la consultation hors ligne des titres.

---

## 4. Architecture cible

### 4.1 Pile technique (documentation officielle consultée le 22/12/2026)

| Domaine | Choix | Version cible | Justification / source |
|---|---|---|---|
| Socle | Expo SDK 58 (`latest` npm : 58.1.4), React Native 0.88.2, React 19.3.0 | SDK 58.1.4 | Versions alignées sur `expo@58.1.4/bundledNativeModules.json` ; nouvelles architectures par défaut |
| Langage | TypeScript strict | version alignée par `npx expo install` | `strict: true`, `noUncheckedIndexedAccess: true`, aucun `any` |
| Navigation | Expo Router, onglets JavaScript `Tabs` + pile racine, `tabBar` personnalisé | `expo-router ~58.1.1` | Documentation « JavaScript tabs » (SDK 56+) : `Tabs` + `tabBar` custom pour barre 64 px et RTL contrôlé |
| Audio | **`expo-audio` uniquement** | `~58.0.12` | Docs Expo : plugin `enableBackgroundPlayback: true`, `setAudioModeAsync({ shouldPlayInBackground: true })`, `setActiveForLockScreen` obligatoire sur Android pour lecture arrière-plan durable (> ~3 min), `updateLockScreenMetadata`, `clearLockScreenControls` |
| Localisation | `expo-localization` + dictionnaires TS typés + `I18nManager` | `~58.0.5` | Détection langue appareil, RTL natif ; pas de i18next nécessaire pour 2 langues |
| Polices | Fichiers TTF locaux dans `assets/fonts/` + `expo-font` | `~58.0.12` | Embarquement sans CDN ; licences OFL conservées |
| Icônes | Material Symbols Outlined embarqué (TTF + table de codepoints typée) | — | Fidélité au design system ; aucun chargement réseau |
| Requêtes API | `fetch` natif + `AbortController` + timeout + Zod | — | Pas d'axios |
| Stockage local | `@react-native-async-storage/async-storage` | `2.2.0` | Préférences, favoris, recherches récentes, catalogue en cache, métadonnées de téléchargements |
| Fichiers hors ligne | `expo-file-system` nouvelle API (`File.createDownloadTask`, `Paths.document`, progression, pause/annulation) | `~58.0.18` | Docs SDK 58 : `createDownloadTask` avec `onProgress`, `signal`, `DownloadTaskState` ; l'ancienne API `createDownloadResumable` est dépréciée et jettera en runtime |
| Réseau | `expo-network` (`useNetworkState`) | `~58.0.6` | Détection hors ligne indicative, complétée par les erreurs réelles de requête/lecteur |
| Localisation GPS | `expo-location` (`requestForegroundPermissionsAsync`, `watchHeadingAsync`, `trueHeading`, `accuracy`) | `~58.0.24` | Docs : `trueHeading` nécessite la permission de localisation, retourne `-1` sinon ; `accuracy` 0–3 ; `headingAccuracy` iOS |
| Notifications | `expo-notifications` locales uniquement | `~58.1.12` | Docs : canal Android obligatoire avant permission, `SCHEDULE_EXACT_ALARM` + `getExactAlarmPermissionsAsync` / `requestExactAlarmPermissionsAsync`, limites iOS 64 notifications en attente |
| Prière | `adhan` | `4.4.6` | Calcul local hors ligne, méthodes reconnues ; paramètres par défaut **à valider** |
| Validation | `zod` | `4.6.7` | Contrats dérivés des réponses réelles |
| Graphismes | `react-native-svg` | `15.16.0` | Motif géométrique, boussole Qibla, illustrations d'état |
| Divers | `expo-splash-screen ~58.0.15`, `expo-status-bar ~58.0.6`, `expo-system-ui ~58.0.7`, `expo-updates ~58.0.24`, `expo-constants ~58.0.16`, `expo-dev-client ~58.0.23` | SDK 58 | Splash natif, barre d'état réelle, thème natif, rechargement après bascule RTL, version app, builds de développement |
| Dépendances pair Expo Router | `react-native-safe-area-context ~5.11.1`, `react-native-screens ~4.31.0`, `react-native-gesture-handler ~3.3.0`, `react-native-reanimated 4.7.1`, `react-native-worklets 0.13.3` | SDK 58 | Requises par Expo Router ; installées via `npx expo install` |
| Tests / qualité | `jest-expo ~58.0.17`, `jest`, `@testing-library/react-native 14.1.1`, `eslint-config-expo ~58.0.4`, `eslint`, `prettier` | alignées | Tests de logique et composants ; `tsc --noEmit`, lint, `npx expo-doctor` |
| Build / distribution | EAS Build (`eas-cli` via `npx`), `eas.json` | — | Comptes et identifiants **à fournir** (BLOCAGES B-09) |

**Écartés explicitement** : `expo-av` (interdit), WebView (interdit), `react-native-track-player` ou toute autre bibliothèque audio (uniquement si un test réel démontre l'insuffisance d'`expo-audio`), axios, NativeWind/Tailwind runtime, SQLite (inutile pour le volume), backend maison, push distant, analytics/tracking.

Toutes les installations se feront par `npx expo install` (versions alignées SDK), jamais par un `npm install` sauvage pour une dépendance native. `npx expo-doctor` sera exécuté après chaque phase.

### 4.2 Arborescence cible

```text
radio-iqra-bf-app/
├── app/                              # Routes Expo Router
│   ├── _layout.tsx                   # Providers, polices, splash, lecteur global, mini-lecteur
│   ├── index.tsx                     # 01 Bootstrap / redirection onboarding
│   ├── bienvenue.tsx                 # 02 Bienvenue
│   ├── player.tsx                    # 04 Lecteur plein écran (tous états)
│   ├── (tabs)/
│   │   ├── _layout.tsx               # Barre 5 onglets personnalisée + mini-lecteur
│   │   ├── index.tsx                 # 03 Accueil Direct
│   │   ├── emissions.tsx             # 06 Catalogue
│   │   ├── priere.tsx                # 10 Prière
│   │   ├── qibla.tsx                 # 13 Qibla
│   │   └── plus.tsx                  # 15 Plus
│   ├── emissions/
│   │   ├── [trackId].tsx             # 07 Détail
│   │   ├── recherche.tsx             # 08 Recherche
│   │   └── favoris.tsx               # 09 Favoris / Hors ligne
│   ├── priere/
│   │   ├── ville.tsx                 # 11 Ville & calcul
│   │   └── alertes.tsx               # 12 Alertes
│   ├── qibla/calibration.tsx         # 14 Calibration
│   └── plus/
│       ├── contact.tsx               # 16 Contact
│       ├── a-propos.tsx              # 17 À propos
│       ├── parametres.tsx            # 18 Paramètres
│       ├── langue.tsx                # 19 Langue
│       └── confidentialite.tsx       # 20 Confidentialité
├── assets/
│   ├── fonts/                        # Crimson Pro, PT Sans, Amiri + licences OFL
│   ├── icons/                        # Material Symbols Outlined + app icon provisoire
│   └── images/                       # Motif, splash provisoire
├── config/stations/
│   ├── types.ts                      # StationConfig
│   ├── radio-iqra-bf.ts              # Toute la configuration station (aucun secret)
│   └── index.ts
├── src/
│   ├── api/                          # client fetch, contracts Zod, endpoints, hooks nowplaying/ondemand
│   ├── audio/                        # AudioProvider, machine d'états, métadonnées écran verrouillé
│   ├── offline/                      # téléchargements, vérification fichiers, suppression
│   ├── prayer/                       # calcul adhan, villes générées GeoNames, planification notifications
│   ├── qibla/                        # cap initial, lecture trueHeading, précision
│   ├── storage/                      # AsyncStorage versionné (settings, favoris, cache, downloads)
│   ├── i18n/                         # fr.ts, ar.ts, provider, direction, formatage
│   ├── theme/                        # tokens clair/sombre, ThemeProvider, StatusBar
│   ├── ui/                           # composants natifs (Button, Card, StateView, MiniPlayer, etc.)
│   └── utils/                        # normalisation texte, recherche, formatage
├── docs/
│   ├── evidence/                     # preuves API brutes (déjà présentes)
│   ├── contracts/                    # contrats Types/Zod phase 1
│   ├── README.md / SETUP.md          # doc installation, build, test (phases 7–8)
│   └── PUBLICATION.md                # fiche publication + limites (phase 7)
├── __tests__/                        # tests unitaires/intégration
├── app.json / app.config.ts          # config Expo + plugins
├── eas.json                          # profils development / preview / production
├── PLAN.md · SUIVI.md · BLOCAGES.md
└── package.json · tsconfig.json · eslint.config.js · jest.config.js
```

### 4.3 Configuration station isolée (aucune constante station dans les écrans)

`config/stations/radio-iqra-bf.ts` portera uniquement des valeurs vérifiées :

```ts
export const radioIqraBf: StationConfig = {
  key: 'radio-iqra-bf',
  apiStationId: 524,
  apiBaseUrl: 'https://a10.asurahosting.com',
  shortcode: 'radio_iqra_bf',
  name: 'RADIO IQRA BF',
  streams: {
    hls: 'https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8',
    mp3: 'https://a10.asurahosting.com:8170/radio.mp3',
    preferred: 'hls',      // hls_is_default = true ; à confirmer terrain
    fallback: 'mp3',
  },
  websiteUrl: null,         // domaine NXDOMAIN — masqué
  qibla: { kaabaLat: 21.4225, kaabaLng: 39.8262 },
  prayer: {
    timezone: 'Africa/Ouagadougou',
    defaultMethod: 'MuslimWorldLeague', // PROVISOIRE — à valider (BLOCAGES B-07)
    defaultMadhab: 'shafi',             // PROVISOIRE — à valider
    allowMethodChoice: true,
  },
  assets: { logoLight: null, logoDark: null },
} as const;
```

Aucune clé, aucun jeton, aucun secret. Les coordonnées de la Kaaba sont des constantes géographiques connues, pas une donnée éditoriale inventée.

### 4.4 Gestion d'état

- **AudioProvider** (contexte racine) : un seul lecteur `expo-audio` pour toute l'application, source active (`live` ou `on-demand`), statut, erreur, URL de repli, téléchargements en cours de lecture.
- **StationProvider / Query hooks** : `nowplaying` et `ondemand` avec cache, fraîcheur, erreurs typées, `refetch` ; pas de bibliothèque de data fetching lourde.
- **SettingsProvider** : langue, thème, onboarding vu, favoris, recherches récentes, ville/méthode/madhab, préférences d'alertes, index des téléchargements (AsyncStorage versionné `v1`, migration explicite).
- **DownloadsProvider** : tâches `File.createDownloadTask`, progression réelle, pause/annulation/suppression, erreurs stockage.
- **Thème / i18n / direction** dérivés des réglages ; tous les textes via `t()`.

---

## 5. Inventaire des 20 écrans et de leurs états

Légende : **L** = chargement, **V** = vide, **E** = erreur, **H** = hors ligne. Tous les écrans existent en clair/sombre et FR/AR RTL.

| # | Écran | Route / composant | Source de données | États et comportements clés |
|---|---|---|---|---|
| 01 | Splash | Splash natif + `app/index.tsx` | Aucune (bootstrap local) | Fond vert profond, mot-symbole réservé (pas de faux logo), motif discret ; maintien du splash natif pendant chargement polices/préférences ; redirection vers Bienvenue (1er lancement) ou Direct. Pas de fausse barre d'état. |
| 02 | Bienvenue | `/bienvenue` | Locale (`expo-localization`) | Choix FR / العربية, aperçu RTL, bouton « Commencer », « Passer » (langue appareil par défaut) ; persistance ; aucun réseau. État d'erreur de stockage → message et réessayer. |
| 03 | Accueil Direct | `/(tabs)/index` | `nowplaying/524` + AudioProvider | **6 états lecteur** : prêt (aucune lecture, pas de badge EN DIRECT), connexion, lecture réelle (EN DIRECT), pause, erreur (réessayer), hors ligne. Métadonnées : **L** squelettes, **E** indisponible sans bloquer le lecteur, **H** dernières métadonnées avec horodatage. Bloc « à l'antenne » = données API réelles (`now_playing`), « à suivre » seulement si `playing_next` réel. Raccourcis Émissions / Prière / Qibla. Rafraîchissement focus + tirer pour actualiser. |
| 04 | Lecteur plein écran | `/player` (modale) | AudioProvider + `nowplaying` | Variantes réelles : lecture, pause, connexion, erreur, hors ligne ; mode direct ou émission. Pochette réelle avec repli, titre nettoyé, source. Commandes ≥ 48 px, lecture/pause, réessayer, retour. **EN DIRECT** uniquement si flux direct réellement en lecture. Aucun sélecteur de test. |
| 05 | Mini-lecteur global | Composant persistant au-dessus des onglets | AudioProvider | Masqué si aucune source active. États : direct en lecture (badge EN DIRECT), émission en lecture, pause, chargement, erreur, hors ligne. 64 px + safe area, bouton lecture/pause ≥ 48 px, appui ouvre `/player`. Un seul lecteur : lancer une émission coupe le direct et inversement. |
| 06 | Catalogue des émissions | `/(tabs)/emissions` | `ondemand/524` + cache | **L** squelettes, liste réelle (10 éléments), **V** « Aucune émission disponible », **E** message + réessayer, **H** cache local avec bandeau hors ligne ou état hors ligne sans cache. Rafraîchir. Accès recherche, favoris/hors ligne. Cartes : titre nettoyé, artiste seulement si non vide, lecture, détail. **Aucune durée/date inventée.** |
| 07 | Détail émission | `/emissions/[trackId]` | Cache catalogue, favoris, téléchargements | **L** chargement cache, **V/E** émission introuvable ou expirée (réessayer), **H** si non téléchargée. Pochette réelle/repli, titre, artiste/genre si fournis, lecture/pause (même lecteur global), favori, téléchargement avec progression réelle, suppression, état téléchargé. |
| 08 | Recherche | `/emissions/recherche` | Catalogue en cache (recherche locale) | Champ avec icône, debounce 200 ms, recherche insensible casse/accents sur titre, texte, artiste, album, genre. **V** initial avec recherches récentes (max 8, effaçables), **V** aucun résultat, catalogue non chargé → **E**/réessayer ; **H** recherche sur cache uniquement, sinon état hors ligne. Aucun appel réseau de recherche (inexistant côté API). |
| 09 | Favoris / Hors ligne | `/emissions/favoris` | AsyncStorage + fichiers locaux | Deux sections « Favoris » et « Hors ligne ». **L** hydratation, **V** listes vides respectives, **E** téléchargement échoué avec réessayer/supprimer, erreur stockage. Lecture hors ligne depuis fichier local, suppression confirmée, espace utilisé affiché. |
| 10 | Prière | `/(tabs)/priere` | `adhan` + préférences locales | **L** hydratation, **V** aucune ville choisie → CTA Ville, calcul local hors ligne, **E** coordonnées invalides. Heure courante, date, ville, 5 prières + prochaine prière (compte à rebours), méthode/madhab affichés avec mention « à valider » tant que B-07 n'est pas levé. Mise à jour minuit/retour au premier plan. |
| 11 | Ville & calcul | `/priere/ville` | Liste GeoNames embarquée + `expo-location` | Recherche locale de villes du Burkina Faso, « Ma position » (permission demandée à la demande, refus → liste manuelle sans blocage), sélection méthode et madhab, sauvegarde. **V** aucun résultat, **E** géolocalisation indisponible. Fonctionne hors ligne. |
| 12 | Alertes de prière | `/priere/alertes` | `expo-notifications` locales | Permission notifications (demandée ici seulement), canal Android, autorisation alarmes exactes Android 12+ (écran système), activation par prière, notification test réelle, planification glissante 7 jours, état de la prochaine alerte, erreurs. Refus → état explicite et alertes approximatives ou désactivées, jamais de faux « activé ». Son système par défaut uniquement (Adhan masqué). |
| 13 | Qibla | `/(tabs)/qibla` | `expo-location` (`watchHeadingAsync`) + calcul | Cap Qibla en degrés depuis le nord vrai ; **états** : capteur en attente, actif avec cap vrai et précision affichée, permission refusée, capteur indisponible/erreur → **repli en degrés seuls** (rose statique + angle), lien Calibration. Aucun usage de `magHeading` pour faire tourner l'aiguille. |
| 14 | Calibration | `/qibla/calibration` | `watchHeadingAsync` | Niveau de précision en direct, consignes figure 8, réessayer/réinitialiser ; état capteur indisponible → retour au mode degrés. |
| 15 | Plus | `/(tabs)/plus` | Navigation + `Share` natif | Liste Contact, À propos, Paramètres, Langue, Confidentialité, Partager l'application. Chaque entrée mène à un écran réel. Site officiel absent (domaine mort). Pas d'entrée morte. |
| 16 | Contact | `/plus/contact` | Config station | Coordonnées non fournies (B-04) → état vide honnête « coordonnées officielles non fournies », lignes masquées ; aucun formulaire factice, aucun email/téléphone inventé, aucun lien vers le domaine mort. |
| 17 | À propos | `/plus/a-propos` | `station.description` API + config | Présentation factuelle issue de l'API (nettoyée) clairement attribuée à la station ; texte éditorial définitif manquant → section masquée (B-05) ; version app, attribution GeoNames (CC BY 4.0). |
| 18 | Paramètres | `/plus/parametres` | Préférences locales | Thème Système/Clair/Sombre, raccourcis Langue/Alertes, gestion du stockage local (favoris, téléchargements, cache) avec confirmation, version/build. Pas de réglage sans effet. |
| 19 | Langue | `/plus/langue` | Préférences + `I18nManager` | Sélection FR (LTR) / العربية (RTL), aperçu, persistance ; application du sens RTL et rechargement contrôlé via `expo-updates` (`reloadAsync`) pour garantir un rendu natif cohérent. |
| 20 | Confidentialité | `/plus/confidentialite` | Documents client | Politique et URL absentes (B-08) → état « document non fourni », aucun texte juridique inventé, aucun lien externe factice. À compléter avant soumission store. |

**Note maquettes** : les écrans 01–05 suivent les maquettes HD existantes ; 06–20 suivent la maquette interactive basse fidélité et le design system, avec validation visuelle utilisateur à prévoir (B-02).

---

## 6. Comportements transverses détaillés

### 6.1 Machine d'états du lecteur unique

```ts
type PlaybackSource =
  | { kind: 'live' }
  | { kind: 'ondemand'; trackId: string; title: string; localUri: string | null };

type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error' | 'offline';
```

- Une seule instance de lecteur dans `AudioProvider` ; `playLive()` remplace toute émission en cours, `playOnDemand(item)` remplace le direct.
- **Badge EN DIRECT** : `source.kind === 'live' && status === 'playing' && player réellement en lecture` (statut natif confirmé). Jamais affiché en `idle`, `loading`, `paused`, `error` ou `offline`, même si `nowplaying.live.is_live === true`.
- **Direct** : tentative HLS (source préférée, adaptative) puis, sur erreur de chargement/lecture, bascule automatique vers MP3 Icecast 192 kbps avec message discret « Qualité de secours ». En cas d'échec des deux → état erreur avec réessayer. Pause du direct = arrêt de la connexion ; reprendre reconnecte au direct courant (pas de timeshift).
- **Émission** : URL distante résolue ou fichier local téléchargé ; à la fin, statut terminé géré (revient à `idle`/`paused` avec bouton réécouter, sans badge direct).
- **Arrière-plan / écran verrouillé** : `setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' })` ; plugin `expo-audio` avec `enableBackgroundPlayback: true`, `recordAudioAndroid: false`, `microphonePermission: false` (aucun enregistrement). Sur Android, `setActiveForLockScreen(true, metadata)` appelé pour chaque lecture (obligatoire pour la lecture arrière-plan durable) ; métadonnées mises à jour à chaque changement de titre ; `clearLockScreenControls` adapté à l'état. Contrôles pause/lecture natifs synchronisés avec l'état de l'app.
- **Interruptions** : appels/audio externe gérés par le mode `doNotMix` ; perte de focus audio → état pause/erreur réel, pas de reprise silencieuse non confirmée. Débranchement casque/Bluetooth : docs Expo indiquent arrêt audio automatique → état mis à jour.
- **Hors ligne** : si réseau indisponible, `playLive()` → état hors ligne avec message et bouton vérifier/réessayer ; une émission téléchargée reste lisible hors ligne.
- **Métadonnées live** : polling 20 s au premier plan uniquement, arrêt en arrière-plan (économie batterie) ; mise à jour manuelle au retour au premier plan. `now_playing` sert au titre en cours, pas à l'état du badge.

### 6.2 Hors ligne, favoris et téléchargements

- **Favoris** : clé AsyncStorage `favorites.v1` (liste ordonnée de `trackId`), indépendant du réseau ; étoile sur cartes/détail.
- **Téléchargements** : `File.createDownloadTask(url, new File(Paths.document, 'emissions', '<trackId>.mp3'), { onProgress, signal })` ; nom de fichier dérivé uniquement de `trackId` validé (`^[a-zA-Z0-9_-]+$`) ; vérification d'existence et de taille > 0 après succès ; fichier partiel supprimé en cas d'échec/annulation.
- **Persistance des téléchargements** : AsyncStorage `downloads.v1` (`trackId`, `uri`, `bytes`, `title`, `completedAt`), réconcilié au démarrage avec les fichiers réellement présents (un fichier disparu est retiré).
- **Progression réelle** uniquement (octets reçus / total, total inconnu → indéterminé) ; pause/reprise/annulation lorsque supportées par la tâche ; erreurs quota/stockage/réseau explicites. Pas de promesse de téléchargement après fermeture forcée de l'app.
- **Catalogue hors ligne** : dernière liste `ondemand` valide mise en cache (`ondemand.v1`) avec horodatage ; en cas de hors ligne, bandeau « Données enregistrées le … » ; jamais de fusion avec des données fictives.

### 6.3 Réseau et gestion d'erreurs

- `fetch` avec timeout 15 s (`AbortController`), en-têtes `Accept: application/json`, contrôle `response.ok`, validation Zod, erreurs classées : réseau/hors ligne, timeout, HTTP, contrat invalide.
- Un contrat invalide n'affiche jamais de données partielles : état erreur avec réessayer + journal de développement (sans données personnelles).
- `useNetworkState` sert d'indice d'interface ; la vérité vient de l'échec/succès réel des requêtes et du lecteur. Pas de faux état « connecté ».
- Images : échec de chargement → composant de repli local ; jamais d'image cassée visible.

### 6.4 Horaires de prière et notifications

- **Villes** : liste embarquée générée depuis `geonames-bf/BF.txt` (GeoNames CC BY 4.0, attribution visible) — villes peuplées et chefs-lieux du Burkina Faso avec latitude/longitude et fuseau `Africa/Ouagadougou` ; recherche locale insensible aux accents. Possibilité « Ma position » via `expo-location` (permission au moment de l'usage).
- **Calcul** : `adhan` avec coordonnées, date locale, méthode et madhab choisis ; fuseau `Africa/Ouagadougou` (UTC+0, sans heure d'été) ; vérification par tests unitaires contre des valeurs de référence calculées indépendamment et, à terme, contre la référence locale fournie par la radio (B-07).
- **Paramètres par défaut** : provisoires et affichés comme tels jusqu'à validation religieuse/radio. Aucune revendication d'officialité.
- **Alertes** : uniquement locales, opt-in depuis l'écran 12.
  - Canal Android créé avant toute demande de permission (`setNotificationChannelAsync`) ; permission notifications demandée à l'activation uniquement.
  - Android 12+ : `SCHEDULE_EXACT_ALARM` déclaré ; `getExactAlarmPermissionsAsync` puis `requestExactAlarmPermissionsAsync` si nécessaire (écran système). Si refus : planification `bestEffort` clairement indiquée ou désactivation expliquée, jamais de faux « exact ».
  - Planification glissante de **7 jours** × 5 prières = 35 notifications (sous la limite iOS de 64 notifications locales en attente), reprogrammée au retour au premier plan, au changement de ville/méthode/heure ou à l'activation/désactivation. Identifiants déterministes par date/prière pour éviter les doublons. Les alertes cessent si l'app n'est pas rouverte au-delà de l'horizon planifié : limite affichée dans l'écran.
  - Son système par défaut. Sons Adhan personnalisés **masqués** tant que fichiers + droits absents (B-06).
  - Notification de test réelle (délai court) pour vérifier le canal et la permission.
  - Aucun serveur push, aucun jeton, aucune donnée envoyée.

### 6.5 Qibla

- **Calcul** : cap initial du grand cercle depuis la position utilisateur vers la Kaaba (21,4225° N, 39,8262° E), normalisé `[0, 360)`, arrondi à l'entier pour l'affichage ; tests avec plusieurs villes (Ouagadougou, Bobo-Dioulasso, Paris, Dakar…).
- **Capteur** : `Location.watchHeadingAsync` ; utilisation de **`trueHeading`** quand il est valide (`0 ≤ trueHeading ≤ 360`, permission accordée). `magHeading` n'est pas utilisé pour faire tourner l'aiguille.
- **Précision** : niveau `accuracy` 0–3 traduit en libellé clair (nulle/faible/moyenne/élevée) et, sur iOS, `headingAccuracy` en degrés si disponible ; consignes de calibration.
- **Repli** : permission refusée, `trueHeading = -1`, capteur absent ou erreur → mode **degrés seuls** : rose statique, angle « Qibla à X° du nord », explication, bouton réessayer. Aucune valeur magnétique compensée approximativement.
- Arrêt de l'abonnement capteur à la sortie de l'écran / en arrière-plan pour économiser la batterie.

### 6.6 RTL, thèmes, accessibilité, sécurité

- **RTL** : `I18nManager.allowRTL(true)` + `forceRTL(true/false)` selon la langue ; rechargement contrôlé via `expo-updates` après changement (nécessite un build natif, pas Expo Go). Composants construits avec marges/paddings logiques (`marginStart/End`, `paddingStart/End`, `start/end`), miroir des icônes directionnelles (retour, chevrons) via `scaleX: -1` en RTL, chiffres et horaires en `tabular-nums`. Textes arabes en Amiri avec interlignage 1,6–1,8 ; textes français en PT Sans/Crimson Pro.
- **Thèmes** : tokens sémantiques clair/sombre complets (y compris erreurs, bordures, surfaces, badges) ; mode Système par défaut ; barre d'état native synchronisée (`expo-status-bar`) ; fond racine natif synchronisé (`expo-system-ui` + splash) ; aucun flash blanc/noir au démarrage ; persistance.
- **Accessibilité** : rôles et libellés `accessibilityLabel` localisés, cibles ≥ 48 px, contrastes AA hérités de la palette, texte redimensionnable sans troncature critique, animations respectant « réduire les animations » (`AccessibilityInfo.isReduceMotionEnabled`), pas de dépendance à la seule couleur pour l'état lecture/erreur.
- **Sécurité / vie privée** : HTTPS uniquement, aucun secret dans le code, pas de télémétrie, pas de compte, permissions demandées au moment de l'usage avec explication avant le système ; stockage local uniquement. Identifiants/hôtes d'API et de téléchargement limités à la config station.

---

## 7. Éléments manquants et comportement de repli

Tous sont tracés dans `BLOCAGES.md` (B-01 à B-14). Résumé :

| Élément | Traitement immédiat |
|---|---|
| Logos clairs/sombre, icône, splash officiels | Mot-symbole typographique + motif ; aucun emblème inventé ; remplaçable |
| Email / téléphone / adresse | Masqués ; état honnête sur Contact ; aucun bouton mort |
| Texte À propos définitif | Description API factuelle uniquement ; texte éditorial masqué |
| Sons Adhan + droits | Son système par défaut ; sélecteur masqué |
| Méthode de calcul / madhab validés | Sélectionnables, valeurs par défaut marquées provisoires |
| URL / texte politique de confidentialité | Écran 20 en état « non fourni » ; publication store impossible en l'état |
| Comptes Play / Apple / EAS / identifiants | Builds cloud et soumission non testés ; `eas.json` préparé |
| Domaine `radioiqraburkina.com` mort | Aucun lien ; site officiel masqué |
| Maquettes HD 06–20 | Conception depuis design system + maquette interactive, validation visuelle à faire |
| Durée/date on-demand | Non affichées avant lecture réelle ; pas inventées |

---

## 8. Risques et parades

| Risque | Probabilité | Impact | Parade |
|---|---|---|---|
| `expo-audio` ne gère pas HLS ou coupe en arrière-plan sur un appareil Android | Moyenne | Élevé | Test terrain prioritaire phase 3 (30 min écran verrouillé, changement réseau) ; repli MP3 immédiat ; une autre bibliothèque audio seulement sur preuve documentée |
| Flux HLS segmenté (~2 s) sensible au réseau / latence de démarrage | Moyenne | Moyen | Repli MP3 automatique ; timeout de connexion ; messages d'état honnêtes |
| Serveur Icecast/API lent (connexion initiale ~21 s observée sans timeout) | Moyenne | Moyen | Timeouts 15–20 s, 1 nouvel essai, états de chargement clairs, cache court ; pas de spinner infini |
| RTL natif avec changement de langue à chaud | Élevée | Moyen | `I18nManager` + rechargement contrôlé `expo-updates`, styles logiques, tests FR/AR sur tous les écrans |
| Notifications exactes Android 14+ refusées/restreintes | Élevée | Moyen | Demande dédiée, état explicite, repli best-effort, test réel sur Android 12+ et 14+ |
| Limite iOS de 64 notifications locales | Faible | Moyen | Fenêtre glissante 7 jours (35 notifications), reprogrammation au premier plan |
| Horaires de prière non conformes à la référence locale | Moyenne | Élevé | Choix méthode/madhab, mentions provisoires, comparaison à la référence client, tests de non-régression ; aucune officialité proclamée avant validation |
| Téléchargements interrompus / stockage plein | Moyenne | Moyen | `File.createDownloadTask`, vérification d'intégrité, nettoyage des fichiers partiels, erreurs visibles, réessayer |
| Absence d'appareil/build natif dans l'environnement | Élevée | Élevé (bloque la recette) | Préparer builds EAS/dev client, fournir procédure de test pas-à-pas, marquer **NON TESTÉ** sans simulation |
| Contenu client absent (logos, contacts, confidentialité) | Certaine | Publication bloquée | Repli propre + `BLOCAGES.md` ; ne jamais déclarer terminé |
| Dérive du schéma API | Faible | Moyen | Zod + tests de contrat sur réponses réelles ; message erreur propre |

---

## 9. Plan d'exécution en 8 phases

Chaque phase se termine par : `npx tsc --noEmit`, `npm run lint`, `npm test`, `npx expo-doctor`, sorties montrées, `SUIVI.md` mis à jour, commit Git, procédure de test téléphone. Une phase n'est jamais déclarée « ça fonctionne » sans exécution réelle.

### Phase 1 — Audit, documentation, API, contrats (LIVRÉE)
- Inventaire, lecture des maquettes, appels API réels, preuves, contrats Zod validés, `PLAN.md`, `BLOCAGES.md`, `SUIVI.md`, `docs/evidence/README.md`.
- **Sortie** : présent document + preuves. **Gate : validation utilisateur.**

### Phase 2 — Initialisation Expo et design system natif
- `create-expo-app` (template TypeScript blank, SDK 58) dans `radio-iqra-bf-app/` sans écraser `docs/`, `PLAN.md`, etc. ; `git init` + commit initial ; installation via `npx expo install` de la pile § 4.1 ; `expo-doctor`.
- Tokens clair/sombre, polices locales (Crimson Pro, PT Sans, Amiri), icônes Material Symbols, composants UI de base (bouton, carte, champ, état vide/erreur/chargement, en-tête, motif SVG), `StatusBar` réelle.
- Providers : thème, i18n FR/AR, réglages AsyncStorage, safe area, splash contrôlé.
- Navigation : onglets 5 + pile + routes des 20 écrans (écrans squelettes sans contenu factice), garde onboarding.
- **Contrôles** : `tsc`, lint, tests composants/tokens, `expo-doctor`, capteurs/écrans clair/sombre et FR/AR.

### Phase 3 — Lecteur audio global, direct, plein écran, mini-lecteur
- `config/stations/radio-iqra-bf.ts`, client API + hooks `nowplaying`/`ondemand` avec Zod, cache.
- `AudioProvider` unique (`expo-audio`), HLS prioritaire + repli MP3, machine d'états, métadonnées écran verrouillé, mode arrière-plan, plugin `expo-audio`.
- Écrans 03 (6 états réels), 04 (toutes variantes), 05 (mini-lecteur global), badge EN DIRECT véridique.
- **Tests** : unitaires machine d'états/badge (aucun EN DIRECT hors lecture réelle), tests contrat, build dev client ; **test terrain Android** obligatoire (lecture, verrouillage, 30 min, appel/audio externe, perte réseau). Si `expo-audio` insuffisant → documenter la preuve avant toute autre lib.

### Phase 4 — Émissions on-demand, recherche, favoris, hors ligne
- 06 catalogue, 07 détail, 08 recherche locale + récents, 09 favoris/hors ligne.
- Téléchargements `expo-file-system` avec progression réelle, annulation, suppression, réconciliation ; lecture locale hors ligne.
- **Tests** : hooks catalogue/cache, recherche (accents/casse), téléchargement (unitaire + terrain), bascule direct ↔ émission, zéro donnée inventée.

### Phase 5 — Prière, alertes, Qibla, calibration
- Génération liste villes GeoNames + attribution ; calcul `adhan` ; écrans 10, 11, 12.
- Notifications locales (canal Android, permissions, alarmes exactes, planification glissante 7 jours, notification test) ; écrans 13, 14 avec cap vrai + précision + repli degrés.
- **Tests** : calculs de référence, planification (bornes < 64 iOS, déduplication), permissions refusées, capteur absent simulé en test, terrain Android (30 min / permissions / mode avion) et Qibla extérieur. Horaires comparés à la référence locale → **NON TESTÉ** tant que B-07/B-12 non levés.

### Phase 6 — Menu Plus et écrans de contenu
- 15 Plus, 16 Contact, 17 À propos, 18 Paramètres, 19 Langue + rechargement RTL, 20 Confidentialité.
- Masquage propre des éléments absents ; suppression de tout texte prototype ; partage natif ; gestion stockage.
- **Tests** : bascule FR/AR RTL sur les 20 écrans, thèmes, persistance, accessibilité de base, aucun bouton mort.

### Phase 7 — Qualité, builds, documentation de publication
- Couverture de tests, audit accessibilité/contrastes, revue chaîne de permissions, `expo-doctor`, builds EAS `development`, `preview` (APK interne), `production` (APK/AAB ; IPA si compte Apple).
- Rédaction `README.md`, `docs/SETUP.md`, `docs/PUBLICATION.md` (fiche Play Store/App Store : descriptions FR/AR, captures, classification, politique de confidentialité à fournir), `docs/LIMITES.md`.
- Tests terrain complets sur appareils réels avec preuves horodatées ; tout non exécuté est marqué **NON TESTÉ** avec procédure.

### Phase 8 — Recette finale et correction
- Tableau exigence → statut → preuve (§ 12), revue des 20 écrans × 2 langues × 2 thèmes × états (L/V/E/H), vérification de la définition de terminé (section 7 du prompt), correction des écarts, rapport final honnête. Aucun « terminé » si B-09/B-10/B-12/B-14 ou contenus client manquants.

---

## 10. Stratégie de tests et preuves

### 10.1 Automatisés (reproductibles localement)

- **Contrats** : schémas Zod contre réponses réelles capturées + payloads invalides + résolution d'URLs relatives + nettoyage de titres.
- **Logique pure** : machine d'états audio (badge EN DIRECT, bascule direct ↔ émission, repli HLS→MP3), recherche locale, calculs Qibla (valeurs de référence), horaires de prière (dates/ville/méthode), planification notifications (fenêtre 7 jours, limite 64, déduplication), résolution des noms de fichiers de téléchargement.
- **Composants** : rendu des états L/V/E/H, actions réelles (pas de `onPress` vide), bascule thème/langue, accessibilité de base.
- **Commandes de porte** : `npx tsc --noEmit`, `npm run lint`, `npm test`, `npx expo-doctor`.
- **Limite** : Jest/React Native Testing Library ne prouvent pas l'audio natif, les notifications réelles, le capteur, l'écran verrouillé ni les builds. Ces points restent **NON TESTÉS** jusqu'aux essais terrain.

### 10.2 Matrice de tests terrain (à exécuter sur build de développement, pas Expo Go)

| Scénario | Procédure | Critère de réussite | Statut actuel |
|---|---|---|---|
| Lecture directe | Ouvrir l'app, appuyer « Écouter le direct » | Son clair, badge EN DIRECT seulement en lecture, titre API affiché | **NON TESTÉ** |
| Arrière-plan Android 30 min | Lancer direct, verrouiller, attendre 30 min, noter minutes visibles, déverrouiller | Lecture continue ≥ 30 min, contrôles écran verrouillé fonctionnels, badge/état cohérents | **NON TESTÉ** |
| Arrière-plan iOS | Même scénario | Lecture continue, contrôles Centre de contrôle/écran verrouillé | **NON TESTÉ** |
| Verrouillage + émission | Lancer une émission, verrouiller, changer de piste | Continuité, titre/métadonnées corrects, pas de badge EN DIRECT | **NON TESTÉ** |
| Bascule direct ↔ émission | Lancer direct puis émission puis direct | Une seule source audible, l'ancienne s'arrête, mini-lecteur cohérent | **NON TESTÉ** |
| Mode avion | Activer mode avion ; tester direct, catalogue, émission téléchargée, prière, Qibla | Direct : état hors ligne honnête ; catalogue : cache ou état hors ligne ; émission téléchargée lisible ; prière/Qibla degrés fonctionnels | **NON TESTÉ** |
| Perte réseau en lecture | Couper Wi-Fi/données en pleine lecture puis rétablir | État erreur/hors ligne visible, réessayer fonctionne, pas de faux EN DIRECT | **NON TESTÉ** |
| Permissions refusées | Refuser localisation, notifications, alarmes exactes | Aucun crash, explications claires, replis (Qibla degrés, alertes désactivées/approx.) | **NON TESTÉ** |
| Notifications de prière | Activer 5 alertes, vérifier canal Android, alarmes exactes, notification test, attendre une échéance réelle | Notification reçue à l'heure prévue (ou approx. signalée), contenu correct, pas de doublon | **NON TESTÉ** |
| Horaires vs référence locale | Comparer 5 prières sur 3 dates (dont Ramadan) avec la référence fournie par la radio | Concordance à la minute selon méthode validée | **NON TESTÉ — B-07** |
| Qibla terrain | Comparer cap affiché avec boussole physique/site extérieur, vérifier précision affichée, tester sans capteur/permission | Cap vrai cohérent, précision visible, repli degrés propre | **NON TESTÉ** |
| Téléchargement / hors ligne | Télécharger une émission (~25 Mo), couper réseau, lire, supprimer | Progression réelle, fichier lisible hors ligne, suppression effective, stockage libéré | **NON TESTÉ** |
| RTL complet | Basculer en arabe, parcourir les 20 écrans | Miroir correct, textes Amiri lisibles, aucune troncature critique, persistance après redémarrage | **NON TESTÉ** |
| Services / achats | Aucun service payant, aucun achat | Sans objet | — |

### 10.3 Preuves à conserver

Sorties de commandes horodatées dans `SUIVI.md`, captures d'écran des écrans clés (clair/sombre, FR/AR), journaux `adb logcat` pour l'audio/notifications, enregistrement ou relevé horodaté du test 30 min, rapports EAS. Toute preuve non obtenue reste listée **NON TESTÉ** avec sa procédure.

---

## 11. Definition of Done (section 7 du prompt) — état initial

| Exigence | Statut actuel | Preuve attendue |
|---|---|---|
| 20 écrans réels + états L/V/E/H | Non commencé | Code + captures + tests |
| Bilingue FR/AR RTL complet | Non commencé | Captures 20 écrans × 2 langues |
| Clair/sombre complets | Non commencé | Captures + tests tokens |
| Identité fidèle, polices embarquées sans CDN | Non commencé | Assets locaux + licences + revue visuelle |
| Aucun `expo-av`, aucun `any`, aucun secret | Audit initial OK | `grep`, `tsc`, revue |
| Audio global unique, badge EN DIRECT véridique | À faire | Tests + terrain |
| 30 min écran verrouillé Android réel | **NON TESTÉ** | Relevé horodaté + vidéo/logs |
| Mode avion | **NON TESTÉ** | Procédure + captures |
| Autorisations refusées | **NON TESTÉ** | Procédure + captures |
| Horaires vs référence locale | **NON TESTÉ** | Tableau comparatif validé |
| Qibla terrain | **NON TESTÉ** | Relevé extérieur + précision |
| Tests services externes | API : preuves phase 1 ; audio/notifications : **NON TESTÉ** | `docs/evidence/` + logs |
| APK/AAB EAS | **NON TESTÉ / bloqué B-09** | Rapport EAS + hash |
| README / SETUP / fiche publication / limites | À faire (phase 7) | Fichiers livrés |
| Tableau exigence/statut/preuve | Initialisé (§ 12), à compléter | Tableau final phase 8 |
| Contenus client (logos, contacts, Adhan, méthode, confidentialité) | **MANQUANTS** | Validation client |

---

## 12. Décisions à valider avant la phase 2

1. **Pile technique** : Expo SDK 58.1.4 + Expo Router + `expo-audio` seul + AsyncStorage + `adhan` + Zod + polices TTF locales + Material Symbols embarqué. D'accord ?
2. **Flux direct** : HLS prioritaire (car `hls_is_default=true`) avec repli MP3, décision définitive après test terrain. D'accord ?
3. **Configuration station** : `config/stations/radio-iqra-bf.ts` avec les URLs vérifiées, site officiel désactivé (NXDOMAIN), méthode/madhab de prière provisoires explicitement marqués « à valider ». D'accord ?
4. **Écrans 06–20** : conception depuis la maquette interactive basse fidélité et le design system, puis validation visuelle. D'accord ?
5. **Éléments manquants** : masquage propre + états honnêtes (`BLOCAGES.md`), sans aucun contenu inventé. D'accord ?
6. **Identifiants d'application et comptes** : fournir les noms de paquet/bundle, comptes Expo/EAS, Google Play et Apple Developer pour les builds et la publication (phase 7). Sinon ces points resteront **NON TESTÉS / bloqués**.
7. **Textes arabes** : traduction initiale rédigée par l'équipe puis à faire relire par la radio avant publication. D'accord ?
8. **Validation de la phase 1** : autorisez-vous le démarrage de la phase 2 (initialisation Expo, installation des dépendances, design system et navigation) ?

---

## 13. Annexes

- **Preuves brutes** : `docs/evidence/` et index `docs/evidence/README.md`.
- **Contrats Types/Zod** : `docs/contracts/api-contract.ts`, validation `docs/contracts/validate-evidence.ts`.
- **Blocages** : `BLOCAGES.md`.
- **Journal des phases** : `SUIVI.md`.
- **Documentation officielle consultée** : docs Expo SDK 58 (`expo-audio`, `expo-location`, `expo-notifications`, `expo-file-system`, `expo-network`, « JavaScript tabs » / `expo-router`), documentation Apple `UNUserNotificationCenter` / `UNNotificationSound`, `bundledNativeModules.json` Expo 58.1.4, readme GeoNames.
