# Permissions système

Dernière mise à jour : 22/12/2026. Chaque permission est demandée au moment de son usage, jamais au démarrage sans contexte.

| Permission | Plateforme | Pourquoi | Demandée quand | Si refusée |
|---|---|---|---|---|
| `POST_NOTIFICATIONS` | Android 13+ / iOS | alertes de prière locales et notification média | à la première lecture audio, ou à l'activation des alertes | aucune alerte ; message explicite et bouton vers les réglages ; l'app continue |
| `SCHEDULE_EXACT_ALARM` | Android 12+ | notification de prière à l'heure exacte | depuis l'écran Alertes de prière uniquement | alertes approximatives clairement annoncées ; l'écran propose l'autorisation système |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK` | Android | lecture du direct en arrière-plan | automatique pendant la lecture audio | lecture limitée au premier plan |
| `UIBackgroundModes: audio` | iOS | lecture en arrière-plan et écran verrouillé | pendant la lecture audio | lecture limitée au premier plan |
| Localisation (avant-plan) | Android / iOS | Qibla (cap vrai), horaires autour de « Ma position », boussole | au moment d'utiliser « Ma position » ou le cap de la Qibla | saisie manuelle d'une ville ; Qibla affichée en degrés seuls |
| Microphone | — | **non demandé** : l'app n'enregistre rien (`microphonePermission: false`, `recordAudioAndroid: false`) | jamais | sans objet |
| Caméra, contacts, stockage externe | — | non utilisés : les téléchargements vont dans le stockage propre à l'app | jamais | sans objet |

## Preuves de configuration

- `app.json` : plugins `expo-audio` (lecture arrière-plan, sans micro), `expo-location`
  (message FR explicite), `expo-notifications` (`enableRemoteNotifications: false`),
  permissions Android déclarées.
- `src/audio/AudioProvider.tsx` : mode audio arrière-plan et `interruptionMode: 'doNotMix'`.
- `src/prayer/alertScheduler.ts` : canal Android, alarmes exactes, repli si l'API échoue.
- `src/prayer/PrayerProvider.tsx` : replanification à l'ouverture et au retour au premier plan.
- `app/priere/ville.tsx`, `app/(tabs)/qibla.tsx`, `app/qibla/calibration.tsx` : localisation demandée à l'usage, replis manuels.

## Vie privée

Aucun serveur propriétaire, aucun compte, aucun traceur, aucune pub. Les seules requêtes réseau vont au serveur de la station (`https://a10.asurahosting.com`) pour les métadonnées, le catalogue et les médias choisis. Aucune donnée personnelle n'est transmise.
