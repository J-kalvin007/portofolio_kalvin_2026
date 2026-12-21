/**
 * @file ArchitectureDiagram.tsx
 * @description Schéma d'architecture animé d'un projet : composants, liaisons,
 * zones d'exécution et cote de stack.
 *
 * @architecture
 * Composant **serveur** : le SVG est calculé et rendu au build (HTML statique,
 * lisible par les moteurs et sans JavaScript). Seule l'animation passe par
 * l'enveloppe client `ArchitectureFigure`, qui ne manipule que des attributs.
 *
 *  - Géométrie : `lib/architecture/layout.ts` (fonction pure).
 *  - Données   : `lib/data/architectures.ts` (un schéma par projet, typé).
 *  - Styles    : `architecture.css` (tracé, apparition, flux, survol).
 *
 * @accessibility Le dessin est décoratif pour les technologies d'assistance
 * (`aria-hidden`) ; son contenu est restitué en texte, dans une liste des
 * composants et une liste des liaisons, lisibles par un lecteur d'écran.
 */

import { useTranslations } from 'next-intl';
import type { Project } from '@/lib/data/projects';
import { ARCHITECTURES } from '@/lib/data/architectures';
import { DIMENSION_LINE_HEIGHT, layoutArchitecture, type PlacedNode } from '@/lib/architecture/layout';
import Picto, { type PictoName } from '@/components/ui/Picto';
import TechIcon from '@/components/ui/TechIcon';
import ArchitectureFigure from './ArchitectureFigure';
import './architecture.css';

/** Rayon d'angle des boîtes (les acteurs, eux, sont des pastilles). */
const BOX_RADIUS = 10;

/** Côté du pictogramme d'un composant, en unités du `viewBox`. */
const PICTO_SIZE = 14;

/** Rayon de la pastille qui porte le pictogramme, à cheval sur le bord supérieur. */
const BADGE_RADIUS = 12;

/**
 * Pictogramme de la charte pour un composant, d'après son rôle (`label`).
 * Un composant sans correspondance prend celui de sa famille (`kind`) ; les
 * acteurs n'en ont pas : leur forme de pastille suffit à les reconnaître.
 */
const NODE_PICTOS: Partial<Record<string, PictoName>> = {
  mobileApp: 'mobile',
  fieldApp: 'mobile',
  api: 'api',
  restApi: 'api',
  server: 'serveur',
  reverseProxy: 'serveur',
  hosting: 'serveur',
  database: 'base-de-donnees',
  localDb: 'base-de-donnees',
  backupStorage: 'base-de-donnees',
  payments: 'paiement',
  mobileMoney: 'paiement',
  onlinePayment: 'paiement',
  subscriptions: 'paiement',
  wallet: 'paiement',
  asyncJobs: 'synchronisation',
  dataPipeline: 'synchronisation',
  realtime: 'synchronisation',
  ticketControl: 'billet',
  timesheets: 'recu',
  timeClock: 'rendez-vous',
  hoursCalc: 'recu',
  barcodes: 'code',
  orm: 'code',
  searchEngines: 'web',
};
const KIND_PICTOS: Partial<Record<PlacedNode['kind'], PictoName>> = {
  client: 'web',
  service: 'serveur',
  data: 'base-de-donnees',
  external: 'web',
};

/** Familles de composants de la légende, dans l'ordre d'affichage. */
const LEGEND_KINDS = ['client', 'service', 'data', 'external'] as const;

/** Longueur maximale d'une ligne de la cote de stack, en caractères. */
const STACK_LINE_MAX = 72;

/**
 * Largeur du logo et de son écart, exprimée en caractères.
 *
 * Volontairement généreuse : ce nombre ne sert qu'à **réserver** la hauteur du
 * schéma, et se tromper n'a pas le même prix dans les deux sens. Trop grand, on
 * prévoit une ligne de plus que nécessaire — quelques pixels de blanc sous la
 * cote. Trop petit, la cote déborde du cadre et vient chevaucher ce qui suit.
 */
const ICON_WIDTH_IN_CHARACTERS = 3;

