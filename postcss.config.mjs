/**
 * @file postcss.config.mjs
 * @description Configuration de PostCSS, l'outil qui transforme les feuilles
 * CSS au moment du build.
 *
 * Un seul greffon : `@tailwindcss/postcss` (Tailwind CSS v4). Il lit les
 * directives Tailwind des feuilles (`@import "tailwindcss"`, `@theme`…),
 * repère dans le code les classes réellement utilisées et génère uniquement
 * le CSS correspondant. Aucune autre transformation n'est nécessaire : Tailwind
 * v4 gère lui-même les préfixes navigateurs et l'imbrication.
 */
const config = {
  plugins: {
    // `{}` : options par défaut.
    "@tailwindcss/postcss": {},
  },
};

export default config;
