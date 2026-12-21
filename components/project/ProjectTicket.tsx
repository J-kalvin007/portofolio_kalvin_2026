/**
 * @file ProjectTicket.tsx
 * @description Un projet présenté comme un billet : captures, description,
 * stack, souche numérotée — suivi de son schéma d'architecture animé.
 *
 * @architecture
 * Composant serveur. Îlots client : la galerie (`TicketGallery`) et
 * l'animation du schéma (`ArchitectureFigure`, dans `ArchitectureDiagram`).
 *
 * Deux variantes, pour deux lectures :
 *  - `summary` (accueil) : ce qui a été livré, en une capture et une phrase,
 *    avec un lien vers la fiche complète ;
 *  - `full` (page Projets) : toutes les captures, la description détaillée,
 *    la stack en étiquettes. L'élément porte l'ancre du projet
 *    (`/projets#projet-…`), cible des liens de l'accueil et du sommaire.
 *
 * Le schéma d'architecture suit le billet dans les deux cas.
 *
 * @design Un billet de spectacle, dessiné avec la charte graphique :
 *  - deux **encoches** de part et d'autre de la perforation, découpées en
 *    masque CSS : c'est le fond de la page qui apparaît, dans les deux thèmes ;
 *  - le **numéro** du projet en Bodoni Moda, posé sur la capture ;
 *  - une **souche** jaune qui porte le numéro, le tampon, le monogramme en
 *    filigrane et un **code-barres propre au projet** — calculé à partir de son
 *    identifiant, donc identique à chaque rendu et différent d'un billet à
 *    l'autre ;
 *  - au survol, le billet se soulève, un reflet traverse le papier et la bande
 *    irisée de la perforation s'allume (voir project.css).
 * Tous ces ornements sont décoratifs (`aria-hidden`) : le titre, le texte et
 * les liens portent seuls l'information.
 */

import { useMessages, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PROJECTS, projectAnchor, repositoryUrl, type Project } from '@/lib/data/projects';
import { padNumber } from '@/lib/format';
import ArchitectureDiagram from '@/components/architecture/ArchitectureDiagram';
import Arrow from '@/components/ui/Arrow';
import TechIcon from '@/components/ui/TechIcon';
import TicketGallery from './TicketGallery';
import './project.css';

/** Propriétés d'un billet de projet. */
interface ProjectTicketProps {
  /** Le projet à afficher (entrée de lib/data/projects.ts). */
  project: Project;
  /** Variante : `summary` (accueil, défaut) ou `full` (fiche détaillée). */
  variant?: 'summary' | 'full';
  /** Niveau du titre, selon la place du billet dans la page. */
  headingLevel?: 'h2' | 'h3' | 'h4';
}

/** Largeur du code-barres, en unités de son `viewBox`. */
const BARCODE_WIDTH = 120;

/**
 * Barres du code-barres d'un projet, tirées de son identifiant.
 *
 * Un générateur pseudo-aléatoire semé par le texte (FNV-1a, puis xorshift) :
 * le même projet produit toujours le même dessin, au serveur comme à chaque
 * build — `Math.random()` changerait le billet à chaque déploiement. Les
 * barres alternent trois épaisseurs et deux espacements, comme un vrai code.
 */
function barcodeBars(seed: string): { x: number; width: number }[] {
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

  const bars: { x: number; width: number }[] = [];
  let x = 0;
  while (x < BARCODE_WIDTH) {
    const width = 1 + Math.floor(next() * 3);
    if (x + width > BARCODE_WIDTH) break;
    bars.push({ x, width });
    x += width + 1 + Math.floor(next() * 2);
  }
  return bars;
}

/**
 * Billet d'un projet, en deux parties côte à côte comme un vrai billet :
 * - le **corps** (`tk-main`) : galerie, méta, titre, descriptions, stack ;
 * - la **souche** (`tk-stub`) : numéro « Fiche n° 03/09 », tampon « En
 *   production », code-barres, liens (site, code, détail).
 * Suivi du schéma d'architecture du projet.
 */