/**
 * Nombre de lignes qu'occupera la cote de stack.
 *
 * @remarks **Pourquoi une estimation, et non une mesure.**
 * La cote est composée par le navigateur (voir le `<foreignObject>` plus bas),
 * qui seul connaît les largeurs réelles de Poppins. Mais la hauteur du schéma,
 * elle, doit être connue **avant** le rendu, puisqu'elle entre dans le
 * `viewBox`. On estime donc le nombre de lignes au caractère près ici, et l'on
 * arrondit toujours dans le sens qui laisse de la place.
 */
function stackLineCount(techStack: string[]): number {
  // Lignes nécessaires (au moins une) et caractères déjà occupés sur la ligne courante.
  let lines = 1;
  let used = 0;

  // Simule le remplissage ligne par ligne, comme un traitement de texte.
  for (const tech of techStack) {
    // Place d'une technologie = longueur de son nom + son logo.
    const width = tech.length + ICON_WIDTH_IN_CHARACTERS;
    // Ne tient plus sur la ligne (et la ligne n'est pas vide) → ligne suivante.
    if (used > 0 && used + width > STACK_LINE_MAX) {
      lines += 1;
      used = width;
    } else {
      used += width;
    }
  }

  return lines;
}

/**
 * Schéma d'architecture d'un projet, en quatre couches SVG superposées (de
 * l'arrière vers l'avant) : zones d'exécution → liaisons → composants → cote
 * de stack. Suivi d'une version texte invisible pour les lecteurs d'écran.
 *
 * @param project - Le projet ; son schéma est lu dans `ARCHITECTURES`.
 */
