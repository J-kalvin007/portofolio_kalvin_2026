/**
 * @file techSymbolId.ts
 * @description Identifiant du `<symbol>` d'une technologie dans la réserve de
 * logos de la page (voir `TechIconSprite.tsx` et `TechIcon.tsx`).
 *
 * Ce fichier est séparé de `tech-icons.ts`, qui est généré : une fonction posée
 * là-bas disparaîtrait à la prochaine régénération des tracés.
 */

/**
 * Réduit un nom de technologie à un identifiant sûr : lettres, chiffres et
 * tirets. « Django REST Framework » devient `ti-django-rest-framework`,
 * « Next.js » devient `ti-next-js`.
 */
export function techSymbolId(name: string): string {
  const slug = name
    // 1. Tout en minuscules : « Next.js » → « next.js ».
    .toLowerCase()
    // 2. Toute suite de caractères hors [a-z0-9] devient UN tiret :
    //    « next.js » → « next-js », « c++ » → « c- ».
    .replace(/[^a-z0-9]+/g, '-')
    // 3. Retire les tirets en début et en fin : « c- » → « c ».
    .replace(/^-+|-+$/g, '');

  // Préfixe « ti- » (tech icon) : un `id` HTML ne doit pas commencer par un
  // chiffre, et le préfixe évite toute collision avec un autre `id` de la page.
  return `ti-${slug}`;
}
