'use client';

/**
 * @file ProjectShowcase.tsx
 * @description Page Projets : filtre par catégorie, sommaire à aperçus, grille
 * de cartes qui se désintègrent, et modale de détail.
 *
 * @architecture
 * Les fiches complètes (`ProjectDetail`) sont rendues par le **serveur** et
 * reçues ici en contenu (`detail`). Ce composant ne fait que montrer, masquer
 * et animer : le HTML initial contient donc les neuf projets — indexables, et
 * lisibles sans JavaScript par leur ancre (voir `showcase.css`).
 *
 * @remarks **L'adresse est la source de vérité de la modale.**
 * Ouvrir un projet empile une entrée d'historique et écrit `#projet-…` dans
 * l'URL. Trois bénéfices, absents de l'ancienne version :
 *  - un lien vers un projet précis se partage ;
 *  - le bouton « retour » du navigateur referme la fiche, comme l'attend un
 *    visiteur sur téléphone ;
 *  - l'état ne peut pas se désynchroniser de l'URL, puisqu'il en est déduit.
 *
 * L'état est lu par `useSyncExternalStore` : pendant l'hydratation, React rend
 * la valeur du serveur (aucune fiche ouverte), puis applique celle du
 * navigateur — sans écart d'hydratation et sans `setState` dans un effet.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ProjectCategory } from '@/lib/data/projects';
import Arrow from '@/components/ui/Arrow';
import ProjectCard, { SHATTER_DURATION_MS, type ProjectCardData, type ShatterPhase } from '@/components/project/ProjectCard';
import ProjectScene from '@/components/project/ProjectScene';
import { COLUMN_HEADING, FOCUS_RING, OVERLINE } from '@/components/ui/styles';
import { useIsClient } from '@/hooks/useClientSnapshot';
import '@/components/project/showcase.css';

/**
 * Un projet tel que préparé par la page serveur (`projets/page.tsx`) : les
 * données de la carte (héritées de `ProjectCardData`) + ce qu'il faut à la
 * modale. Tous les textes sont déjà traduits.
 */
export interface ShowcaseEntry extends ProjectCardData {
  /** Libellé traduit de la catégorie (« Application web »…). */
  category: string;
  /** Clé de catégorie, pour le filtre (la carte affiche le libellé traduit). */
  categoryKey: ProjectCategory;
  /** Description longue : c'est elle qui défile dans la colonne de gauche. */
  description: string;
  /** Captures du projet, couverture comprise et sans doublon. */
  images: string[];
  /** Produit en ligne, s'il existe. */
  liveUrl?: string;
  /** Dépôt public, s'il en existe un. */
  repository?: string;
  /** Dossier complet, rendu par le serveur. */
  detail: ReactNode;
}

/** Propriétés reçues de la page serveur. */
interface ProjectShowcaseProps {
  /** Tous les projets, dans l'ordre d'affichage. */
  entries: ShowcaseEntry[];
  /** Catégories proposées au filtre : clé stable + libellé traduit. */
  categories: { key: ProjectCategory; label: string }[];
}

/** Valeur du filtre : une catégorie précise, ou « tout » (`'all'`). */
type Filter = ProjectCategory | 'all';

/**
 * Ligne de lecture du sommaire : une carte devient « en cours » quand elle
 * traverse la bande située entre 30 % et 45 % de la hauteur de la fenêtre.
 *
 * Syntaxe `rootMargin` (haut droite bas gauche) : des marges négatives
 * rétrécissent la zone observée — on retire 30 % en haut et 55 % en bas,
 * il reste donc la bande de 30 % à 45 %.
 */
const READING_LINE = '-30% 0px -55% 0px';

/** Événement interne : `pushState` ne déclenche ni `popstate` ni `hashchange`. */
const OPEN_CHANGED = 'pj:open-changed';

/**
 * Classes d'un bouton de filtre. Son apparence suit `aria-pressed` :
 * - `true`  → bouton plein (fond encre, texte clair) : filtre actif ;
 * - `false` → bouton contour, renforcé au survol.
 * Sur grand écran (`lg:w-full`), les boutons s'empilent en colonne pleine largeur.
 */
