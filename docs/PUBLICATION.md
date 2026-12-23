# Préparation de la publication

Dernière mise à jour : 22/12/2026.

> **Statut : préparation seulement.** Aucun build EAS ni aucune soumission store n'a été exécuté :
> les comptes, identifiants d'application et contenus officiels sont manquants (B-09, B-03, B-04,
> B-05, B-08, B-13). Rien n'est publié à ce jour.

## 1. Identifiants à fournir

| Élément | Valeur actuelle | À fournir |
|---|---|---|
| `android.package` | provisoire : `com.anonymous.radioiqrabf` | identifiant définitif (ex. `bf.radioiqra.app`, décision client) |
| `ios.bundleIdentifier` | absent | même identifiant inversé |
| Compte Expo / projet EAS | aucun `projectId` configuré | compte Expo + `npx eas init` |
| Google Play Console | — | compte développeur + fiche + clé de signature |
| Apple Developer | — | compte + certificats/provisioning |
| Politique de confidentialité | aucune URL (B-08) | document juridique + URL publique |

`app.json` et `eas.json` sont prêts techniquement ; les identifiants ne peuvent pas être inventés.

## 2. Builds

```bash
npx eas login
npx eas init
npx eas build --profile development --platform android   # client de développement
npx eas build --profile preview --platform android       # APK interne
npx eas build --profile production --platform android    # AAB/APK de publication
npx eas build --profile production --platform ios        # IPA (macOS/Apple)
```

Profils définis dans `eas.json` (`development`, `preview`, `production`). Les builds cloud,
l'installation et les tests sur appareil restent **NON TESTÉS** tant que les comptes ne sont pas
fournis.

## 3. Fiche Play Store / App Store (brouillon)

Les textes ci-dessous sont un brouillon de travail, à faire relire et valider par la radio
(notamment la version arabe).

### Nom
`RADIO IQRA BF`

### Description courte FR (≤ 80 caractères)
`La Voix du saint Coran : direct, émissions, prières et Qibla.`

### Description complète FR

```text
RADIO IQRA BF, La Voix du saint Coran, vous accompagne où que vous soyez.

• Écoutez la radio islamique du Burkina Faso en direct.
• Retrouvez les émissions à la demande et téléchargez-les pour les écouter hors ligne.
• Consultez les horaires de prière calculés pour votre ville, avec des alertes locales.
• Orientez-vous vers la Qibla grâce à la boussole et à votre position.
• Profitez d'une interface en français ou en arabe, en mode clair ou sombre.

Aucun compte n'est requis. Vos favoris, téléchargements et préférences restent sur votre appareil.
```

### Nom AR
`راديو اقرأ بوركينا فاسو`

### Description courte AR (≤ 80 caractères)
`صوت القرآن الكريم: البث المباشر، البرامج، مواقيت الصلاة والقبلة.`

### Description complète AR

```text
راديو اقرأ بوركينا فاسو، صوت القرآن الكريم، يرافقكم أينما كنتم.

• استمعوا إلى الإذاعة الإسلامية من بوركينا فاسو مباشرةً.
• تابعوا البرامج عند الطلب وحمّلوها للاستماع إليها دون اتصال.
• اطّلعوا على مواقيت الصلاة في مدينتكم مع تنبيهات محلية.
• حدّدوا اتجاه القبلة باستخدام البوصلة وموقعكم.
• واجهة بالعربية أو الفرنسية، مع الوضع الفاتح أو الداكن.

لا يلزم إنشاء حساب. تبقى المفضلة والتحميلات والتفضيلات على جهازكم.
```

### Catégorie et métadonnées
- Catégorie principale : **Musique et audio** ; secondaire possible : **Éducation**.
- Public : tout public ; aucun contenu sensible, aucun achat intégré, aucune publicité.
- Mots-clés : radio islamique, Coran, Burkina Faso, prière, Qibla, émissions.

## 4. Captures et visuels

