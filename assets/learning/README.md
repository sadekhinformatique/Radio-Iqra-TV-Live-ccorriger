# Données d'apprentissage du Coran

Générées par `scripts/build-learning-data.py` à partir des fichiers fournis par la radio
(dossier local `LE CORAN`).

## Contenu

- `quran.json` : 114 sourates, 6 236 versets, texte arabe + traduction française.
  - Arabe : `Coran_arabe_htm` (holyquran.net, 2005), un verset par `<li>`.
  - Français : `coran-en-francais-Français.pdf`, numéros de verset en fin de texte.
  - Métadonnées : noms arabe/français, sous-titre, nombre de versets, Bismillah.
- `audio-manifest.json` : convention des clés audio (aucun audio embarqué).
- `audio-index.json` : index des médias importés dans AzuraCast (station 524, dossier
  `LE CORAN-optimise`), au format `clé → [unique_id, file_id]`. Généré depuis l'API, sans secret.
  L'application lit l'audio via le proxy du site : `https://radio-iqra-bf-site.fly.dev/audio/{ar|fr|full}/{clé}/`
  (la clé API AzuraCast reste côté serveur, seuls les médias indexés sont servis).

## Convention audio

| Clé | Fichier source |
|---|---|
| `{sourate:3}{verset:3}` arabe | `verset-par-verset-Alafasy/SSSVVV.mp3` |
| `{sourate:3}{verset:3}` français | `coran-francais-verset-par-verset/SSSVVV.mp3` |
| `{sourate:3}` sourate complète | `Le-Coran-complet/SSS.ogg` |
| `{sourate:3}000` Bismillah | `verset-par-verset-Alafasy/SSS000.mp3` |

## Régénération

```bash
python scripts/build-learning-data.py --source "C:\\Users\\HP\\Downloads\\LE CORAN"
```

Le script s'arrête si les textes, les audios et les numérotations ne s'alignent pas.
Aucune donnée n'est inventée en cas d'écart.
