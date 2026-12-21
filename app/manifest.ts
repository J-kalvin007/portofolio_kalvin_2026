import type { MetadataRoute } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/site';

/**
 * @file manifest.ts
 * @description Web App Manifest — servi sur `/manifest.webmanifest`.
 *
 * @architecture
 * Généré par Next.js App Router (convention de fichier).
 * Couvre Android Chrome (PWA « Add to Home Screen »), Safari iOS (balise
 * `<link rel="apple-touch-icon">` complète ce manifest), et les navigateurs
 * de bureau qui proposent l'installation de la Progressive Web App.
 *
 * Toutes les icônes viennent de la **charte graphique** (`charte_graphique/
 * Logos/favicons/`) : pastille encre pour l'onglet, carré arrondi pour les
 * applications installées, carré plein pour iOS et version « maskable ».
 * Les tailles déclarées correspondent aux dérivés effectivement présents
 * sur le disque — aucun navigateur ne cherchera une taille fantôme.
 *
 * @remarks
 * - `display: 'standalone'` : l'application s'ouvre sans barre d'adresse, ce
 *   qui lui donne l'apparence d'une application native sur mobile.
 * - `theme_color` et `background_color` sont alignés sur `--ds-canvas`
 *   (app/design-system.css) et sur les valeurs `themeColor` du viewport
 *   (`app/[locale]/layout.tsx`).
 * - `start_url` pointe vers la locale par défaut pour que le splash screen
 *   ouvre la bonne page, même sans cookie de préférence de langue.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    // Nom complet : affiché sur l'écran de démarrage et dans la liste des applis.
    name: 'Kalvin Takoudjou <-> Portfolio',
    // Nom court : affiché sous l'icône de l'écran d'accueil (place limitée).
    short_name: 'Kalvin',
    description: 'Portfolio de Kalvin Takoudjou <-> Ingénieur logiciel full-stack & mobile basé à Lomé, Togo.',
    // Page ouverte au lancement de l'application installée.
    start_url: `${SITE_URL}/fr`,
    // Périmètre de l'application : toute URL hors de `/` s'ouvrirait dans le
    // navigateur au lieu de la fenêtre de l'application.
    scope: '/',
    display: 'standalone',
    // Orientation préférée sur mobile : portrait, à l'endroit.
    orientation: 'portrait-primary',

    /* ── Couleurs ──────────────────────────────────────────────────────────
       Alignées sur `--ds-canvas` (design-system.css) et les `themeColor`
       du viewport (`app/[locale]/layout.tsx`).
       ───────────────────────────────────────────────────────────────────── */
    background_color: '#0E1115',   // fond sombre par défaut (couleur dominante du splash)
    theme_color: '#EEF0EF',        // correspond à la themeColor light — la barre de statut

    /* ── Icônes ────────────────────────────────────────────────────────────
       Chaque entrée correspond à un fichier physique présent dans `public/`.
       - `purpose: 'any'`      : icône affichée telle quelle ;
       - `purpose: 'maskable'` : icône avec marge de sécurité, que les
         lanceurs Android peuvent recadrer à volonté (cercle, squircle…)
         sans bord blanc ni logo coupé.
       Le navigateur choisit lui-même la taille la plus adaptée.
       ───────────────────────────────────────────────────────────────────── */
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        // Pastille de la charte graphique, en vectoriel : nette à toute taille.
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
        purpose: 'any',
      },
    ],

    /* ── Catégorie ─────────────────────────────────────────────────────────
       Utilisée par les app stores et les lanceurs compatibles (Chrome sur
       Android) pour classifier l'application dans les recherches. */
    categories: ['portfolio', 'business'],

    /* ── Langue ─────────────────────────────────────────────────────────── */
    lang: 'fr',
    // Sens de lecture : de gauche à droite (left-to-right).
    dir: 'ltr',
  };
}

