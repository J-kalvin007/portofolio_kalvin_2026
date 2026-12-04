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
 */

import { useMessages, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PROJECTS, projectAnchor, repositoryUrl, type Project } from '@/lib/data/projects';
import { padNumber } from '@/lib/format';
import ArchitectureDiagram from '@/components/architecture/ArchitectureDiagram';
import Arrow from '@/components/ui/Arrow';
import TechIcon from '@/components/ui/TechIcon';
import TicketGallery from './TicketGallery';
import '@/components/ui/receipt.css';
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

/**
 * Billet d'un projet, en deux parties côte à côte comme un vrai billet :
 * - le **corps** (`tk-main`) : galerie, méta, titre, descriptions, stack ;
 * - la **souche** (`tk-stub`) : numéro « Fiche n° 03/09 », tampon « En
 *   production », liens (site, code, détail).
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

  return (
    // En variante complète, l'enveloppe porte l'ancre du projet (cible des
    // liens `/projets#projet-…`).
    <div className="tk-entry" id={isFull ? anchor : undefined}>
      {/* <article> : contenu autonome, nommé par son titre. */}
      <article className={isFull ? 'tk tk--full' : 'tk'} aria-labelledby={headingId}>
        <div className="tk-main">
          {/* Visuel : couverture seule (accueil) ou couverture + vignettes (fiche). */}
          <TicketGallery title={project.title} cover={project.coverImage} images={project.images} variant={isFull ? 'full' : 'cover'} />

          <div className="tk-body">
            <p className="tk-meta">{meta}</p>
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

            {/* Chaque technologie est précédée de son logo, comme dans le relevé
                de compétences et sur les cartes de la page Projets. Le logo est
                décoratif : le nom reste écrit juste à côté, et c'est lui que
                lisent les technologies d'assistance.

                Les points médians qui séparaient les noms disparaissent : le
                logo joue désormais ce rôle, et cumuler les deux hachait la
                ligne. Une technologie sans tracé n'affiche rien (`TechIcon`
                rend `null`) — la liste reste alignée, sans trou. */}
            {/* Fiche : étiquettes séparées. Accueil : une seule ligne de reçu
                « Stack ……… logos + noms ». */}
            {isFull ? (
              <>
                <p id={stackId} className="tk-label">{t('technologies')}</p>
                <ul className="tk-tags" aria-labelledby={stackId}>
                  {project.techStack.map((tech) => (
                    <li key={tech}>
                      <TechIcon name={tech} className="tk-tag-icon" />
                      {tech}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <dl className="rc-lines rc-lines--wrap tk-lines">
                <div className="rc-line">
                  <dt>{t('stack')}</dt>
                  <dd>
                    <ul className="tk-stack">
                      {project.techStack.map((tech) => (
                        <li key={tech}>
                          <TechIcon name={tech} className="tk-stack-icon" />
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </div>

        {/* Souche : numéro du billet et actions */}
        <div className="tk-stub">
          <div className="grid justify-items-start gap-3">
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
          {/* Liens externes (nouvel onglet, annoncé aux lecteurs d'écran). */}
          <div className="tk-links">
            {project.liveUrl && (
              <a className="tk-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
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
