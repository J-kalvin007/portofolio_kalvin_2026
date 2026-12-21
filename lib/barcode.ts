/**
 * @file barcode.ts
 * @description Code-barres décoratif des objets « billet » et « reçu » du site.
 *
 * @architecture Fonction pure, sans dépendance : appelée au rendu serveur par
 * le billet de projet (`ProjectTicket`) et le reçu du profil
 * (`ProfileReceipt`). Le dessin est **tiré de son texte d'origine** par un
 * générateur pseudo-aléatoire semé (FNV-1a, puis xorshift) : la même graine
 * donne toujours les mêmes barres, au serveur comme à chaque build.
 * `Math.random()` changerait le dessin à chaque déploiement.
 *
 * Purement décoratif : les composants le marquent `aria-hidden`.
 */

/** Une barre : abscisse et épaisseur, en unités du `viewBox` du code-barres. */
export interface BarcodeBar {
  x: number;
  width: number;
}

/**
 * Barres d'un code-barres de largeur `width`, tirées de `seed`.
 * Les barres alternent trois épaisseurs et deux espacements, comme un vrai code.
 */
export function barcodeBars(seed: string, width = 120): BarcodeBar[] {
  let state = 2166136261;
  for (const char of seed) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };

  const bars: BarcodeBar[] = [];
  let x = 0;
  while (x < width) {
    const barWidth = 1 + Math.floor(next() * 3);
    if (x + barWidth > width) break;
    bars.push({ x, width: barWidth });
    x += barWidth + 1 + Math.floor(next() * 2);
  }
  return bars;
}
