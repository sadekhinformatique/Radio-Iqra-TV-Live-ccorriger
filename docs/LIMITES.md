# Limites connues

Dernière mise à jour : 22/12/2026. Aucune limite ci-dessous n'est masquée dans l'interface.

## Non testé sur appareil réel

L'environnement de développement ne dispose ni de téléphone ni de SDK Android/iOS (B-12).
Les points suivants sont couverts par des tests automatisés ou une revue de code, jamais par une
exécution réelle :

- lecture audio HLS et repli MP3, survie 30 minutes en arrière-plan, écran verrouillé, appels ;
- permissions natives (notifications, alarmes exactes, localisation) et boîtes de dialogue système ;
- notifications de prière réellement reçues à l'heure, sur 7 jours ;
- capteur d'orientation, boussole absente ou refusée, calibration ;
- téléchargement/relecture/suppression d'un fichier sur le stockage de l'appareil ;
- rendu visuel réel des 20 écrans en clair/sombre et FR/AR RTL, y compris le rechargement RTL ;
- partage natif, liens `mailto:` / `tel:` ;
- builds EAS et installation APK/AAB/IPA.

Procédures de test : `PLAN.md` § 10.2 et `SUIVI.md`.

## Contenus officiels manquants

Fournis par la radio ou ses ayants droit :

- logos officiels clair/sombre, icône et splash (B-03, B-13) → mot-symbole typographique provisoire ;
- e-mail, téléphone, adresse (B-04) → écran Contact honnête sans coordonnées ;
- texte éditorial « À propos » validé (B-05) → seule la description de l'API est affichée ;
- sons Adhan et droits associés (B-06) → son système par défaut ;
- méthode de calcul et madhab validés (B-07) → valeurs provisoires clairement signalées ;
- politique de confidentialité (B-08) → écran « document non fourni » ;
- comptes Google Play/Apple/EAS et identifiants d'application (B-09) → publication impossible ;
- site officiel : `radioiqraburkina.com` en NXDOMAIN (B-10) → aucun lien.

## Limites de l'API de la station

- Pas de durée, date de publication ni nombre d'écoutes pour les émissions : ces données ne sont
  jamais inventées ; la durée n'apparaît qu'une fois le média chargé dans le lecteur (B-11).
- Métadonnées du direct parfois partielles (`duration=0`) : l'état « à l'antenne » vient de l'API,
  le badge EN DIRECT vient uniquement du lecteur.
- Une pochette générique peut être partagée par toutes les émissions : le repli local est affiché
  si l'image est absente ou invalide.

## Limites fonctionnelles assumées

- Les alertes de prière sont locales et glissantes sur 7 jours : sans ouverture de l'app pendant
  plus de 7 jours, aucune alerte n'est reprogrammée. La limite est affichée dans l'écran Alertes.
- Les alarmes exactes Android 12+ dépendent de l'autorisation système : si elle est refusée, les
  notifications sont approximatives et l'écran le dit explicitement.
- En cas de refus de la localisation, la Qibla s'affiche en degrés seuls et les horaires reposent
  sur la ville choisie manuellement.
- La lecture en arrière-plan dépend des optimisations de batterie du fabricant Android.
- Aucun compte, aucune synchronisation entre appareils : favoris et téléchargements restent locaux.
- Mises à jour OTA désactivées (`updates.enabled: false`) tant que le projet EAS et l'URL de mise à jour ne sont pas configurés (B-09). Le rechargement RTL utilise l'API native `reloadAppAsync` d'Expo modules, indépendante d'expo-updates.

## PWA et APK hors magasin

- La PWA installable (Android/iPhone), hébergée sur Fly.io et GitHub Pages, dépend du navigateur :
  pas d'alertes de prière locales planifiées, pas de téléchargement d'émissions hors ligne,
  boussole variable, lecture en arrière-plan limitée par iOS/Safari.
- Un APK distribué hors Play Store peut déclencher l'avertissement Google Play Protect : il faut
  expliquer à l'utilisateur comment autoriser l'installation. Un identifiant de package définitif
  et une signature de release sont requis avant toute distribution large.
- L'iPhone n'installe pas d'APK : la PWA (ou l'App Store avec un compte Apple) est la seule option.
- Le workflow GitHub Actions est prêt, mais aucun runner ne s'acquiert sur ce compte GitHub
  (`runner_id 0`), même avec un dépôt public ; le SDK Android local n'a pas pu être téléchargé à
  une vitesse raisonnable. La production de l'APK reste donc à faire via EAS Build (compte Expo)
  ou un poste disposant d'Android Studio.
- Un APK debug serait signé avec la clé de debug : bon pour tester, pas pour une distribution durable.

## Environnement de développement

- Le dépôt GitHub `sadekhinformatique/radio-iqra-bf-app` est **public** (Actions GitHub gratuites
  pour la compilation APK) ; aucun secret n'y est stocké.
- Aucune `gh` CLI n'est installée sur le poste : les opérations Git passent par le remote HTTPS
  `origin` et le gestionnaire d'identifiants Windows.
- Détail : `docs/PUBLICATION.md` §Dépôt GitHub.
