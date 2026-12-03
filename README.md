# Base radio — application d'écoute en direct (white-label)

Application web unique, **neutre**, à dupliquer pour chaque client radio.
On ne modifie jamais le code : on change **un seul fichier de configuration**, le logo,
puis on déploie.

- Lecteur de flux en direct (Icecast / Shoutcast / HLS) avec visualiseur
- Grille des programmes, présentation de la station, réseaux sociaux, contact
- Couleurs, textes, logo et modules pilotés par `config/station.config.ts`
- Responsive, mode « réduire les animations », métadonnées pour l'écran verrouillé mobile
- Bloc « Le saviez-vous » optionnel (Gemini si `API_KEY` est fournie, sinon faits locaux)

## Démarrage

```bash
npm install       # ou : bun install
npm run dev
```

Puis ouvrir l'URL affichée (par défaut http://localhost:5173).

## Personnaliser pour un client

Tout est documenté pas à pas dans **[docs/GUIDE-CLIENT.md](docs/GUIDE-CLIENT.md)**.

En résumé :

1. `git clone` du dépôt, puis `rm -rf .git && git init` pour repartir d'un historique neuf.
2. Éditer `config/station.config.ts` (nom, slogan, flux, couleurs, réseaux, programmes…).
3. Poser le logo dans `public/logo.png` et renseigner `logo: '/logo.png'`.
4. `npm run dev` pour vérifier, `npm run build` pour produire `dist/`.
5. Déployer `dist/` (Vercel, Netlify, Cloudflare Pages…).

## Structure

```
config/station.config.ts   ← le seul fichier à modifier par client
components/                ← Header implicite, Player, Visualizer, Schedule, About, Facts, Footer, Logo
services/geminiService.ts  ← faits IA optionnels
styles.css                 ← design system (couleurs via variables CSS)
types.ts                   ← types partagés
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm run build` | build de production dans `dist/` |
| `npm run preview` | prévisualisation du build |
| `npm run typecheck` | vérification TypeScript |
