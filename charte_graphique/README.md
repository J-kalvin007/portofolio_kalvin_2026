# Kalvin Takoudjou — Charte graphique v1.0

Identité visuelle du portfolio professionnel de Kalvin Takoudjou, ingénieur logiciel full-stack et mobile.
Lire d'abord le livret : `Charte graphique Kalvin Takoudjou.pdf` (ou le `.html`, mêmes 13 pages A4).
`index.html` est une copie identique du livret, servie comme page d'entrée.

## Le concept
Un **monogramme TK** à forts contrastes, dont le bras du K naît du fût du T : une seule main, du besoin métier
au logiciel en production. Autour de lui, le vocabulaire du **reçu** que produisent les logiciels de Kalvin —
perforation, tampon, dents de scie, conduite de points, grain — car un projet livré est une preuve.
Filet vertical et logotype propriétaire, en écho à la charte Myriade.

## Contenu
| Dossier | Contenu |
|---|---|
| `Logos/svg/` | Maîtres vectoriels : `horizontal`, `vertical`, `empile`, `signature` (avec descripteur), `monogramme`, `logotype`, `app`, `pastille` ; variantes `encre` (référence), `negatif` (fond foncé), `bleu`, `noir` ; `app` et `pastille` en `encre`, `bleu`, `papier` |
| `Logos/png/` | Exports transparents (2400 px de large pour l'horizontal et la signature, 1600 px de haut pour le vertical et l'empilé, 1024 px pour le monogramme, l'app et la pastille) |
| `Logos/favicons/` | `favicon.svg`, `favicon.ico`, 16/32/48, `apple-touch-icon` (svg + png), `icon-192`, `icon-512`, `icon-maskable` (svg + png 512) |
| `Motifs/` | Motif « Filigrane » (bleu, blanc, encre ; SVG + PNG 3508×2480 + tuile), fond monumental, sceau, tampons (`disponible`, `livre`, `en-production`), signes (`perforation`, `dents`, `grain`, `conduite_points`) |
| `Pictogrammes/` | 16 SVG sur grille 24 px, trait 1,6 px + `kalvin-sprite.svg` (identifiants `kt-*`) |
| `Polices/` | Poppins 300–800 + italique, Bodoni Moda (variable, droit et italique) — woff2, sous-ensemble latin |
| `tokens/kalvin-tokens.css` | Variables CSS `--kt-*`, thèmes clair et sombre |

## Palette
Encre `#11161D` · Papier `#FBFBF8` · Toile `#EEF0EF` · Bleu tampon `#1F3BCC` · Souche `#F0D861`
Neutres : Ardoise `#3A424D` · Graphite `#5A636E` · Filet `#C9CED4`.
Thème sombre : Nuit `#0E1115` · Surface `#161A1F` · Bleu de nuit `#8398FF` (texte `#9AABFF`).
Aucun dégradé : la marque s'exprime en aplats. Proportions : papier et toile 65 % · encre 25 % · neutres 6 % · bleu 3 % · souche 1 %.
Le bleu tampon ne se pose jamais sur l'encre (2,2:1) ; la souche ne porte que de l'encre, jamais du blanc (1,4:1).

## Intégration web
```html
<link rel="stylesheet" href="/charte/tokens/kalvin-tokens.css">
<link rel="icon" href="/charte/Logos/favicons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/charte/Logos/favicons/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/charte/Logos/favicons/apple-touch-icon.png">
<svg width="24" height="24"><use href="/charte/Pictogrammes/kalvin-sprite.svg#kt-code"/></svg>
```
Thème sombre : `<html data-theme="dark">` ou `class="dark"` (convention du portfolio), ou automatique via
`prefers-color-scheme` (sauf `data-theme="light"`). Copier `Polices/` et `Motifs/` à côté de `tokens/` :
les chemins relatifs `../Polices/` et `../Motifs/` sont à ajuster, et les polices s'hébergent soi-même.
Le portfolio Next.js garde son propre `app/design-system.css` (mêmes valeurs, préfixe `--ds-*`).

## Règles express
Logo ≥ 140 px / 35 mm (horizontal), 88 px / 22 mm (vertical), 24 px / 8 mm (monogramme) · zone de protection =
hauteur du drapeau du T · jamais déformé, pivoté, recoloré, ombré · version encre uniquement sur fond clair,
version négative sur l'encre et le bleu · le nom n'est jamais recomposé dans une police : il n'existe que dans les
fichiers officiels · Bodoni Moda ≥ 24 px, jamais en texte courant · bleu tampon : une seule action principale par
écran · un tampon par écran, un sceau par document · le motif Filigrane à 5–12 % d'opacité, jamais sous le logo.

## Statut
Création : 21/12/2026. Les SVG sont les sources de référence : monogramme et logotype vectorisés (potrace)
depuis les logos officiels de `public/logo/` ; textes du sceau, des tampons et de la signature convertis en
tracés (Poppins). Les PNG et le PDF ont été générés avec Edge en mode headless. Les valeurs CMJN sont
indicatives, à valider sur épreuve avec l'imprimeur.
Cette charte n'est pas encore branchée dans l'application Next.js (favicons et manifeste inchangés).