export default function ProjectTicket({ project, variant = 'summary', headingLevel = 'h3' }: ProjectTicketProps) {
  const t = useTranslations('project');
  // Textes propres à chaque projet (descriptions, domaine, réalisations).
  const tData = useTranslations('projects_data');
  // Messages bruts : nécessaires pour lire les tableaux (`points`).
  const messages = useMessages();

  // Une variable dont le nom commence par une majuscule peut servir de
  // balise JSX : `<Heading>` produira <h2>, <h3> ou <h4> selon la prop.
  const Heading = headingLevel;
  const isFull = variant === 'full';
  const anchor = projectAnchor(project);
  // Identifiants uniques dans la page. Le titre inclut la variante : le même
  // projet peut apparaître deux fois (résumé + fiche) sans collision d'`id`.
  const headingId = `${anchor}-${variant}-titre`;
  const stackId = `${anchor}-stack`;
  const highlightsId = `${anchor}-realisations`;
  // Numéro du projet (1 à N) selon son rang dans la liste globale.
  const number = PROJECTS.indexOf(project) + 1;

  const summary = tData(`${project.i18nKey}.short`);
  const detail = tData(`${project.i18nKey}.full`);
  // La description détaillée n'est affichée que si elle apporte quelque chose.
  const showDetail = isFull && detail !== summary;
  // URL du dépôt public, ou `undefined` s'il est privé.
  const repository = repositoryUrl(project);

  // Domaine et réalisations : renseignés pour les projets décrits en détail.
  // `'domain' in data` vérifie la présence de la clé ET informe TypeScript
  // que `data.domain` existe dans cette branche.
  const data = messages.projects_data[project.i18nKey];
  const domain = 'domain' in data ? data.domain : undefined;
  const highlights: string[] = 'points' in data ? data.points : [];

  // Ligne de méta : « Catégorie · Domaine · Année ». `filter(Boolean)` retire
  // les morceaux absents pour éviter un « · · » orphelin.
  const meta = [t(`categories.${project.category}`), domain, project.year].filter(Boolean).join(' · ');

  // Code-barres et référence imprimée dessous : purement décoratifs.
  const bars = barcodeBars(project.slug);
  const reference = ['KT', project.year, padNumber(number)].filter(Boolean).join(' · ');

  return (
    // En variante complète, l'enveloppe porte l'ancre du projet (cible des
    // liens `/projets#projet-…`).
    <div className="tk-entry" id={isFull ? anchor : undefined}>
      {/* <article> : contenu autonome, nommé par son titre. */}
      <article className={isFull ? 'tk tk--full' : 'tk'} aria-labelledby={headingId}>
        <div className="tk-main">
          {/* Visuel : couverture seule (accueil) ou couverture + vignettes
              (fiche). À l'accueil, le numéro du projet s'imprime sur la
              capture, en Bodoni Moda — la police d'accent de la charte. */}
          <div className="tk-visual">
            <TicketGallery title={project.title} cover={project.coverImage} images={project.images} variant={isFull ? 'full' : 'cover'} />
            {!isFull && (
              <span className="tk-index" aria-hidden="true">
                {padNumber(number)}
              </span>
            )}
          </div>

          <div className="tk-body">
            <p className="tk-meta kt-mark">{meta}</p>
            <Heading id={headingId} className="tk-title">{project.title}</Heading>
            <p className="tk-desc">{summary}</p>
            {showDetail && <p className="tk-detail">{detail}</p>}

            {/* Réalisations clés (fiche complète uniquement). Le libellé est un
                <p> avec `id`, relié à la liste par `aria-labelledby`. */}
            {isFull && highlights.length > 0 && (
              <>
                <p id={highlightsId} className="tk-label">{t('highlights')}</p>
                <ul className="tk-points" aria-labelledby={highlightsId}>
                  {highlights.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </>
            )}

            {/* Technologies : une pastille par technologie, précédée de son logo
                (décoratif : le nom écrit à côté est ce que lisent les
                technologies d'assistance). Une technologie sans tracé n'affiche
                que son nom (`TechIcon` rend `null`). */}
            <p id={stackId} className="tk-label">{t('technologies')}</p>
            <ul className={isFull ? 'tk-tags' : 'tk-chips'} aria-labelledby={stackId}>
              {project.techStack.map((tech) => (
                <li key={tech}>
                  <TechIcon name={tech} className="tk-tag-icon" />
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Souche : numéro du billet, tampon, code-barres et actions */}
        <div className="tk-stub">
          {/* Bande irisée le long de la perforation, et monogramme en filigrane. */}
          <span className="tk-foil" aria-hidden="true" />
          <span className="tk-stub-mono kt-mono" aria-hidden="true" />

          <div className="tk-stub-head">
            {/* « Fiche n° 03/09 ». */}
            <p className="tk-number">
              {t('ticket')}
              <strong>
                {padNumber(number)}
                <span>/{padNumber(PROJECTS.length)}</span>
              </strong>
            </p>
            {/* Tampon : le produit tourne réellement, à l'adresse indiquée dessous. */}
            {project.liveUrl && <p className="tk-status">{t('inProduction')}</p>}
          </div>

          {/* Code-barres du billet (décor). */}
          <div className="tk-barcode" aria-hidden="true">
            <svg viewBox={`0 0 ${BARCODE_WIDTH} 30`} preserveAspectRatio="none" focusable="false">
              {bars.map(({ x, width }) => (
                <rect key={x} x={x} y="0" width={width} height="30" />
              ))}
            </svg>
            <span>{reference}</span>
          </div>

          {/* Liens externes (nouvel onglet, annoncé aux lecteurs d'écran). */}
          <div className="tk-links">
            {project.liveUrl && (
              <a className="tk-link tk-link--primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                {t('liveSite')} <Arrow direction="up-right" />
                <span className="sr-only"> {t('newTab')}</span>
              </a>
            )}
            {repository && (
              <a className="tk-link" href={repository} target="_blank" rel="noopener noreferrer">
                {t('sourceCode')} <Arrow direction="up-right" />
                <span className="sr-only"> {t('newTab')}</span>
              </a>
            )}
            {/* Accueil seulement : lien vers la fiche sur la page Projets.
                Le titre caché (`sr-only`) distingue les liens « Détails » les
                uns des autres pour un lecteur d'écran qui liste les liens. */}
            {!isFull && (
              <Link className="tk-link" href={`/projets#${anchor}`}>
                {t('details')} <Arrow />
                <span className="sr-only"> — {project.title}</span>
              </Link>
            )}
          </div>
        </div>
      </article>

      {/* Schéma d'architecture du projet, sous le billet (chaque projet en a un). */}
      <ArchitectureDiagram project={project} />
    </div>
  );
}
