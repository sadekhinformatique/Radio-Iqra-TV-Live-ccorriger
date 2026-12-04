# Guide — livrer l'application à un nouveau client

Cette application est une **base blanche** : le code reste identique pour tous les clients.
Chaque radio reçoit sa propre copie du dépôt, avec son fichier de configuration, son logo
et ses couleurs. Aucun code n'est à écrire.

Durée moyenne d'une personnalisation : **20 à 30 minutes**.

---

## 1. Informations à demander au client

| Élément | Détail |
| --- | --- |
| Nom de la radio | Tel qu'il doit s'afficher (ex. « Radio Soleil FM ») |
| Initiales | 2 lettres, utilisées si le logo manque (ex. « RS ») |
| Slogan | Courte phrase, 3 à 8 mots |
| Description | 1 à 2 phrases de présentation |
| Fréquence / statut | « 98.5 FM », « LIVE », « Webradio »… |
| Ville / zone | ex. « Ouagadougou » |
| **URL du flux** | Lien direct audio (voir § 7) |
| Logo | PNG ou SVG carré, 512 × 512 px minimum, fond transparent si possible |
| Couleurs | 1 couleur principale + 1 secondaire (ou on les reprend du logo) |
| Réseaux sociaux | URL complète de chaque page |
| Contact | e-mail, téléphone, WhatsApp, adresse |
| Programmes | Jour, heure, titre, animateur (5 à 10 lignes suffisent) |
| 3 faits | Courts textes affichés dans « Le saviez-vous » |

> Si un élément manque, laissez la valeur d'exemple : rien ne casse.

---

## 2. Créer la copie du client

```bash
git clone <url-du-depot> radio-nom-du-client
cd radio-nom-du-client
rm -rf .git          # historique neuf : le client n'a pas besoin de celui du modèle
git init
npm install          # ou : bun install
```

Convention de nommage conseillée : `radio-<ville>-<nom>` (ex. `radio-ouaga-soleil`).

---

## 3. Personnaliser `config/station.config.ts`

C'est le **seul fichier de code** à ouvrir. Chaque bloc est commenté.

```ts
name: 'RADIO SOLEIL FM',
shortName: 'RS',
slogan: 'La chaleur de l’information',
frequency: '98.5 FM',
location: 'Ouagadougou',
streamUrl: 'https://serveur.exemple.com:8000/stream',
theme: { primary: '#e11d48', accent: '#f59e0b' },
logo: '/logo.png',
```

Points d'attention :

- `streamUrl` : lien **direct** vers le flux, pas la page du lecteur web (voir § 7).
- `theme.primary` : couleur dominante (bouton, halos). `theme.accent` : détails et textes
  secondaires. Les deux doivent rester lisibles sur fond sombre : évitez le noir et le gris.
- `features` : passez `false` pour masquer un module absent chez le client
  (`schedule`, `facts`, `about`, `socials`, `visualizer`).
- `socials` : supprimez simplement les lignes inutiles. Les icônes sont des classes
  Font Awesome (`fab fa-facebook-f`, `fab fa-instagram`, `fab fa-tiktok`, `fab fa-x-twitter`,
  `fab fa-youtube`, `fab fa-whatsapp`…).
- `seo.title` / `seo.description` : texte de l'onglet et résultat Google.
- `facts` : gardez-en trois, ils s'affichent même sans connexion à l'IA.

---

## 4. Ajouter le logo

```bash
mkdir -p public
cp ~/chemin/logo-client.png public/logo.png
```

Puis dans la configuration : `logo: '/logo.png'`.

Si `logo` reste vide, l'application affiche un monogramme aux couleurs de la marque :
correct et propre en attendant le fichier du client.

---

## 5. Vérifier en local

```bash
npm run dev
```

Recette rapide (5 minutes) :