const FILTER_BUTTON =
  'inline-flex items-center justify-between gap-3 rounded-control border px-3 py-1.5 text-[0.875rem] font-medium cursor-pointer ' +
  'transition-colors duration-(--motion-fast) lg:w-full ' +
  'aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-canvas ' +
  'aria-[pressed=false]:border-line aria-[pressed=false]:text-ink-soft aria-[pressed=false]:hover:border-line-strong aria-[pressed=false]:hover:text-ink ' +
  FOCUS_RING;

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ FICHE OUVERTE — lue dans l'adresse
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Abonnement de `useSyncExternalStore` aux changements d'adresse.
 * Trois sources possibles :
 * - `popstate`   : boutons précédent/suivant du navigateur ;
 * - `hashchange` : modification manuelle de `#…` dans la barre d'adresse ;
 * - `OPEN_CHANGED` : nos propres `pushState`/`replaceState`, qui n'émettent
 *   aucun événement natif et doivent donc être signalés à la main.
 * @returns La fonction de désabonnement.
 */
const subscribeToOpenChanges = (onChange: () => void) => {
  const events = ['popstate', 'hashchange', OPEN_CHANGED];
  for (const type of events) window.addEventListener(type, onChange);
  return () => {
    for (const type of events) window.removeEventListener(type, onChange);
  };
};

/** Ancre courante de l'URL, sans le « # » (chaîne vide s'il n'y en a pas). */
const readAnchorFromUrl = () => window.location.hash.slice(1);

/**
 * Vitrine interactive des projets : colonne latérale (filtres, compteur,
 * sommaire), grille de cartes, et modale plein écran pilotée par l'URL.
 */
