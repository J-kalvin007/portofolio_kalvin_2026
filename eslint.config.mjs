/**
 * @file eslint.config.mjs
 * @description Configuration d'ESLint (analyse statique du code), au format
 * « flat config » d'ESLint 9.
 *
 * Deux jeux de règles fournis par Next.js :
 *  - `core-web-vitals` : règles React, Hooks et Next.js, dont celles qui
 *    protègent les performances perçues (images, polices, scripts, liens) ;
 *  - `typescript`      : règles propres au code TypeScript.
 *
 * Lancer l'analyse : `npx eslint .`
 */
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  // `...` : chaque import est un tableau de blocs de configuration, déplié ici.
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  // (Remplace la liste d'exclusions par défaut : dossiers générés, jamais analysés.)
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**", // sortie du build et du serveur de développement
    "out/**", // export statique
    "build/**",
    "next-env.d.ts", // déclarations de types générées par Next.js
  ]),
]);

export default eslintConfig;