- [ ] Le nom, le slogan et la description sont ceux du client
- [ ] Le logo s'affiche net (pas déformé, pas pixelisé)
- [ ] Le bouton lecture démarre le direct, le son sort
- [ ] Le curseur de volume fonctionne et le niveau est mémorisé au rechargement
- [ ] Les couleurs correspondent à la charte
- [ ] Les liens réseaux sociaux et de contact ouvrent les bonnes pages
- [ ] Les programmes affichent les bonnes heures
- [ ] Rien ne déborde sur un téléphone (tester en réduisant la fenêtre)

Puis :

```bash
npm run typecheck && npm run build
```

---

## 6. Déployer

Le build produit un site statique dans `dist/`.

**Vercel** — importer le dépôt, framework « Vite », build `npm run build`, dossier `dist`.

**Netlify** — `netlify.toml` est déjà configuré : build `npm run build`, publication `dist`.

**Cloudflare Pages** — build `npm run build`, dossier `dist`.

Deux réglages indispensables ensuite :

1. **HTTPS** : obligatoire. Un flux audio en `http://` sera bloqué par le navigateur
   depuis un site en `https://`.
2. **Domaine du client** (ex. `radio.soleilfm.bf`) : à ajouter dans le tableau de bord
   de l'hébergeur, puis chez le registrar du client.

---

## 7. Trouver et vérifier l'URL du flux

Le flux est fourni par l'hébergeur de la radio (AsuraHosting, Radio.co, Zeno,
Shoutcast, Icecast…).

- Format typique : `https://serveur:port/stream` ou `.../radio.mp3`
- Testez dans le navigateur : le fichier doit se lire ou proposer un téléchargement audio.
- Refusez les URL de type `.../player`, `.../embed` ou une page `.html` : ce n'est pas le flux.
- Formats acceptés : `audio/mpeg` (MP3), `audio/aac`, `audio/aacp`, HLS (`.m3u8`).
  Renseignez le type correspondant dans `streamType`.

Si le flux ne fonctionne pas, le problème vient presque toujours du flux, pas de l'application.

---

## 8. Le bloc « Le saviez-vous » (optionnel)

Sans configuration, les trois faits écrits dans la configuration sont affichés : c'est
le fonctionnement normal et recommandé.

Pour des textes générés par IA, créer un fichier `.env` à la racine :

```
API_KEY=la_cle_gemini_du_client
```

Sur Vercel / Netlify, ajouter la même variable dans les réglages d'environnement du projet
(ne jamais la mettre dans le dépôt). Ce module consomme des crédits : désactivez-le avec
`features.facts = false` si le client n'en veut pas.

---

## 9. Faire évoluer la base pour tous les clients

Deux niveaux de modification :

| Besoin | Où intervenir |
| --- | --- |
| Contenu, couleurs, logo d'**un** client | `config/station.config.ts` de sa copie |
| Amélioration du design, correction, nouveau module | le dépôt **modèle**, puis report |

Pour reporter une correction du modèle vers les copies clients :

```bash
git remote add template <url-du-depot-modele>
git fetch template
git cherry-pick <commit>       # ou : git merge template/main
```

Ne modifiez pas `styles.css` ou `components/` dans la copie d'un client sans reporter
le changement sur le modèle : la correction serait perdue à la prochaine mise à jour.

---

## 10. Erreurs fréquentes

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Le bouton tourne sans son | Flux mort ou URL erronée | Tester l'URL du flux dans un onglet |
| Silence sur un seul navigateur | Flux en `http://` depuis un site `https://` | Passer le flux en HTTPS |
| « Le flux est momentanément indisponible » | Flux coupé côté hébergeur ou CORS bloqué | Vérifier le flux ; l'app bascule seule en mode sans visualiseur |
| Le direct ne démarre qu'après un clic | Politique d'autoplay des navigateurs | Comportement normal, ne pas forcer l'autoplay |
| Logo flou | Image trop petite | Fournir 512 × 512 px minimum |
| Couleurs illisibles | Contraste insuffisant sur fond sombre | Choisir une couleur claire et saturée |
| Le visualiseur reste plat | Flux sans en-têtes CORS | Sans gravité : la lecture fonctionne, le visualiseur est masqué |
