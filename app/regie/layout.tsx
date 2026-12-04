/**
 * @file regie/layout.tsx
 * @description Document de la régie : la page d'administration des lumières et
 * du fond du site.
 *
 * @architecture
 * La régie vit **hors du segment `[locale]`**. Elle fournit donc son propre
 * document (`<html>`, `<body>`), comme `app/not-found.tsx`, et n'hérite ni de la
 * barre de navigation, ni du pied de page, ni du fournisseur de traductions :
 * c'est un outil, en français, réservé au propriétaire du site. `proxy.ts`
 * l'exclut du routage par langue.
 *
 * @remarks **Introuvable par un moteur de recherche.** La page est marquée
 * `noindex` ici même. Elle n'est volontairement **pas** citée dans
 * `robots.txt` : ce fichier est public, et y écrire `/regie` reviendrait à
 * afficher l'adresse qu'on cherche à ne pas montrer. Aucune page du site ne
 * pointe vers elle ; `noindex` couvre le cas où quelqu'un publierait le lien.
 */

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { fontVariables, poppins } from '@/lib/fonts';
import ThemeInitializer from '@/components/layout/ThemeInitializer';
import '../globals.css';
import './regie.css';

/** Métadonnées de la régie : titre d'onglet, icônes, et interdiction d'indexation. */
export const metadata: Metadata = {
  title: 'Centre de contrôle avancé secret',
  // Pictogramme d'onglet de la régie — même icône officielle que le site public.
  // Compatible Desktop, Android et Apple iOS.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  },
  manifest: '/manifest.webmanifest',
  // Produit `<meta name="robots" content="noindex, nofollow, nocache">` :
  // ne pas indexer la page, ne pas suivre ses liens, ne pas en garder de copie.
  // `googleBot` répète la consigne pour le robot de Google spécifiquement.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Annonce au navigateur que la page sait s'afficher en clair comme en sombre. */
export const viewport: Viewport = {
  colorScheme: 'light dark',
};

/**
 * Applique le thème avant le premier affichage, pour éviter un éclair clair ou
 * sombre. Même logique que le script du layout public
 * (`app/[locale]/layout.tsx`) et que `lib/theme-preference.ts` : c'est une
 * chaîne injectée avant React, elle ne peut importer aucun module. Toute
 * évolution de l'une doit être reportée dans les autres.
 */
const THEME_BOOT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.setAttribute('data-theme',d?'dark':'light');r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

/** Document HTML complet de la régie (en français, sans navigation du site). */
export default function RegieLayout({ children }: { children: ReactNode }) {
  return (
    // `suppressHydrationWarning` : le script de thème modifie `class` et
    // `data-theme` de <html> avant React ; sans cette option, React
    // signalerait un écart entre le HTML serveur et le DOM réel.
    <html lang="fr" suppressHydrationWarning className={fontVariables}>
      <head>
        {/* Exécuté de façon bloquante, avant le premier affichage. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      {/* Police Poppins + lissage des caractères. */}
      <body className={`${poppins.className} antialiased`}>
        {/* Aligne l'état du thème (Zustand) sur ce que le script vient d'appliquer. */}
        <ThemeInitializer />
        {children}
      </body>
    </html>
  );
}
