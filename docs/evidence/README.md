# Preuves d'audit — API et médias RADIO IQRA BF

Captures réalisées le **22/12/2026** (horodatage serveur UTC dans les en-têtes) depuis le poste d'audit, avec `curl.exe` (curl 8.23.0), PowerShell et `nslookup`. Aucune réponse n'a été éditée ni reformatée : les fichiers `.json`, `.m3u8`, `.txt`, `.bin` et `.ts` sont les octets reçus tels quels.

## 1. Synthèse des appels

| # | Requête | Résultat | Fichier(s) preuve |
|---|---|---|---|
| 1 | `GET https://a10.asurahosting.com/api/nowplaying/524` | `200 OK`, `application/json`, `Cache-Control: public, max-age=15`, `Access-Control-Allow-Origin: *` | `nowplaying-524.json` (5 276 octets), `nowplaying-524.headers.txt` |
| 2 | `GET https://a10.asurahosting.com/api/ondemand/524` | `200 OK`, `application/json`, `Access-Control-Allow-Origin: *`, 10 éléments | `ondemand-524.json` (4 682 octets), `ondemand-524.headers.txt` |

> **Dérive API constatée le 22/12/2026** : `/api/ondemand/524` répond désormais `405 Method Not Allowed`.
> Le chemin public actuel est `/api/station/524/ondemand` (`200`, `application/json`,
> `Access-Control-Allow-Origin: *`, même schéma de 10 éléments). L'application utilise ce chemin ;
> les captures ci-dessus restent valides pour valider le schéma des données.
| 3 | `HEAD https://a10.asurahosting.com/api/station/524/ondemand/download/022f0a07296996e1e68318f7` | `200 OK`, `Content-Type: audio/mpeg`, `Content-Length: 25019151`, `Accept-Ranges: bytes`, `Content-Disposition` | `ondemand-download.headers.txt` |
| 4 | `GET` même URL avec `Range: bytes=0-4095` | `206 Partial Content`, `Content-Range: bytes 0-4095/25019151` (début ID3 `49 44 33`) | `ondemand-download-range.headers.txt`, `ondemand-range.bin` |
| 5 | `HEAD https://a10.asurahosting.com/api/station/radio_iqra_bf/art/022f0a07296996e1e68318f7` | `302` vers `/static/uploads/radio_iqra_bf/album_art.1774272029.png` | `ondemand-art.headers.txt` |
| 6 | `GET` même URL avec suivi de redirection (`-L`) | `302` puis `200 OK`, `image/png`, `Content-Length: 1011512`, en-tête magique PNG `89 50 4E 47 0D 0A 1A 0A` | `ondemand-art-follow.headers.txt`, `ondemand-art.bin` |
| 7 | `GET https://a10.asurahosting.com:8170/radio.mp3` avec `Range: bytes=0-4095` | `206 Partial Content`, `Server: Icecast`, `Content-Type: audio/mpeg`, `icy-br: 192`, `ice-audio-info: channels=2;samplerate=44100;bitrate=192`, `icy-name: RADIO IQRA BF` ; trame MPEG (`FF FB B2 64…`) | `stream-mp3.headers.txt`, `stream-mp3.first-bytes.bin` (4 096 octets) |
| 8 | `GET https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8` | `200 OK`, `application/x-mpegurl`, 3 variantes AAC (`aac_lofi`, `aac_midfi`, `aac_hifi`) | `live.m3u8`, `live.m3u8.headers.txt`, `hls.headers.txt` |
| 9 | `GET https://a10.asurahosting.com/hls/radio_iqra_bf/aac_hifi.m3u8` | `200 OK`, playlist live `#EXT-X-TARGETDURATION:2`, segments `.ts` de ~2 s | `hls-hifi.m3u8`, `hls-hifi.headers.txt` |
| 10 | `GET` du dernier segment `.ts` de `aac_hifi.m3u8` avec `Range: bytes=0-1023` | `206 Partial Content`, `Content-Type: video/mp2t`, `Content-Range: bytes 0-1023/69372`, `Access-Control-Allow-Origin: *` | `hls-segment.headers.txt`, `hls-segment.ts` (1 024 octets) |
| 11 | `nslookup radioiqraburkina.com 1.1.1.1` et `nslookup www.radioiqraburkina.com 1.1.1.1` | **NXDOMAIN** : le domaine présent dans `station.url`, `icy-url` et le lien « Site officiel » ne résout pas | rapport de commande (voir § 4), non fichier |
| 12 | Téléchargement `https://download.geonames.org/export/dump/BF.zip` | `200`, 331 584 octets, base GeoNames du Burkina Faso (CC BY 4.0) | `geonames-BF.zip`, `geonames-bf/BF.txt`, `geonames-bf/readme.txt` |

## 2. Constats structurants

