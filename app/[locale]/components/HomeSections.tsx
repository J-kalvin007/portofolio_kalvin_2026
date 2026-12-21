/**
 * @file HomeSections.tsx
 * @description Sections de la page d'accueil (direction « Reçu »).
 *
 * @architecture
 * Composants **serveur** : le HTML complet est produit au build. Les seuls
 * îlots client sont l'heure locale du reçu, les galeries et l'animation des
 * schémas. Toutes les couleurs, tailles et espacements viennent des rôles du
 * système de design (`app/design-system.css`) ; la police est Poppins.
 *
 * Ordre de lecture, pensé pour trois lecteurs :
 *  1. Hero + reçu          — recruteur : l'essentiel en 10 secondes
 *  2. Projets + schémas    — client (1 min) puis développeur (5 min)
 *  3. Relevé de compétences — mots-clés, adossés aux projets réels
 *  4. Parcours             — expérience et formation
 */

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { FEATURED_PROJECTS, PROJECTS, TECH_USAGE } from '@/lib/data/projects';
import { SKILLS, type SkillCategory } from '@/lib/data/skills';
import { CV_PATH } from '@/lib/site';

/** Projets dont le produit tourne réellement, à une adresse publique. */
const LIVE_COUNT = PROJECTS.filter((project) => project.liveUrl).length;
import { padNumber } from '@/lib/format';
import ProjectTicket from '@/components/project/ProjectTicket';
import Arrow from '@/components/ui/Arrow';
import Picto, { type PictoName } from '@/components/ui/Picto';
import SectionHead from '@/components/ui/SectionHead';
import TechIcon from '@/components/ui/TechIcon';
import { BUTTON_PRIMARY, COLUMN_HEADING, CONTAINER, LINK_SECONDARY, OVERLINE } from '@/components/ui/styles';
import ProfileReceipt from './ProfileReceipt';

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ 1. HERO — le titre et le reçu du profil
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Section d'ouverture : sur-titre, titre `<h1>` (le seul de la page),
 * accroche, deux actions (voir les projets / télécharger le CV) et, à droite
 * sur grand écran, le reçu du profil.
 *
 * `useTranslations` fonctionne ici bien que le composant soit serveur :
 * next-intl le permet dans les composants serveur **synchrones** (non `async`).
 */
