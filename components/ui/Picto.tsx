/**
 * @file Picto.tsx
 * @description Pictogramme de la charte graphique, appelé depuis le sprite
 * `public/brand/pictogrammes.svg` (16 dessins sur grille 24 px, trait 1,6 px).
 *
 * @architecture
 * Composant serveur, sans état. Le sprite est un fichier statique : chaque
 * pictogramme n'ajoute au HTML qu'une balise `<use>`, et le navigateur ne
 * télécharge le dessin qu'une fois pour toute la page. Le trait et la couleur
 * viennent de `.kt-picto` (app/brand.css) : le pictogramme prend la couleur
 * du texte voisin, dans les deux thèmes.
 *
 * Toujours décoratif (`aria-hidden`) : la charte impose qu'un pictogramme
 * accompagne un libellé, c'est donc le libellé qui porte le sens.
 */

/** Identifiants des pictogrammes du sprite (`kt-<nom>`). */
export type PictoName =
  | 'code'
  | 'api'
  | 'base-de-donnees'
  | 'serveur'
  | 'deploiement'
  | 'mobile'
  | 'web'
  | 'architecture'
  | 'paiement'
  | 'synchronisation'
  | 'securite'
  | 'recu'
  | 'billet'
  | 'rendez-vous'
  | 'message'
  | 'localisation';

interface PictoProps {
  name: PictoName;
  /** Classes supplémentaires (taille, couleur, marges). */
  className?: string;
}

/** Pictogramme décoratif, à la couleur du texte qui l'entoure. */
export default function Picto({ name, className = '' }: PictoProps) {
  return (
    <svg className={`kt-picto ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <use href={`/brand/pictogrammes.svg#kt-${name}`} />
    </svg>
  );
}
