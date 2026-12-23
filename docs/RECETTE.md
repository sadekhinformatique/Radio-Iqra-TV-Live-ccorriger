# Recette finale : exigence → statut → preuve

Dernière mise à jour : 22/12/2026.
Statuts : **Livré** (code + contrôle automatisé), **Partiel**, **NON TESTÉ** (appareil requis),
**Bloqué** (contenu/compte manquant).

## 1. Définition de terminé

| Exigence | Statut | Preuve |
|---|---|---|
| 20 écrans réels avec états chargement/vide/erreur/hors ligne | **Livré** (code) — recette visuelle **NON TESTÉE** | `app/` (20 routes), tests d'intégration Expo Router, § 2 |
| Bilingue FR/AR RTL complet | **Livré** (dictionnaires + direction) — rendu natif **NON TESTÉ** | `src/i18n/`, `__tests__/i18n.test.ts`, rendu AR des écrans Plus, `docs/ACCESSIBILITE.md` |
| Thèmes clair/sombre complets | **Livré** (tokens + tests) — rendu **NON TESTÉ** | `src/theme/tokens.ts`, `__tests__/tokens.test.ts`, `__tests__/contrast.test.ts` |
| Identité fidèle, polices embarquées sans CDN | **Livré** : logo officiel fourni et décliné, polices et icônes locales | `assets/images/logo-official*`, `scripts/build-brand-assets.py`, `assets/fonts/` + licences |
| Aucun `expo-av`, `any`, secret | **Livré** | `grep` (0 occurrence applicative), `tsc --noEmit`, `config/stations` sans clé |
| Audio global unique, badge EN DIRECT véridique | **Livré** (machine + tests) — audio réel **NON TESTÉ** | `src/audio/`, `__tests__/player-machine.test.ts`, `audio-provider.test.tsx`, `mini-player.test.tsx` |
| 30 min écran verrouillé Android | **NON TESTÉ** | Procédure : `SUIVI.md` phase 3 |
| Mode avion | **NON TESTÉ** | Procédure : `SUIVI.md` phase 3 |
| Autorisations refusées | **Partiel** : replis codés, dialogue système non exécuté | `docs/PERMISSIONS.md` ; mesures/QR en mode degrés |
| Horaires vs référence locale | **NON TESTÉ / Bloqué** B-07 (méthode non validée) | `BLOCAGES.md` B-07 |
| Qibla terrain | **NON TESTÉ** | Procédure : `SUIVI.md` phase 5 |
| Tests services externes | **Partiel** : API prouvée en phase 1 ; audio/notifications **NON TESTÉS** | `docs/evidence/`, `SUIVI.md` |
| APK/AAB EAS | **Bloqué** B-09 + **NON TESTÉ** | `eas.json` prêt ; aucun compte EAS/Play/Apple |
| README / SETUP / publication / limites | **Livré** | `README.md`, `docs/SETUP.md`, `docs/PUBLICATION.md`, `docs/LIMITES.md` |
| Tableau exigence/statut/preuve | **Livré** | ce document |

## 2. Matrice des 20 écrans

Tous les écrans existent en code, en clair/sombre et FR/AR. La colonne « Appareil » est
uniformément **NON TESTÉE** : aucun téléphone ni émulateur dans l'environnement (B-12).

