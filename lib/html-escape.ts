/**
 * @file html-escape.ts
 * @description Échappement HTML des saisies des visiteurs avant leur insertion
 * dans le corps HTML d'un e-mail (routes `sendEmail` et `rendezvous`).
 *
 * Sans lui, un visiteur qui écrirait `<img src=x onerror=…>` dans son message
 * injecterait du HTML actif dans la messagerie du destinataire (faille XSS).
 */

/** Escape text for safe interpolation inside HTML email bodies. */
// (Rend un texte sûr à insérer dans du HTML : les caractères spéciaux sont
// remplacés par leurs entités, qui s'affichent à l'identique sans être interprétées.)
export function escapeHtml(input: string): string {
  return input
    // `&` en PREMIER : sinon les `&` des entités produites juste après
    // (`&lt;`…) seraient eux-mêmes ré-échappés en `&amp;lt;`.
    .replace(/&/g, '&amp;')
    // Chevrons : empêchent l'ouverture ou la fermeture d'une balise.
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Guillemets : empêchent de sortir d'une valeur d'attribut (`href="…"`).
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
