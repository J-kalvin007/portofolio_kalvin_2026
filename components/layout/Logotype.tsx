/**
 * @file Logotype.tsx
 * @description Logotype du site : perforation de reçu + nom sur deux lignes.
 *
 * @architecture
 * Composant serveur, sans image ni police supplémentaire : du texte réel, donc
 * net à toutes les tailles, sélectionnable, traduisible et indexable. Seule la
 * perforation est décorative (un dégradé répété, aucun élément en plus).
 *
 * @design
 * L'ancien logotype — « K·Takoudjou » en capitales, avec un point coloré —
 * n'avait aucun lien avec l'identité du site et se retrouve à l'identique sur
 * des milliers de portfolios. Celui-ci reprend le seul motif propre à la
 * direction « Reçu » : le **bord perforé d'un ticket**, rendu par une colonne
 * de carrés bleus, contre laquelle le nom est aligné.
 *
 * La hiérarchie est celle d'un en-tête de journal (« masthead ») : le prénom en
 * petites capitales très espacées, posé au-dessus du nom de famille en gras
 * serré. C'est le nom qu'on retient, pas l'initiale.
 *
 * Deux tailles : `bar` pour la barre de navigation (hauteur 4 rem), `footer`
 * pour le pied de page, où le logotype peut respirer.
 *
 * Depuis la charte graphique (`charte_graphique/`), le **monogramme TK**
 * ouvre le logotype : l'ensemble reprend la construction du logo horizontal
 * officiel — monogramme, filet, nom —, la perforation tenant lieu de filet.
 * Le nom reste du texte réel ; seul le monogramme est un dessin.
 */

import './logotype.css';

interface LogotypeProps {
  /** `bar` : barre de navigation. `footer` : pied de page, plus grand. */
  size?: 'bar' | 'footer';
  /** Classes supplémentaires ajoutées à la racine. */
  className?: string;
}

/**
 * Logotype « Kalvin / Takoudjou » avec bord perforé.
 * Rendu en <span> (élément en ligne) : il peut se placer dans un lien ou un
 * bouton sans produire de HTML invalide.
 */
export default function Logotype({ size = 'bar', className = '' }: LogotypeProps) {
  return (
    // `lg--footer` agrandit l'ensemble (voir logotype.css).
    <span className={`lg ${size === 'footer' ? 'lg--footer' : ''} ${className}`}>
      {/* Monogramme TK officiel (masque CSS, couleur du thème). Le nom écrit à
          côté porte déjà le sens : le dessin est décoratif. */}
      <span className="lg-mono kt-mono" aria-hidden="true" />
      {/* Bord perforé du ticket, qui tient lieu du filet du logo officiel. */}
      <span className="lg-perf" aria-hidden="true" />
      <span className="lg-name">
        {/* Prénom : petites capitales espacées, en haut. */}
        <span className="lg-first">Kalvin</span>
        {/* Nom : gras et serré, en dessous — c'est lui qu'on retient. */}
        <span className="lg-last">Takoudjou</span>
      </span>
    </span>
  );
}
