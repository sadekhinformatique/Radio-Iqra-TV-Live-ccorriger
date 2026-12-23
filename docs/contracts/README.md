# Contrats API — déplacés dans `src/api/contracts.ts` (phase 2)

Les schémas Zod et types inférés de la phase 1 (audit) ont été déplacés dans
`src/api/contracts.ts`, source de vérité utilisée par l'application.

La validation contre les réponses réelles conservées dans `docs/evidence/`
(`nowplaying-524.json`, `ondemand-524.json`) est désormais automatisée par Jest :

```powershell
cmd /c "npx.cmd jest __tests__/api-contracts.test.ts --ci"
```

Le test vérifie aussi la normalisation des titres, la résolution des URLs
relatives et le rejet d'un payload incomplet. Toute modification d'un schéma
doit être revalidée sur une réponse réelle de la station 524.