export function HeroSection() {
  // Textes de l'espace de noms « home » (messages/fr.json, messages/en.json).
  const t = useTranslations('home');

  // Le haut du hero réserve la hauteur de la barre de navigation fixe (4 rem).
  return (
    // `aria-labelledby` relie la section à son titre : les lecteurs d'écran
    // l'annoncent comme une région nommée, navigable au clavier.
    <section aria-labelledby="home-title" className="relative isolate overflow-x-clip border-b border-line">
      {/* `overflow-x-clip` : la lueur derrière le reçu déborde de sa colonne ;
          coupée par la section, elle ne peut jamais élargir la page. */}
      {/* Monogramme monumental de la charte, en filigrane derrière le reçu.
          Calque coupé à la section : aucun défilement horizontal possible. */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <span className="kt-watermark" />
      </div>
      {/* Grille : une colonne sur mobile ; dès `lg`, texte (1,3 part) et reçu
          (0,9 part) côte à côte. `pt-28` compense la barre de navigation fixe. */}
      <div className={`${CONTAINER} grid items-center gap-12 pb-16 pt-28 sm:pt-32 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)] lg:gap-16`}>
        {/* Colonne texte. */}
        <div className="grid gap-6">
          <p className={OVERLINE}>{t('overline')}</p>
          {/* `text-balance` répartit les mots équitablement entre les lignes
              du titre, pour éviter un mot orphelin sur la dernière. */}
          {/* Le mot clé du titre (`<accent>` dans les traductions) passe en
              Bodoni Moda italique, la police d'accent de la charte. */}
          <h1 id="home-title" className="text-title font-bold text-balance text-ink">
            {t.rich('title', { accent: (chunks) => <em className="hm-accent">{chunks}</em> })}
          </h1>
          {/* `max-w-[46ch]` : environ 46 caractères par ligne, longueur
              confortable pour la lecture. */}
          <p className="max-w-[46ch] text-lead text-pretty text-ink-soft">{t('lead')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-4">
            {/* Ancre interne vers la section Projets plus bas (#projets). */}
            <a href="#projets" className={BUTTON_PRIMARY}>
              {t('ctaProjects')} <Arrow direction="down" />
            </a>
            {/* Téléchargement direct du CV au format PDF. */}
            <a href={CV_PATH} download className={LINK_SECONDARY}>{t('ctaCv')}</a>
          </div>

          {/* Bande de preuves : chaque chiffre est compté dans les données
              (lib/data/projects.ts), comme le reçu à côté — jamais écrit à la main. */}
          <dl className="hm-facts" aria-label={t('facts.label')}>
            <div>
              <dt>{t('facts.projects', { count: PROJECTS.length })}</dt>
              <dd>{padNumber(PROJECTS.length)}</dd>
            </div>
            <div>
              <dt>{t('facts.live')}</dt>
              <dd>{padNumber(LIVE_COUNT)}</dd>
            </div>
            <div>
              <dt>{t('facts.techs')}</dt>
              <dd>{TECH_USAGE.size}</dd>
            </div>
            <div>
              <dt>{t('facts.base')}</dt>
              {/* Lomé est à UTC+0 toute l'année (pas d'heure d'été), comme sur le reçu. */}
              <dd className="hm-facts-text">UTC+0</dd>
            </div>
          </dl>
        </div>
        {/* Colonne droite : le reçu du profil (passe sous le texte sur mobile). */}
        <ProfileReceipt />
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ 2. PROJETS — billets et schémas d'architecture
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Section Projets de l'accueil, en deux étages :
 * 1. les projets **phares** (`featured: true`), affichés en entier sous forme
 *    de billets avec leur schéma d'architecture ;
 * 2. les **autres** projets, repliés en lignes de reçu qu'on déplie d'un clic.
 *
 * Termine par un lien vers la page Projets complète.
 */
export function ProjectsSection() {
  const t = useTranslations('home.projects');
  // Libellés génériques des projets (catégories).
  const tProject = useTranslations('project');
  // Tous les projets qui ne sont pas « phares » : ils vont dans la liste repliée.
  const others = PROJECTS.filter((project) => !project.featured);

  return (
    // `id="projets"` : cible du bouton « Voir les projets » du hero.
    <section id="projets" aria-labelledby="projects-title" className="py-section">
      <div className={CONTAINER}>
        <SectionHead id="projects-title" overline={t('overline')} title={t('title')} description={t('description')} />

        {/* Projets phares : billet + schéma, toujours visibles */}
        <ol className="grid gap-block" aria-label={t('overline')}>
          {FEATURED_PROJECTS.map((project) => (
            <li key={project.slug}>
              <ProjectTicket project={project} />
            </li>
          ))}
        </ol>

        {/* Autres projets : lignes de reçu dépliables, billet + schéma à l'intérieur */}
        <div className="mt-block">
          <h3 className="text-subheading font-bold text-ink">{t('others')}</h3>
          <p className="mt-1 text-caption text-ink-muted">{t('othersHint')}</p>
          <ul className="hm-others mt-5">
            {others.map((project) => (
              <li key={project.slug}>
                {/* <details> natif : dépliage sans JavaScript, accessible au clavier. */}
                <details className="hm-other">
                  {/* Ligne visible quand le bloc est replié, façon reçu :
                      numéro · titre · pointillés · catégorie et année · (+). */}
                  <summary>
                    {/* Numéro du projet dans la liste COMPLÈTE (et non dans
                        `others`) : il reste identique à celui de la page Projets. */}
                    <span className="hm-other-number">{padNumber(PROJECTS.indexOf(project) + 1)}</span>
                    <span className="hm-other-title">{project.title}</span>
                    {/* Pointillés décoratifs qui relient le titre à la méta. */}
                    <span className="hm-other-leader" aria-hidden="true" />
                    <span className="hm-other-meta">{tProject(`categories.${project.category}`)} · {project.year}</span>
                    {/* Signe +/− dessiné en CSS (voir home.css). */}
                    <span className="hm-other-toggle" aria-hidden="true" />
                  </summary>
                  {/* Contenu déplié : le billet complet du projet. Titre en
                      <h4>, puisqu'il est imbriqué sous le <h3> « Autres projets ». */}
                  <div className="hm-other-body">
                    <ProjectTicket project={project} headingLevel="h4" />
                  </div>
                </details>
              </li>
            ))}
          </ul>
          {/* Lien vers la page Projets, qui offre filtre et fiches détaillées. */}
          <Link href="/projets" className={`${LINK_SECONDARY} mt-8`}>
            {t('viewAll')} <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ 3. RELEVÉ DE COMPÉTENCES — adossé aux projets réels
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Relevé de compétences : une colonne par famille (frontend, backend…), et,
 * pour chaque technologie, le **nombre de projets du site qui l'utilisent**.
 *
 * Ce nombre n'est pas saisi à la main : il est compté dans `TECH_USAGE`
 * (lib/data/projects.ts) à partir de la stack déclarée par chaque projet.
 * Une compétence revendiquée est ainsi toujours adossée à des preuves.
 */
/** Pictogramme de chaque famille de compétences (sprite de la charte). */
const STACK_PICTOS: Record<SkillCategory['key'], PictoName> = {
  frontend: 'web',
  backend: 'api',
  database: 'base-de-donnees',
  devops: 'serveur',
};

export function StackSection() {
  const t = useTranslations('home.stack');

  return (
    <section id="competences" aria-labelledby="stack-title" className="border-y border-line bg-surface py-section">
      <div className={CONTAINER}>
        <SectionHead id="stack-title" overline={t('overline')} title={t('title')} description={t('description')} />
        {/* 1 colonne sur mobile, 2 dès `sm`, 4 dès `xl`. */}
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          {/* Une colonne par groupe de compétences (lib/data/skills.ts). */}
          {SKILLS.map((group) => (
            <div key={group.key}>
              {/* Pictogramme de la charte devant l'intitulé de la famille. */}
              <h3 className={`${COLUMN_HEADING} flex items-center gap-2.5`}>
                <Picto name={STACK_PICTOS[group.key]} className="text-brand-text" />
                {t(`categories.${group.key}`)}
              </h3>
              <ul className="mt-3 grid gap-2">
                {group.skills.map((skill) => {
                  // Nombre de projets utilisant cette technologie ; 0 si
                  // elle n'apparaît dans aucun (compétence hors portfolio).
                  const count = TECH_USAGE.get(skill.name) ?? 0;
                  return (
                    <li key={skill.name} className="hm-skill">
                      <span className="hm-skill-name">
                        <TechIcon name={skill.name} className="hm-skill-icon" />
                        {skill.name}
                      </span>
                      {/* Pointillés décoratifs entre le nom et le décompte. */}
                      <span className="hm-skill-leader" aria-hidden="true" />
                      {/* Décompte : couleur atténuée quand il vaut 0.
                          `t('usage', { count })` choisit le bon pluriel
                          (« 1 projet », « 3 projets ») ; à 0, la compétence
                          est rattachée à « autres travaux ». */}
                      <span className={`whitespace-nowrap tabular-nums ${count > 0 ? 'text-ink-soft' : 'text-ink-muted'} text-caption`}>
                        {t('usage', { count })}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ 4. PARCOURS
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Parcours résumé : deux colonnes, Expérience et Formation, deux lignes
 * chacune. Le détail complet se trouve sur la page À propos (lien en bas).
 */
export function CareerSection() {
  const t = useTranslations('home.career');
  // Textes des postes et diplômes, partagés avec la page À propos.
  const tExp = useTranslations('experience');

  /**
   * Assemble une ligne du parcours à partir de ses quatre clés de traduction
   * (`job1_period`, `job1_title`, `job1_subtitle`, `job1_location`…).
   * Le type littéral de `key` empêche de demander une entrée inexistante.
   */
  const entry = (key: 'job1' | 'job2' | 'edu1' | 'edu2') => ({
    key,
    period: tExp(`${key}_period`),
    title: tExp(`${key}_title`),
    // « Établissement · Ville » sur une seule ligne.
    place: `${tExp(`${key}_subtitle`)} · ${tExp(`${key}_location`)}`,
  });

  // Les deux colonnes affichées, chacune avec son titre et ses lignes.
  const columns = [
    { heading: t('experience'), items: [entry('job1'), entry('job2')] },
    { heading: t('education'), items: [entry('edu1'), entry('edu2')] },
  ];

  return (
    <section id="parcours" aria-labelledby="career-title" className="py-section">
      <div className={CONTAINER}>
        <SectionHead id="career-title" overline={t('overline')} title={t('title')} />
        <div className="grid gap-12 md:grid-cols-2">
          {columns.map((column) => (
            <div key={column.heading}>
              <h3 className={COLUMN_HEADING}>{column.heading}</h3>
              {/* Liste ordonnée (<ol>) : l'ordre chronologique a un sens.
                  `divide-y` trace un filet entre chaque ligne. */}
              <ol className="divide-y divide-line">
                {column.items.map((item) => (
                  // Dès `sm`, la période occupe une colonne fixe de 9,5rem à
                  // gauche : toutes les dates s'alignent verticalement.
                  <li key={item.key} className="grid gap-1 py-5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6">
                    <p className="text-caption font-semibold tabular-nums text-ink-muted">{item.period}</p>
                    <div>
                      <p className="text-body font-semibold text-ink">{item.title}</p>
                      <p className="text-caption text-ink-soft">{item.place}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <Link href="/propos" className={`${LINK_SECONDARY} mt-10`}>
          {t('cta')} <Arrow />
        </Link>
      </div>
    </section>
  );
}