| # | Écran | Fichier | Couverture automatisée | Appareil |
|---|---|---|---|---|
| 01 | Splash / bootstrap | `app/index.tsx` | redirection racine (navigation) | NON TESTÉ |
| 02 | Bienvenue | `app/bienvenue.tsx` | aperçu FR/AR, Commencer, Passer | NON TESTÉ |
| 03 | Accueil Direct | `app/(tabs)/direct.tsx` | états lecteur/antenne (audio, navigation) | NON TESTÉ |
| 04 | Lecteur plein écran | `app/player.tsx` | lecture, pause, émission, erreur (audio) | NON TESTÉ |
| 05 | Mini-lecteur | `src/ui/MiniPlayer.tsx` | badge EN DIRECT, états (mini-player) | NON TESTÉ |
| 06 | Catalogue | `app/(tabs)/emissions.tsx` | catalogue réel, états (emissions-screens) | NON TESTÉ |
| 07 | Détail émission | `app/emissions/[trackId].tsx` | lecture, favori, téléchargement | NON TESTÉ |
| 08 | Recherche | `app/emissions/recherche.tsx` | filtrage, récents, aucun résultat | NON TESTÉ |
| 09 | Favoris / hors ligne | `app/emissions/favoris.tsx` | favoris, téléchargements, suppression | NON TESTÉ |
| 10 | Prière | `app/(tabs)/priere.tsx` | calcul et prochaine prière (logique) | NON TESTÉ |
| 11 | Ville et calcul | `app/priere/ville.tsx` | villes, préférences (logique) | NON TESTÉ |
| 12 | Alertes de prière | `app/priere/alertes.tsx` | planification, reprise, alarmes exactes (scheduler) | NON TESTÉ |
| 13 | Qibla | `app/(tabs)/qibla.tsx` | géométrie du cap (logique) | NON TESTÉ |
| 14 | Calibration | `app/qibla/calibration.tsx` | précision (logique) | NON TESTÉ |
| 15 | Plus | `app/(tabs)/plus.tsx` | navigation de chaque entrée, partage | NON TESTÉ |
| 16 | Contact | `app/plus/contact.tsx` | état vide honnête, canaux (unitaire) | NON TESTÉ |
| 17 | À propos | `app/plus/a-propos.tsx` | description API attribuée | NON TESTÉ |
| 18 | Paramètres | `app/plus/parametres.tsx` | thème, cache, favoris, téléchargements | NON TESTÉ |
| 19 | Langue | `app/plus/langue.tsx` | bascule AR, persistance, direction | NON TESTÉ |
| 20 | Confidentialité | `app/plus/confidentialite.tsx` | état « non fourni », sections | NON TESTÉ |

## 3. Matrice langues / thèmes / états

| Dimension | Vérifié automatiquement | Sur appareil |
|---|---|---|
| FR (LTR) | tous les tests d'intégration | NON TESTÉ |
| AR (RTL) | dictionnaires complets, rendu AR des 6 écrans Plus, direction du texte | NON TESTÉ |
| Thème clair | tokens + contrastes + tests d'écrans | NON TESTÉ |
| Thème sombre | tokens + contrastes | NON TESTÉ |
| Thème système | provider (tests) | NON TESTÉ |
| Chargement | composants Skeleton/StateView | NON TESTÉ |
| Vide | états vides réels (catalogue, contact, confidentialité…) | NON TESTÉ |
| Erreur | états d'erreur + réessayer | NON TESTÉ |
| Hors ligne | cache catalogue, écoute locale, messages honnêtes | NON TESTÉ |
| PWA (web) | export Metro web, manifeste, service worker, catalogue réel chargé dans le navigateur interne | Installation et rendu sur téléphone NON TESTÉS |
| APK Android | workflow GitHub Actions préparé, runners indisponibles sur ce compte | Build et installation NON TESTÉS |

## 4. Contrôles exécutés

```text
npm run typecheck   → 0 erreur
npm run lint        → 0 erreur
npm test            → 26 suites, 210 tests passed
npx jest --coverage → lignes 79,14 % · instructions 76,52 % · branches 67,55 % · fonctions 72,28 %
npm run build:web   → export PWA dans dist/ (manifeste, service worker, 404.html, .nojekyll)
npx expo-doctor     → 20/20 checks passed
npx expo export --platform android → bundle Metro construit
```

## 5. Écarts corrigés en phases 7–8

- Replanification automatique des alertes de prière à l'ouverture et au retour au premier plan.
- Parcours natif d'autorisation des alarmes exactes Android 12+ (avec état explicite).
- Nouvelle tentative par notification puis repli si la planification échoue.
- Respect du réglage « Réduire les animations » pour la pile et le lecteur.
- Test automatisé des contrastes WCAG AA.
- Documentation d'installation, publication, limites, permissions, accessibilité et recette.
- Profils EAS préparés (`eas.json`).

## 6. Reste bloqué ou non testé

- Builds EAS et publication : **Bloqué** B-09 (comptes/identifiants).
- Contacts, texte « À propos » éditorial, Adhan, méthode de prière, politique de confidentialité :
  **Bloqué** B-04/B-05/B-06/B-07/B-08.
- Toute la recette sur appareil (audio, notifications, capteurs, RTL natif, téléchargements,
  partage, 30 minutes en arrière-plan, mode avion, permissions) : **NON TESTÉ** B-12/B-14.
- Dépôts GitHub publiés : source `https://github.com/sadekhinformatique/radio-iqra-bf-app`
  (public) et PWA `https://github.com/sadekhinformatique/radio-iqra-bf-pwa` (public, GitHub Pages).
- APK Android : GitHub Actions n'acquiert aucun runner sur ce compte (même en public) ; le SDK local est trop lent à télécharger. Reste à faire via EAS Build (compte Expo) ou Android Studio. Installation Play Protect à documenter sur téléphone.
