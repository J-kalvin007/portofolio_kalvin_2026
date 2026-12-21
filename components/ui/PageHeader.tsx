/**
 * @file PageHeader.tsx
 * @description En-tête des pages intérieures (Projets, À propos, Contact) :
 * surtitre, titre de niveau 1, chapeau, et un emplacement libre à droite.
 *
 * @remarks Le haut réserve la hauteur de la barre de navigation fixe (4 rem),
 * comme le hero de l'accueil. Composant sans état : utilisable partout.
 */

import type { ReactNode } from 'react';
import { CONTAINER, OVERLINE } from './styles';

/** Propriétés de l'en-tête de page. Seules les trois premières sont requises. */
interface PageHeaderProps {
  /** Surtitre en petites capitales, au-dessus du titre. */
  overline: string;
  /** Titre de la page — l'unique <h1> du document. */
  title: string;
  /** Chapeau : une ou deux phrases d'introduction. */
  lead: string;
  /** Contenu sous le chapeau (boutons, liens). */
  actions?: ReactNode;
  /** Ligne de faits sous les actions (lieu, statut, chiffres). */
  meta?: ReactNode;
  /** Objet affiché à droite sur grand écran (fiche, reçu…). */
  aside?: ReactNode;
  /** Classe posée sur l'en-tête, pour un habillage propre à une page. */
  className?: string;
}

/**
 * En-tête de page intérieure. Les zones facultatives (`actions`, `meta`,
 * `aside`) ne produisent aucun HTML quand elles ne sont pas fournies.
 */
export default function PageHeader({ overline, title, lead, actions, meta, aside, className = '' }: PageHeaderProps) {
  return (
    <header className={`relative isolate border-b border-line ${className}`.trim()}>
      {/* Monogramme monumental de la charte, en filigrane : la même signature
          d'en-tête que l'accueil. Calque coupé à l'en-tête. */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <span className="kt-watermark" />
      </div>
      {/* Deux colonnes sur grand écran SEULEMENT si un `aside` est fourni ;
          sinon, une colonne unique (le texte garde sa largeur de lecture). */}
      <div
        className={`${CONTAINER} grid items-center gap-12 pb-16 pt-28 sm:pt-32 ${aside ? 'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)] lg:gap-16' : ''}`}
      >
        <div className="grid gap-6">
          <p className={OVERLINE}>{overline}</p>
          {/* 20 caractères par ligne au plus : un titre court et percutant. */}
          <h1 className="max-w-[20ch] text-title font-bold text-balance text-ink">{title}</h1>
          {/* `text-pretty` évite un mot isolé en dernière ligne du paragraphe. */}
          <p className="max-w-[52ch] text-lead text-pretty text-ink-soft">{lead}</p>
          {actions && <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-4">{actions}</div>}
          {meta}
        </div>
        {aside}
      </div>
    </header>
  );
}
