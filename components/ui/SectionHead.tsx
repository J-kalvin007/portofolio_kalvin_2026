/**
 * @file SectionHead.tsx
 * @description En-tête de section : surtitre, titre de niveau 2, chapeau facultatif.
 *
 * Composant sans état ni hook : utilisable côté serveur comme côté client.
 * L'`id` du titre sert d'étiquette à la section (`aria-labelledby`).
 */

import { OVERLINE } from './styles';

/** Propriétés de l'en-tête de section. */
interface SectionHeadProps {
  /** Identifiant du <h2>, à reprendre dans `aria-labelledby` de la section. */
  id: string;
  /** Surtitre en petites capitales. */
  overline: string;
  /** Titre de la section. */
  title: string;
  /** Chapeau facultatif sous le titre. */
  description?: string;
  /** Classes supplémentaires (habillage propre à une page). */
  className?: string;
}

/** En-tête standard d'une section de page (surtitre + <h2> + chapeau). */
export default function SectionHead({ id, overline, title, description, className = '' }: SectionHeadProps) {
  return (
    // `max-w-reading` : largeur de lecture confortable définie par le design
    // system ; `mb-block` : espacement standard avant le contenu de la section.
    <header className={`mb-block grid max-w-reading gap-3 ${className}`}>
      <p className={OVERLINE}>{overline}</p>
      <h2 id={id} className="text-heading font-bold text-balance text-ink">{title}</h2>
      {description && <p className="text-lead text-pretty text-ink-soft">{description}</p>}
    </header>
  );
}