À produire sur appareil réel (aucune capture n'existe dans ce dépôt) :

- icône 512 × 512 px (logo officiel à fournir, B-03/B-13) ;
- bannière Play 1024 × 500 px ;
- au moins 6 captures téléphone : Direct, catalogue, détail d'émission, horaires de prière,
  Qibla, menu Plus ;
- les mêmes captures en arabe RTL pour illustrer le bilinguisme ;
- captures tablette facultatives (l'app est portrait, `supportsTablet: false` sur iOS).

## 5. Sécurité des données (Data safety)

Déclaration prévue, conforme à ce que fait réellement l'application :

- aucune donnée collectée ni partagée avec un tiers ;
- aucun compte, aucun identifiant publicitaire, aucun traceur ;
- stockage local : réglages, favoris, recherches récentes, catalogue en cache, index des téléchargements ;
- permissions : notifications (alertes de prière), alarmes exactes (Android 12+), localisation
  (Qibla, horaires, boussole), lecture audio en arrière-plan ;
- suppression : les téléchargements et favoris se gèrent depuis l'écran Paramètres ; désinstaller
  l'application efface tout le stockage local.

La politique de confidentialité juridique reste à fournir (B-08) : sans URL publique, la
publication est impossible.

## 6. Liste de contrôle avant soumission

- [ ] Identifiants `android.package` et `ios.bundleIdentifier` validés.
- [ ] Logo, icône, splash officiels fournis.
- [ ] Texte « À propos » éditorial validé.
- [ ] Méthode/madhab de prière validés par la radio.
- [ ] Politique de confidentialité publiée.
- [ ] Build production signé et testé sur appareil.
- [ ] Recette des 20 écrans × 2 langues × 2 thèmes exécutée.
- [ ] Captures et fiches FR/AR relues.
- [ ] Comptes Play/Apple configurés.

## 7. Dépôt GitHub

Le code est publié dans un dépôt **public** (nécessaire pour les runners GitHub Actions gratuits) :

`https://github.com/sadekhinformatique/radio-iqra-bf-app`

Le remote `origin` est configuré et la branche `master` suit `origin/master`.

```bash
git push            # publier les prochains commits
git remote -v       # vérifier le remote
```

La visibilité se change dans les réglages du dépôt GitHub. Ne jamais committer de clé, de keystore
ou de fichier de credentials (déjà ignorés par `.gitignore`).

## 8. PWA (Android et iPhone)

- Code source : dépôt public `radio-iqra-bf-app`.
- Deux hébergements du même build web :
  - **Fly.io** : https://radio-iqra-bf-pwa.fly.dev/ (`fly.toml`, `Dockerfile` nginx) ;
  - **GitHub Pages** : https://sadekhinformatique.github.io/radio-iqra-bf-pwa/
    (dépôt public `radio-iqra-bf-pwa`).
- Mise à jour Fly.io : `npm run build:web:root` puis `fly deploy`.
- Mise à jour GitHub Pages : `npm run build:web`, puis pousser `dist/` sur la branche `main` du
  dépôt `radio-iqra-bf-pwa`.
- Installation : Chrome/Android → « Installer l'application » ; Safari/iOS → « Sur l'écran
  d'accueil ». Aucun magasin, aucun Play Protect.
- Limites : pas d'alertes de prière planifiées, pas de téléchargements hors ligne, arrière-plan
  limité par le navigateur.

## 9. APK Android hors magasin

- Workflow GitHub Actions `.github/workflows/android-apk.yml` → artefact
  `radio-iqra-bf-debug-apk` (APK debug installable, à récupérer dans l'onglet Actions).
- **Statut actuel : aucun APK produit.** Les runners GitHub Actions ne s'acquièrent pas sur ce
  compte (`runner_id 0`, échec immédiat même en dépôt public) et le téléchargement du SDK Android
  local est trop lent depuis ce poste.
- Voie restante recommandée : EAS Build avec un compte Expo gratuit
  (`npx eas login`, puis `npx eas build --profile preview --platform android`), ou un poste avec
  Android Studio (`npx expo run:android`).
- Installation manuelle une fois l'APK obtenu : autoriser « Installer des applications inconnues »
  pour le navigateur ou le gestionnaire de fichiers, puis si Play Protect avertit, choisir
  « Installer quand même ».
- Un APK debug n'est pas un livrable grand public : identifiant définitif, signature de release et
  tests sur appareil restent nécessaires (B-09/B-12).
- iPhone : impossible par APK ; utiliser la PWA ou passer par l'App Store.