export default function ProjectShowcase({ entries, categories }: ProjectShowcaseProps) {
  const t = useTranslations('projects_page');
  const tProject = useTranslations('project');
  // Faux tant que la page n'est pas hydratée : sert à activer le mode
  // JavaScript de la modale (voir `data-js` plus bas).
  const isClient = useIsClient();

  // Filtre choisi par le visiteur (mis à jour immédiatement au clic).
  const [filter, setFilter] = useState<Filter>('all');
  /** Filtre réellement appliqué à la grille : il attend la fin des animations. */
  const [appliedFilter, setAppliedFilter] = useState<Filter>('all');
  // Phase d'animation de chaque carte, par ancre : 'out' (désintégration),
  // 'in' (reconstitution). Une carte absente de l'objet est au repos ('idle').
  const [phases, setPhases] = useState<Record<string, ShatterPhase>>({});
  // Ancre de la carte « en cours de lecture », surlignée dans le sommaire.
  const [current, setCurrent] = useState<string | null>(null);

  // Références DOM : grille (pour y remonter), scène de la modale (focus,
  // défilement), dossier (pour y descendre), et minuteries d'animation.
  const gridRef = useRef<HTMLUListElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dossierRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  /** Les minuteries en cours sont annulées avant d'en poser de nouvelles. */
  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) clearTimeout(timer);
    timersRef.current = [];
  }, []);

  /**
   * `setTimeout` mémorisé : chaque minuterie est enregistrée pour pouvoir être
   * annulée en bloc (nouveau clic pendant une animation, démontage).
   */
  const later = useCallback((action: () => void, delay: number) => {
    timersRef.current.push(setTimeout(action, delay));
  }, []);

  // Au démontage du composant, toutes les minuteries en attente sont annulées
  // (la fonction renvoyée par l'effet est sa fonction de nettoyage).
  useEffect(() => clearTimers, [clearTimers]);

  /** `true` si le visiteur a demandé moins d'animations. */
  const prefersLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Fiche ouverte ──────────────────────────────────────────────────────── */
  // Ancre lue dans l'URL ; '' au serveur et à l'hydratation (aucune fiche ouverte).
  const urlAnchor = useSyncExternalStore(subscribeToOpenChanges, readAnchorFromUrl, () => '');
  // Projet correspondant à l'ancre, ou `null` si l'ancre ne désigne aucun projet.
  const openEntry = entries.find((entry) => entry.anchor === urlAnchor) ?? null;
  const isOpen = openEntry !== null;

  /**
   * Ouvre la fiche d'un projet : nouvelle entrée d'historique avec `#ancre`.
   * Le marqueur `pjModal` dans l'état d'historique permet ensuite de savoir
   * si la fermeture peut se faire par un simple « retour ».
   */
  const openProject = useCallback((anchor: string) => {
    window.history.pushState({ pjModal: anchor }, '', `#${anchor}`);
    window.dispatchEvent(new Event(OPEN_CHANGED));
  }, []);

  /**
   * Ferme la fiche. Deux cas :
   * - ouverte par nous (marqueur présent) → `history.back()` ;
   * - arrivée directe par un lien partagé (pas d'entrée à dépiler) → on
   *   efface l'ancre sur place, sans quitter la page.
   */
  const closeProject = useCallback(() => {
    // L'ouverture a empilé une entrée : revenir en arrière la retire, et le
    // bouton « retour » du navigateur ferme donc la fiche de la même façon.
    if (window.history.state?.pjModal) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.dispatchEvent(new Event(OPEN_CHANGED));
  }, []);

  /** Clic sur une carte : elle se désintègre, puis la fiche s'ouvre. */
  const requestOpen = useCallback(
    (anchor: string) => {
      // Moins d'animations demandé : ouverture directe, sans désintégration.
      if (prefersLessMotion()) {
        openProject(anchor);
        return;
      }

      // Annule une animation précédente éventuellement en cours, puis lance
      // la désintégration de la seule carte cliquée.
      clearTimers();
      setPhases({ [anchor]: 'out' });
      // La fiche s'ouvre juste avant la fin du vol : l'enchaînement est continu.
      later(() => {
        openProject(anchor);
        setPhases({});
      }, SHATTER_DURATION_MS - 80);
    },
    [clearTimers, later, openProject],
  );

  /* ── Filtre ─────────────────────────────────────────────────────────────── */
  /** Vrai si le projet passe le filtre donné (« tout » laisse tout passer). */
  const matches = (entry: ShowcaseEntry, value: Filter) => value === 'all' || entry.categoryKey === value;
  // Projets du filtre CHOISI : alimentent le compteur et le sommaire, qui
  // réagissent instantanément au clic.
  const shown = entries.filter((entry) => matches(entry, filter));
  // Projets du filtre APPLIQUÉ : ceux réellement visibles dans la grille
  // (décalé le temps des animations) ; ils servent aussi à la navigation
  // précédent/suivant de la modale.
  const displayed = entries.filter((entry) => matches(entry, appliedFilter));
  /** Nombre de projets d'une catégorie, affiché dans son bouton de filtre. */
  const countOf = (key: Filter) => entries.filter((entry) => matches(entry, key)).length;

  /** Change de filtre, avec animation de sortie puis d'entrée des cartes. */
  const applyFilter = (next: Filter) => {
    // Clic sur le filtre déjà actif : rien à faire.
    if (next === filter) return;

    setFilter(next);
    clearTimers();

    // Sans animation : la grille change immédiatement.
    if (prefersLessMotion()) {
      setAppliedFilter(next);
      setPhases({});
      return;
    }

    // Trois temps : les cartes qui sortent se désintègrent, la grille change,
    // puis les cartes qui arrivent se reconstituent.
    // Temps 1 — cartes visibles qui ne passent pas le nouveau filtre : 'out'.
    const leaving = displayed.filter((entry) => !matches(entry, next));
    setPhases(Object.fromEntries(leaving.map((entry) => [entry.anchor, 'out' as ShatterPhase])));

    // Temps 2 — une fois les sorties terminées (ou tout de suite s'il n'y en
    // a pas), on applique le filtre et on marque les nouvelles cartes 'in'.
    later(() => {
      // Cartes qui passent le nouveau filtre mais n'étaient pas affichées.
      const arriving = entries.filter((entry) => matches(entry, next) && !matches(entry, appliedFilter));
      setAppliedFilter(next);
      setPhases(Object.fromEntries(arriving.map((entry) => [entry.anchor, 'in' as ShatterPhase])));
      // Temps 3 — fin de la reconstitution : toutes les cartes au repos.
      later(() => setPhases({}), SHATTER_DURATION_MS);
    }, leaving.length > 0 ? SHATTER_DURATION_MS : 0);

    // Si le haut de la grille est déjà passé, on y revient : sinon le visiteur
    // reste au milieu d'une liste qui vient de changer sous ses yeux.
    const grid = gridRef.current;
    if (grid && grid.getBoundingClientRect().top < 0) {
      grid.scrollIntoView({ block: 'start', behavior: prefersLessMotion() ? 'auto' : 'smooth' });
    }
  };

  /* ── Sommaire : la carte en cours de lecture est signalée ─────────────────
     La grille a deux colonnes : deux cartes traversent donc la ligne de lecture
     en même temps. On retient toujours la première dans l'ordre de la page,
     sans quoi le sommaire désignait l'une ou l'autre selon l'ordre d'arrivée
     des observations. */
  useEffect(() => {
    // Ancres des cartes actuellement dans la bande de lecture.
    const crossing = new Set<string>();
    // Ordre des cartes dans la page, pour départager deux cartes simultanées.
    const order = entries.map((entry) => entry.anchor);

    // L'IntersectionObserver prévient quand un élément entre dans la zone
    // observée ou en sort, sans écouter le défilement à chaque pixel.
    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          // L'`id` de la cellule vaut « carte-<ancre> » : on retrouve l'ancre.
          const anchor = record.target.id.replace('carte-', '');
          if (record.isIntersecting) crossing.add(anchor);
          else crossing.delete(anchor);
        }
        const first = order.find((anchor) => crossing.has(anchor));
        if (first) setCurrent(first);
      },
      { rootMargin: READING_LINE },
    );

    // Chaque cellule de la grille est observée. Les cartes masquées par le
    // filtre (`hidden`) n'ont pas de surface et ne sont jamais signalées.
    for (const entry of entries) {
      const element = document.getElementById(`carte-${entry.anchor}`);
      if (element) observer.observe(element);
    }
    // Nettoyage : l'observateur est détruit puis recréé quand le filtre change.
    return () => observer.disconnect();
  }, [entries, appliedFilter]);

  /* ═══════════════════════════════════════════════════════════════════════
     ▌ MODALE — défilement, focus et clavier
     ═══════════════════════════════════════════════════════════════════════ */

  /* ── Passage d'un projet à l'autre, sans repasser par la grille ───────────
     Les voisins sont ceux de la grille telle qu'elle est filtrée : la modale
     parcourt exactement ce que le visiteur voit.

     `replaceState` et non `pushState` : l'ouverture a déjà empilé une entrée
     d'historique, et une seule pression sur « retour » doit toujours refermer
     la modale — pas rejouer un à un les projets consultés. */
  // Rang du projet ouvert dans la grille filtrée (-1 si aucun / hors filtre).
  const position = openEntry ? displayed.findIndex((entry) => entry.anchor === openEntry.anchor) : -1;
  // Voisins ; `null` aux extrémités (le bouton correspondant est désactivé).
  const previousEntry = position > 0 ? displayed[position - 1] : null;
  const nextEntry = position >= 0 && position < displayed.length - 1 ? displayed[position + 1] : null;

  /** Remplace le projet affiché dans la modale par `entry` (si non nul). */
  const goToProject = useCallback((entry: ShowcaseEntry | null) => {
    if (!entry) return;
    window.history.replaceState({ pjModal: entry.anchor }, '', `#${entry.anchor}`);
    window.dispatchEvent(new Event(OPEN_CHANGED));
  }, []);

  /** Fait défiler la modale jusqu'au dossier, sous la scène. */
  const showDossier = () => {
    dossierRef.current?.scrollIntoView({ block: 'start', behavior: prefersLessMotion() ? 'auto' : 'smooth' });
  };

  /* Défilement de la page verrouillé, largeur de barre compensée. */
  useEffect(() => {
    if (!isOpen) return;

    const { body, documentElement } = document;
    // Largeur de la barre de défilement = largeur de la fenêtre moins la
    // largeur utile du document (0 sur mobile, ~15 px sur ordinateur).
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
    // Valeurs d'origine, restaurées telles quelles à la fermeture.
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;

    // En masquant le défilement, la barre disparaît et la page s'élargirait
    // d'autant, faisant « sauter » le contenu vers la droite. Une marge
    // intérieure de même largeur compense exactement ce décalage.
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  }, [isOpen]);

  /* Focus déplacé dans la modale, puis rendu à la carte à la fermeture.
     L'effet ne dépend que de l'ouverture, et non du projet affiché : sans
     cela, passer au projet suivant reprendrait le focus au bouton « suivant »
     à chaque pression, et il faudrait le retrouver à la tabulation. */
  useEffect(() => {
    if (!isOpen) return;

    // Élément qui avait le focus avant l'ouverture (la carte cliquée, en
    // général) : il le récupère à la fermeture.
    const previouslyFocused = document.activeElement as HTMLElement | null;
    // La scène a `tabIndex={-1}` : elle peut recevoir le focus par script.
    stageRef.current?.focus({ preventScroll: true });

    return () => previouslyFocused?.focus?.({ preventScroll: true });
  }, [isOpen]);

  /* Chaque projet s'ouvre à son début, même après une longue lecture du
     précédent. */
  useEffect(() => {
    if (stageRef.current) stageRef.current.scrollTop = 0;
  }, [urlAnchor]);

  /* `Échap` ferme, `Tab` tourne en boucle dans la modale. */
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeProject();
        return;
      }
      if (event.key !== 'Tab') return;

      // « Piège à focus » : liste de tout ce qui peut recevoir le focus dans
      // la modale (liens, boutons actifs, éléments tabulables).
      const focusables = stageRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      // Maj+Tab sur le premier → on boucle sur le dernier ;
      // Tab sur le dernier     → on boucle sur le premier.
      // Ainsi le focus ne s'échappe jamais vers la page masquée derrière.
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeProject]);

  /* ═══════════════════════════════════════════════════════════════════════
     ▌ RENDU
     ═══════════════════════════════════════════════════════════════════════ */

  // Boutons de filtre : « Tous » en premier, puis chaque catégorie.
  const filters: { key: Filter; label: string }[] = [{ key: 'all', label: t('filterAll') }, ...categories];
  // Nombre total de projets sur deux chiffres, pour « Fiche 03 / 09 ».
  const total = String(entries.length).padStart(2, '0');

  // Le sommaire est affiché deux fois (colonne fixe et bloc repliable mobile) :
  // il est construit une fois, puis inséré aux deux endroits.
  const index = (
    <ol className="pj-index">
      {shown.map((entry) => (
        <li key={entry.anchor}>
          {/* Vrai lien `#ancre` : fonctionne sans JavaScript, et s'ouvre dans
              un nouvel onglet avec Ctrl/Cmd/Maj+clic. */}
          <a
            href={`#${entry.anchor}`}
            className="pj-index-link"
            // Signale aux lecteurs d'écran l'entrée en cours de lecture.
            aria-current={current === entry.anchor ? 'true' : undefined}
            onClick={(event) => {
              // Clic modifié (nouvel onglet, nouvelle fenêtre) : on laisse
              // faire le navigateur.
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              // Clic simple : animation de la carte puis ouverture de la fiche.
              event.preventDefault();
              requestOpen(entry.anchor);
            }}
          >
            <span className="pj-index-num">{entry.number}</span>
            {/* Miniature de 44 px. `alt=""` : décorative, le titre suit. */}
            <span className="pj-index-thumb">
              <Image src={entry.cover} alt="" fill sizes="44px" />
            </span>
            <span className="pj-index-title">{entry.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      {/* Mise en page : colonne latérale de 16rem + grille, dès `lg`. */}
      <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
        {/* Colonne latérale collante. Sa hauteur est limitée à celle de
            l'écran (moins la navigation) et elle défile seule si le sommaire
            est plus long. */}
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:self-start lg:overflow-y-auto lg:pb-4">
          {/* Groupe de boutons de filtre, nommé par son titre visible. */}
          <div role="group" aria-labelledby="catalog-filters">
            <p id="catalog-filters" className={OVERLINE}>{t('filtersLabel')}</p>
            <div className="mt-3 flex flex-wrap gap-2 lg:grid lg:gap-1.5">
              {filters.map(({ key, label }) => (
                // Bouton bascule : `aria-pressed` indique le filtre actif.
                <button key={key} type="button" aria-pressed={filter === key} onClick={() => applyFilter(key)} className={FILTER_BUTTON}>
                  <span>{label}</span>
                  {/* Nombre de projets de la catégorie. */}
                  <span className="text-caption tabular-nums">{countOf(key)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Le compteur est annoncé à chaque changement de filtre. */}
          <p aria-live="polite" className="mt-4 text-caption font-semibold text-ink-muted">
            {t('shown', { count: shown.length })}
          </p>

          {/* Sommaire : colonne fixe sur grand écran, repliable sur mobile. */}
          <nav aria-label={t('indexLabel')} className="mt-8 hidden lg:block">
            <p className={COLUMN_HEADING}>{t('index')}</p>
            {index}
          </nav>
          <details className="group/index mt-6 rounded-control border border-line px-4 py-2 lg:hidden">
            <summary
              className={`flex cursor-pointer list-none items-center justify-between gap-3 py-1 text-[0.9375rem] font-semibold text-ink
                          [&::-webkit-details-marker]:hidden ${FOCUS_RING}`}
            >
              {t('index')} ({shown.length})
              <Arrow direction="down" className="text-ink-muted transition-transform duration-(--motion-fast) group-open/index:rotate-180" />
            </summary>
            <nav aria-label={t('indexLabel')}>{index}</nav>
          </details>
        </aside>

        {/* Grille des cartes. TOUTES les cartes restent dans le DOM ; le
            filtre se contente de masquer celles qui ne passent pas. */}
        <ul ref={gridRef} className="pj-grid" aria-label={t('overline')}>
          {entries.map((entry, position) => {
            const isDisplayed = matches(entry, appliedFilter);
            // Phase d'animation de la carte ; 'idle' par défaut.
            const phase = phases[entry.anchor] ?? 'idle';

            return (
              <li
                key={entry.anchor}
                id={`carte-${entry.anchor}`}
                className="pj-cell"
                /* Une carte qui se désintègre reste affichée le temps du vol. */
                hidden={!isDisplayed && phase === 'idle'}
                // Attribut lu par showcase.css pour déclencher l'animation.
                data-phase={phase === 'idle' ? undefined : phase}
                // Durée transmise au CSS : une seule source de vérité, la
                // constante JS, pour le CSS et pour les minuteries.
                style={{ '--pj-shatter-duration': `${SHATTER_DURATION_MS}ms` } as React.CSSProperties}
              >
                <ProjectCard
                  anchor={entry.anchor}
                  number={entry.number}
                  title={entry.title}
                  category={entry.category}
                  year={entry.year}
                  cover={entry.cover}
                  summary={entry.summary}
                  techStack={entry.techStack}
                  isLive={entry.isLive}
                  phase={phase}
                  onOpen={requestOpen}
                  // Rang de la carte : les deux premières chargent leur image
                  // en priorité (elles sont visibles dès l'arrivée).
                  index={position}
                />
              </li>
            );
          })}
        </ul>
      </div>

      {/* ── Modale plein écran ─────────────────────────────────────────────
          Deux temps : la scène (une hauteur d'écran), puis le dossier complet.
          `data-js` neutralise le repli sans JavaScript (règles `:target`). */}
      {/* `data-open` : présent quand une fiche est ouverte (affiche la modale). */}
      <div className="pj-modal" data-js={isClient ? '' : undefined} data-open={isOpen ? '' : undefined}>
        {/* Voile sombre derrière la modale. */}
        <div className="pj-veil" aria-hidden="true" />

        {/* La scène : conteneur défilant du dialogue, nommé par le titre du
            projet. `tabIndex={-1}` la rend focalisable par script uniquement. */}
        <div
          ref={stageRef}
          className="pj-stage"
          role="dialog"
          aria-modal="true"
          aria-label={openEntry ? openEntry.title : undefined}
          tabIndex={-1}
        >
          {/* Barre d'identité : collante, elle ne quitte jamais l'écran. */}
          <header className="pj-stage-head">
            {/* À gauche : « Fiche 03 / 09 », titre, tampon « En production ». */}
            <div className="pj-stage-id">
              <p className="pj-stage-number">
                {openEntry ? t('sheetNumber', { number: openEntry.number, total }) : t('overline')}
              </p>
              {openEntry && <p className="pj-stage-title">{openEntry.title}</p>}
              {openEntry?.isLive && <span className="pj-stage-stamp">{tProject('inProduction')}</span>}
            </div>

            {/* À droite : liens externes, navigation entre projets, fermeture. */}
            <div className="pj-stage-tools">
              {/* Lien vers le site en ligne, s'il existe. */}
              {openEntry?.liveUrl && (
                <a className="pj-stage-link pj-stage-link--primary" href={openEntry.liveUrl} target="_blank" rel="noopener noreferrer">
                  {tProject('liveSite')} <Arrow direction="up-right" />
                  <span className="sr-only"> {tProject('newTab')}</span>
                </a>
              )}
              {/* Lien vers le dépôt de code, s'il est public. */}
              {openEntry?.repository && (
                <a className="pj-stage-link" href={openEntry.repository} target="_blank" rel="noopener noreferrer">
                  {tProject('sourceCode')} <Arrow direction="up-right" />
                  <span className="sr-only"> {tProject('newTab')}</span>
                </a>
              )}

              {/* Flèches ‹ › : seulement s'il y a au moins deux projets visibles. */}
              {isOpen && displayed.length > 1 && (
                <div className="pj-stage-steps">
                  <button
                    type="button"
                    className="pj-stage-step"
                    onClick={() => goToProject(previousEntry)}
                    disabled={!previousEntry}
                    aria-label={t('previousProject')}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="pj-stage-step"
                    onClick={() => goToProject(nextEntry)}
                    disabled={!nextEntry}
                    aria-label={t('nextProject')}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button type="button" className="pj-close" onClick={closeProject} aria-label={t('closeDetails')}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Écran 1 — la scène, montée pour le seul projet ouvert : aucune
              capture d'un projet fermé n'est téléchargée. La clé la remonte à
              neuf quand on passe au projet suivant, si bien que les entrées
              rejouent et que le carrousel repart de la première capture. */}
          {openEntry && (
            <div className="pj-stage-screen">
              <ProjectScene
                key={openEntry.anchor}
                title={openEntry.title}
                description={openEntry.description}
                images={openEntry.images}
                techStack={openEntry.techStack}
              />
              {/* « Lire le dossier ↓ » : descend jusqu'à l'écran 2. */}
              <button type="button" className="pj-stage-more" onClick={showDossier}>
                {t('readDossier')} <Arrow direction="down" />
              </button>
            </div>
          )}

          {/* Écran 2 — le dossier complet, rendu par le serveur.
              Un dossier fermé est masqué par une CLASSE, et non par l'attribut
              `hidden` : Chrome applique ce dernier avec une priorité qu'aucune
              règle d'auteur ne peut lever, pas même en `!important`, ce qui
              rendait le repli `:target` (sans JavaScript) inopérant. Dans les
              deux cas, `display: none` retire bien le dossier de l'arbre
              d'accessibilité. */}
          <div className="pj-stage-dossier" ref={dossierRef}>
            {openEntry && <p className="pj-dossier-eyebrow">{t('dossierTitle')}</p>}
            {/* Les dossiers de TOUS les projets sont dans le DOM (texte
                indexable) ; seul celui du projet ouvert est visible. Son `id`
                est l'ancre : c'est la cible `:target` du repli sans JS. */}
            {entries.map((entry) => (
              <div
                key={entry.anchor}
                id={entry.anchor}
                className={`pj-detail-wrap${entry.anchor === openEntry?.anchor ? '' : ' pj-detail-wrap--closed'}`}
              >
                {entry.detail}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
