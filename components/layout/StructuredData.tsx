/**
 * @file StructuredData.tsx
 * @description Données structurées JSON-LD du document (schema.org).
 *
 * @architecture
 * Composant **serveur**, rendu une fois par page depuis le layout. Il n'ajoute
 * aucun JavaScript exécutable : un `<script type="application/ld+json">` est un
 * bloc de données, que le navigateur ne lance pas — il n'est donc pas soumis à
 * la directive `script-src` de la politique de sécurité du contenu.
 *
 * Le graphe lui-même est construit par `structuredData()` (`lib/seo.ts`), à
 * partir des mêmes constantes que le reste du site. Ce fichier n'en connaît que
 * la sérialisation.
 *
 * @remarks **L'échappement de `<` n'est pas facultatif.**
 * L'analyseur HTML ferme un `<script>` au premier `</script>` rencontré dans le
 * texte, sans se soucier du JSON qui l'entoure. Une chaîne contenant cette
 * séquence couperait donc la balise et jetterait le reste du graphe dans la
 * page. `<` est la forme échappée de `<` en JSON : elle est relue à
 * l'identique par un analyseur JSON, et n'est plus reconnue par l'analyseur
 * HTML. Les données viennent aujourd'hui du dépôt et non du visiteur, mais une
 * traduction ou une description de projet peut changer demain : la protection
 * ne coûte rien et retire la question.
 */

import { structuredData } from '@/lib/seo';

/**
 * Propriétés acceptées : exactement le premier paramètre de `structuredData`.
 * `Parameters<typeof f>[0]` déduit ce type automatiquement — si la fonction
 * change de signature, ce composant suit sans modification.
 */
type StructuredDataProps = Parameters<typeof structuredData>[0];

/**
 * Insère le graphe JSON-LD dans la page.
 * @param props - Transmises telles quelles à `structuredData()` (lib/seo.ts).
 */
export default function StructuredData(props: StructuredDataProps) {
  // 1. Construit l'objet schema.org ; 2. le convertit en texte JSON ;
  // 3. remplace chaque `<` par sa forme échappée (voir @remarks ci-dessus).
  // Dans le code source, '\\u003c' s'écrit avec deux barres obliques pour
  // produire le texte littéral « < » dans le JSON.
  const json = JSON.stringify(structuredData(props)).replace(/</g, '\\u003c');

  // `dangerouslySetInnerHTML` insère le texte brut sans que React l'échappe :
  // nécessaire pour un bloc <script>, et sûr ici grâce à l'échappement ci-dessus.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