export default function ArchitectureDiagram({ project }: { project: Project }) {
  const t = useTranslations('architecture');
  const tCategories = useTranslations('project.categories');

  // Description abstraite du schéma (composants, liaisons, zones).
  const architecture = ARCHITECTURES[project.i18nKey];
  // Hauteur à réserver pour la cote de stack, en nombre de lignes.
  const stackLines = stackLineCount(project.techStack);
  // Géométrie calculée : position et taille de chaque élément, dimensions totales.
  const layout = layoutArchitecture(architecture, stackLines);
  // Identifiant de la pointe de flèche, unique par projet : plusieurs schémas
  // cohabitent dans la page et un `id` doit être unique dans le document.
  const markerId = `arch-arrow-${project.i18nKey}`;

  /** Nom traduit d'un composant. */
  const nodeLabel = (node: PlacedNode) => t(`nodes.${node.label}`);
  // Table id → nom traduit, calculée une fois et réutilisée dans le SVG et
  // dans la version texte.
  const labelOf = new Map(layout.nodes.map((node) => [node.id, nodeLabel(node)]));

  return (
    // Enveloppe client : gère l'apparition et le survol (voir ArchitectureFigure).
    <ArchitectureFigure label={t('summary', { title: project.title })}>
      {/* Cartouche, comme celui d'un plan : « Architecture », le projet et sa
          catégorie à gauche ; la légende des familles de composants à droite. */}
      <figcaption className="arch-caption">
        <span className="arch-caption-id">
          <Picto name="architecture" className="arch-caption-picto" />
          <span className="grid">
            <span className="arch-caption-over kt-mark">{t('caption')}</span>
            <span className="arch-caption-title">
              <strong>{project.title}</strong>
              <span>{[tCategories(project.category), project.year].filter(Boolean).join(' · ')}</span>
            </span>
          </span>
        </span>
        {/* Légende décorative : la version texte du schéma, plus bas, nomme
            déjà chaque composant aux lecteurs d'écran. */}
        <span className="arch-legend" aria-hidden="true">
          {LEGEND_KINDS.map((kind) => (
            <span key={kind} className="arch-legend-item" data-kind={kind}>
              <i />
              {t(`legend.${kind}`)}
            </span>
          ))}
          <span className="arch-legend-item arch-legend-flow">
            <i />
            {t('legend.flow')}
          </span>
        </span>
      </figcaption>

      {/* Conteneur à défilement horizontal : sur un petit écran, le schéma
          garde une taille lisible et se parcourt au doigt. */}
      <div className="arch-scroll">
        {/* Le `viewBox` définit le système de coordonnées interne ; le SVG
            s'adapte ensuite à la largeur disponible sans se déformer. */}
        <svg
          className="arch-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            {/* Pointe de flèche réutilisable, posée au bout de chaque liaison
                (`markerEnd`). `refX=9 refY=5` : la pointe touche exactement la
                fin du trait ; `orient="auto-start-reverse"` : elle suit
                l'angle du trait. Triangle (0,0)→(10,5)→(0,10). */}
            <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
            </marker>
          </defs>

          {/* ── Zones d'exécution (conteneurs, hébergement) ── */}
          {layout.zones.map((zone) => (
            <g key={zone.name} className="arch-zone">
              {/* Cadre de la zone (tirets en CSS) et son nom, calé à droite
                  (`textAnchor="end"` : le texte se termine au point donné). */}
              <rect x={zone.x} y={zone.y} width={zone.width} height={zone.height} rx={BOX_RADIUS} />
              <text x={zone.labelX} y={zone.labelY} textAnchor="end">{zone.name.toUpperCase()}</text>
            </g>
          ))}

          {/* ── Liaisons : trait dessiné, flux animé, étiquette ── */}
          {layout.edges.map((edge) => (
            <g
              key={`${edge.from}-${edge.to}`}
              className="arch-edge"
              // Extrémités de la liaison : lues par ArchitectureFigure au survol.
              data-from={edge.from}
              data-to={edge.to}
              // Rang d'apparition : le CSS en déduit le délai de dessin.
              style={{ '--i': edge.order } as React.CSSProperties}
            >
              {/* Trait principal. `pathLength={1}` déclare sa longueur égale
                  à 1 quelle que soit sa vraie longueur : le CSS peut alors
                  l'animer de 0 à 1 (effet « dessiné à la main ») sans
                  connaître la longueur de chaque liaison. */}
              <path className="arch-line" d={edge.d} pathLength={1} markerEnd={`url(#${markerId})`} />
              {/* Même tracé, en impulsions qui défilent : le « flux » de données.
                  Deux épaisseurs superposées — un halo large et pâle, un cœur
                  fin et vif — font briller l'impulsion sans filtre SVG, qu'un
                  téléphone devrait recalculer à chaque image. */}
              <path className="arch-flow arch-flow--glow" d={edge.d} />
              <path className="arch-flow" d={edge.d} />
              {edge.label && (
                <text className="arch-label" x={edge.labelX} y={edge.labelY}>
                  {t(`edges.${edge.label}`)}
                </text>
              )}
            </g>
          ))}

          {/* ── Composants ── */}
          {layout.nodes.map((node) => {
            // Un « acteur » (utilisateur, client) est dessiné en pastille.
            const isActor = node.kind === 'actor';
            // Marge intérieure gauche du texte ; plus large dans une pastille
            // pour ne pas mordre sur l'arrondi.
            const padding = isActor ? 26 : 16;
            // Deuxième ligne : la technologie, ou « Service externe » à défaut.
            const caption = node.tech ?? (node.kind === 'external' ? t('external') : undefined);
            // Pictogramme du coin supérieur droit (aucun pour un acteur).
            const picto = isActor ? undefined : (NODE_PICTOS[node.label] ?? KIND_PICTOS[node.kind]);
            const radius = isActor ? node.height / 2 : BOX_RADIUS;

            return (
              <g
                key={node.id}
                className="arch-node"
                data-node={node.id}
                data-kind={node.kind}
                style={{ '--i': node.order } as React.CSSProperties}
              >
                {/* Socle : la même forme, décalée vers le bas — une ombre nette,
                    sans flou (un filtre de flou coûterait cher pendant
                    l'apparition animée des composants). */}
                <rect className="arch-base" x={node.x} y={node.y + 4} width={node.width} height={node.height} rx={radius} />
                <rect
                  className="arch-box"
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  // Rayon = demi-hauteur pour un acteur : bords entièrement arrondis (pastille).
                  rx={radius}
                />
                {/* Pictogramme de la charte, dans une pastille posée à cheval sur le
                    bord supérieur : hors de la zone du texte, il ne peut gêner
                    aucun libellé, quelle que soit sa longueur. */}
                {picto && (
                  <g className="arch-badge">
                    <circle cx={node.x + node.width - 26} cy={node.y} r={BADGE_RADIUS} />
                    <use
                      className="arch-picto"
                      href={`/brand/pictogrammes.svg#kt-${picto}`}
                      x={node.x + node.width - 26 - PICTO_SIZE / 2}
                      y={node.y - PICTO_SIZE / 2}
                      width={PICTO_SIZE}
                      height={PICTO_SIZE}
                    />
                  </g>
                )}
                {/* Nom du composant : plus haut s'il y a une 2e ligne sous lui,
                    centré verticalement sinon. */}
                <text className="arch-title" x={node.x + padding} y={node.y + (caption ? 31 : 41)}>
                  {labelOf.get(node.id)}
                </text>
                {caption && (
                  <text className="arch-tech" x={node.x + padding} y={node.y + 52}>
                    {caption.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}

          {/* ── Cote : la stack déclarée du projet, de bout en bout ── */}
          <g className="arch-dim">
            {/* Ligne de cote façon dessin technique : un trait horizontal de
                x1 à x2, et une petite barre verticale de 12 px à chaque bout. */}
            <path
              d={`M ${layout.dimension.x1} ${layout.dimension.y} H ${layout.dimension.x2} M ${layout.dimension.x1} ${layout.dimension.y - 6} V ${layout.dimension.y + 6} M ${layout.dimension.x2} ${layout.dimension.y - 6} V ${layout.dimension.y + 6}`}
            />
            {/* La stack est composée en HTML, dans le dessin.

                Un `<text>` SVG ne peut pas contenir d'image : pour poser un
                logo devant chaque nom, il faudrait calculer soi-même la
                largeur de chaque mot — donc connaître les métriques de Poppins
                — puis placer chaque élément à la main. Le `<foreignObject>`
                rend la composition au navigateur, qui mesure juste et replie
                les lignes tout seul. La hauteur, elle, est réservée d'avance
                par `stackLineCount()` : c'est la seule valeur que le `viewBox`
                exige de connaître avant le rendu.

                `overflow="visible"` est la sécurité qui va avec : si la stack
                se replie sur une ligne de plus que prévu, elle dépasse du cadre
                réservé plutôt que d'être coupée. */}
            <foreignObject
              x={layout.dimension.x1}
              y={layout.dimension.y - DIMENSION_LINE_HEIGHT / 2}
              width={layout.dimension.x2 - layout.dimension.x1}
              height={stackLines * DIMENSION_LINE_HEIGHT}
              overflow="visible"
            >
              <ul className="arch-stack">
                {project.techStack.map((tech) => (
                  <li key={tech}>
                    <TechIcon name={tech} className="arch-stack-icon" />
                    {tech}
                  </li>
                ))}
              </ul>
            </foreignObject>
          </g>
        </svg>
      </div>

      {/* ── Restitution textuelle pour les lecteurs d'écran ── */}
      {/* Le SVG étant `aria-hidden`, cette version texte (invisible à l'écran)
          décrit le même schéma : liste des composants, puis des liaisons
          sous la forme « A → B — étiquette ». */}
      <div className="sr-only">
        <p>{t('components')}</p>
        <ul>
          {layout.nodes.map((node) => (
            <li key={node.id}>{labelOf.get(node.id)}{node.tech ? ` (${node.tech})` : ''}</li>
          ))}
        </ul>
        <p>{t('connections')}</p>
        <ul>
          {layout.edges.map((edge) => (
            <li key={`${edge.from}-${edge.to}`}>
              {t('link', { from: labelOf.get(edge.from) ?? edge.from, to: labelOf.get(edge.to) ?? edge.to })}
              {edge.label ? ` — ${t(`edges.${edge.label}`)}` : ''}
            </li>
          ))}
        </ul>
      </div>
    </ArchitectureFigure>
  );
}