- **Station confirmée** : `station.id = 524`, `station.name = "RADIO IQRA BF"`, `station.shortcode = "radio_iqra_bf"`.
- **API de base** : `https://a10.asurahosting.com` ; préfixe API observé : `/api` (`/api/nowplaying/524`, `/api/ondemand/524`, `/api/station/...`). Aucune authentification, aucun secret.
- **Flux** : la réponse expose à la fois `listen_url` (Icecast MP3 192 kbps, port 8170) et `hls_url` (HLS AAC 3 débits, avec `hls_is_default: true`). Le MP3 répond en `206` sur requête `Range` et le HLS répond en `200`/`206`.
- **HLS volatil** : les noms de segments changent toutes les ~2 s. Un test sur un nom de segment lu quelques secondes plus tôt a renvoyé `404` ; le test immédiat sur le dernier segment de la playlist a renvoyé `206`. `hls-segment.headers.txt` et `hls-segment.ts` ont été **remplacés par le test réussi** ; l'échec initial est conservé dans l'historique de conversation et expliqué ici.
- **On-demand** : tableau JSON direct de 10 éléments, chacun avec exactement `track_id`, `download_url`, `media`. `download_url` est **relatif** (`/api/station/524/ondemand/download/<track_id>`). La réponse ne contient **ni durée, ni date de publication, ni nombre d'écoutes**. Les titres ont parfois un espace initial (ex. `" de deshonore pas…"`), `artist` est vide dans les 10 éléments, et un `genre` vaut `"relugion"` (faute présente dans la donnée source).
- **Pochettes** : l'URL `media.art` répond par une redirection `302` vers une image PNG générique `album_art.1774272029.png` (1 011 512 octets). Ne pas supposer une pochette unique par émission.
- **Métadonnées live** : `live.is_live = true`, `live.streamer_name = "RADIO IQRA BF"`, `now_playing.duration = 0`, `now_playing.remaining = 0`, `now_playing.song.artist = ""`. Le libellé affichable doit être dérivé de `title` (nettoyé) avec repli sur `text`.
- **Domaine mort** : `https://radioiqraburkina.com/` (valeurs `station.url`, `public_player_url` non testée, `icy-url`) ne résout pas au 22/12/2026. Il ne doit être utilisé ni comme base API ni comme lien actif dans l'application.

## 3. Commandes de reproduction (PowerShell, `curl.exe`)

```powershell
$ev = "radio-iqra-bf-app\docs\evidence"

curl.exe -sS --max-time 90 -D "$ev\nowplaying-524.headers.txt" -o "$ev\nowplaying-524.json" `
  "https://a10.asurahosting.com/api/nowplaying/524"

curl.exe -sS --max-time 90 -D "$ev\ondemand-524.headers.txt" -o "$ev\ondemand-524.json" `
  "https://a10.asurahosting.com/api/ondemand/524"

curl.exe -sS --max-time 90 -I -D "$ev\ondemand-download.headers.txt" -o NUL `
  "https://a10.asurahosting.com/api/station/524/ondemand/download/022f0a07296996e1e68318f7"

curl.exe -sS --max-time 90 -D "$ev\ondemand-art-follow.headers.txt" -o "$ev\ondemand-art.bin" -L `
  "https://a10.asurahosting.com/api/station/radio_iqra_bf/art/022f0a07296996e1e68318f7"

curl.exe -sS --max-time 90 --range 0-4095 -D "$ev\stream-mp3.headers.txt" -o "$ev\stream-mp3.first-bytes.bin" `
  "https://a10.asurahosting.com:8170/radio.mp3"

curl.exe -sS --max-time 90 -D "$ev\live.m3u8.headers.txt" -o "$ev\live.m3u8" `
  "https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8"
```

> Les premiers appels vers `a10.asurahosting.com:8170` ont expiré au bout de ~21 s sans `--max-time` généreux ; prévoir un timeout client (15–20 s) et un repli HLS ↔ MP3.

## 4. Vérification DNS du domaine officiel

```powershell
nslookup radioiqraburkina.com 1.1.1.1
nslookup www.radioiqraburkina.com 1.1.1.1
# Réponses : Non-existent domain (NXDOMAIN) pour les deux noms.
```

## 5. Base de villes pour les horaires de prière

`geonames-BF.zip` provient de `https://download.geonames.org/export/dump/BF.zip` ( GeoNames, licence CC BY 4.0, voir `geonames-bf/readme.txt`). Il servira à générer une liste embarquée de villes du Burkina Faso (nom, latitude, longitude, fuseau `Africa/Ouagadougou`) en phase 5, avec attribution visible dans l'écran Ville / À propos. Les colonnes extraites sont : `geonameid`, `name`, `asciiname`, `latitude`, `longitude`, `feature code`, `admin1`, `population`, `timezone`.

## 6. Validation des contrats

Les schémas Types/Zod dérivés de ces réponses sont dans `docs/contracts/api-contract.ts` et se valident contre les deux fichiers JSON réels avec `docs/contracts/validate-evidence.ts`. Procédure et sortie : voir `SUIVI.md` (phase 1).
