# Audit accessibilité

Dernière mise à jour : 22/12/2026. Portée : audit statique + tests automatisés.
La vérification avec TalkBack/VoiceOver et le rendu réel sur appareil restent **NON TESTÉS** (B-12).

## Contrastes (WCAG 2.1 AA)

Les ratios sont calculés automatiquement dans `__tests__/contrast.test.ts` sur les tokens du thème.

| Paire (mode) | Ratio | Seuil |
|---|---|---|
| Texte principal / surface (clair) | 15,86:1 | ≥ 4,5 |
| Texte secondaire / surface (clair) | 8,51:1 | ≥ 4,5 |
| Blanc / vert profond | 12,19:1 | ≥ 4,5 |
| Blanc / brun secondaire | 6,47:1 | ≥ 4,5 |
| Vert / surface (clair) | 11,07:1 | ≥ 4,5 |
| Brun / surface (clair) | 5,87:1 | ≥ 4,5 |
| Rouge erreur / surface (clair) | 5,87:1 | ≥ 4,5 |
| Blanc / rouge EN DIRECT | 6,46:1 | ≥ 4,5 |
| Encre or / or | 7,26:1 | ≥ 4,5 |
| Texte principal / surface (sombre) | 15,86:1 | ≥ 4,5 |
| Texte secondaire / surface (sombre) | 10,30:1 | ≥ 4,5 |
| Or / surface (sombre) | 7,40:1 | ≥ 4,5 |
| Contour / surface (clair) | 4,06:1 | ≥ 3 (composants) |
| Contour / surface (sombre) | 5,53:1 | ≥ 3 (composants) |

Toutes les paires testées passent. Le minimum des paires de texte est 5,87:1.

## Cibles tactiles

- `Button` : hauteur minimale 48 px (56 px en taille `lg`).
- `IconButton` : 48 × 48 px avec libellé obligatoire.
- `ListItem` / lignes de menu : hauteur minimale 56 px.
- `SegmentedControl` : 48 px par option.
- Barre d'onglets : 64 px ; mini-lecteur : 64 px.
- Toutes les Pressable des écrans Prière, Qibla, Alertes, Langue et Plus : `minHeight: layout.touchMin` (48 px) ou composant du design system.

## Rôles, libellés et états

- Chaque action possède un `accessibilityRole` explicite (`button`, `tab`, `radio`, `checkbox`, `header`, `alert`, `image`).
- Les libellés sont localisés FR/AR et décrivent l'action (« Lire {titre} », « Choisir {langue} », « Appeler le {téléphone} »), pas seulement l'icône.
- Les états sont annoncés : `selected`, `checked`, `disabled`, `busy`, `expanded` selon le composant.
- Les icônes sont décoratives (`accessibilityElementsHidden`, `importantForAccessibility="no"`) : jamais la seule information.
- Les états d'erreur utilisent `accessibilityRole="alert"` et les mises à jour de chargement `accessibilityLiveRegion`.
- EN DIRECT n'est jamais signalé par la couleur seule : texte + pastille.

## Direction RTL et typographie

- Les styles applicatifs n'utilisent que des propriétés logiques (aucun `marginLeft/right` ou `paddingLeft/right` trouvé dans `app/` et `src/`).
- `AppText` applique `writingDirection` selon la langue et la police adaptée (Amiri en arabe, interlignage généreux).
- Les icônes directionnelles (`arrow_back`, chevrons) sont miroir en RTL ; les icônes symboliques ne le sont pas.
- Chiffres et horaires utilisent `tabular-nums`.
- Des tests rendent les six écrans Plus en arabe et vérifient `writingDirection: rtl`.

## Mouvement et taille du texte

- `useReduceMotion` lit le réglage système et supprime les transitions de pile et la modale du lecteur quand « Réduire les animations » est actif.
- Le texte respecte l'agrandissement système par défaut (`allowFontScaling` non désactivé), sauf les icônes (taille fixe). Les libellés longs utilisent `numberOfLines` avec `flexShrink` : à vérifier visuellement aux tailles extrêmes.

## Ce qui reste à tester sur appareil

- Parcours complet avec TalkBack (Android) et VoiceOver (iOS), ordre de focus et annonces.
- Rendu aux tailles de police système maximales (troncatures éventuelles).
- Bascule RTL native après changement de langue.
- Contrastes réels à l'écran (luminosité, mode sombre système).
