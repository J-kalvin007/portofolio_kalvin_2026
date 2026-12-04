/**
 * @file Arrow.tsx
 * @description Flèche dessinée au trait, qui remplace les caractères ↓ → ↗.
 *
 * @remarks Poppins, la police unique du site, ne contient pas ces flèches : le
 * navigateur les empruntait à une police système (Arial, Segoe UI Symbol), avec
 * une graisse et une hauteur différentes du texte voisin. Ce SVG prend la
 * couleur (`currentColor`) et la taille (`1em`) du texte qui l'entoure. Il est
 * décoratif (`aria-hidden`) : le libellé du lien porte le sens.
 *
 * Composant sans état ni hook : utilisable côté serveur comme côté client.
 */

/**
 * Tracés dans une grille 16 × 16.
 * Lecture d'un tracé SVG : `M x y` = lever le crayon et se placer ;
 * `h` / `v` = trait horizontal / vertical ; `l dx dy` = trait relatif.
 * Chaque flèche = une hampe (1er segment) + une pointe en chevron (2e).
 */
const PATHS = {
  // → : hampe de (3,8) à (13,8), pointe de (9,4) à (13,8) à (9,12).
  right: 'M3 8h10M9 4l4 4-4 4',
  // ↓ : même construction, tournée d'un quart de tour.
  down: 'M8 3v10M4 9l4 4 4-4',
  // ↗ : diagonale + équerre ; signale un lien qui quitte le site.
  'up-right': 'M4.5 11.5l7-7M5.5 4.5h6v6',
} as const;

/** Directions disponibles : 'right' | 'down' | 'up-right' (déduites de PATHS). */
export type ArrowDirection = keyof typeof PATHS;

/**
 * Flèche SVG en ligne avec le texte.
 * @param direction - Sens de la flèche (→ par défaut).
 * @param className - Classes supplémentaires (couleur, rotation…).
 */
export default function Arrow({ direction = 'right', className = '' }: { direction?: ArrowDirection; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      // 1em : la flèche a toujours la taille de la police environnante.
      width="1em"
      height="1em"
      fill="none"
      // Couleur du texte parent.
      stroke="currentColor"
      strokeWidth={1.6}
      // Extrémités et angles arrondis, en accord avec les formes de Poppins.
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      // Empêche d'anciens navigateurs (IE/Edge historiques) de rendre le SVG
      // atteignable à la tabulation.
      focusable="false"
      // `align-[-0.125em]` abaisse légèrement la flèche pour l'aligner sur
      // le centre optique des minuscules ; `shrink-0` l'empêche d'être
      // écrasée dans un conteneur flex.
      className={`inline-block shrink-0 align-[-0.125em] ${className}`}
    >
      <path d={PATHS[direction]} />
    </svg>
  );
}
