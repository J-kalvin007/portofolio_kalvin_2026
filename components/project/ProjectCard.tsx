'use client';

/**
 * @file ProjectCard.tsx
 * @description Carte d'un projet sur la page Projets, avec sa désintégration.
 *
 * @architecture
 * La carte est un **lien** vers l'ancre de sa fiche (`#projet-…`). Sans
 * JavaScript, le clic révèle donc la fiche complète (voir `showcase.css`) ;
 * avec JavaScript, `ProjectShowcase` intercepte le clic, joue la
 * désintégration, puis ouvre la modale. Un seul élément interactif par carte :
 * un seul arrêt de tabulation, un seul nom accessible.
 *
 * @animation
 * L'effet reprend celui d'avant la refonte — la carte éclate en fragments qui
 * s'envolent — avec deux différences :
 *  1. les fragments portent **la capture du projet**, découpée en 24 tuiles :
 *     c'est la carte elle-même qui se brise, au lieu d'une pluie de carrés
 *     colorés posée par-dessus ;
 *  2. tout est en CSS (`showcase.css`), piloté par un seul attribut
 *     `data-phase`. Aucune image n'est calculée en JavaScript, et la
 *     préférence « mouvement réduit » désactive l'effet entièrement.
 *
 * Les trajectoires sont tirées d'un générateur déterministe, semé par le nom du
 * projet : elles sont donc identiques d'un rendu à l'autre, et deux cartes
 * voisines n'éclatent jamais de la même façon.
 */

import { useMemo } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import Arrow from '@/components/ui/Arrow';
import TechIcon from '@/components/ui/TechIcon';
import { TECH_ICONS } from '@/components/ui/tech-icons';

/**
 * Découpe de la carte en fragments : 6 × 4 = 24 tuiles.
 *
 * Volontairement grossière : des tuiles larges laissent reconnaître l'image
 * pendant tout le vol, là où un grain fin se lit comme une simple poussière.
 */
const SHATTER_COLS = 6;
const SHATTER_ROWS = 4;

/**
 * Durée d'une phase de désintégration.
 *
 * Valeur unique, déclarée ici et transmise au CSS par la variable
 * `--pj-shatter-duration` : les minuteries de `ProjectShowcase` et les
 * animations de `showcase.css` ne peuvent pas se désynchroniser.
 */
export const SHATTER_DURATION_MS = 520;

/** Nombre maximal de logos affichés avant le compteur « +N ». */
const MAX_VISIBLE_TECHS = 5;

/**
 * État d'animation d'une carte :
 * - `'idle'` : au repos, aucun fragment dans le DOM ;
 * - `'out'`  : la carte se désintègre (fragments qui s'envolent) ;
 * - `'in'`   : la carte se reconstitue (même vol, joué à l'envers).
 */
export type ShatterPhase = 'idle' | 'out' | 'in';

/** Données affichées par une carte, préparées et traduites par le serveur. */
export interface ProjectCardData {
  /** Ancre de la fiche complète (`projet-atelier`). */
  anchor: string;
  /** Numéro affiché sur le visuel (« 01 »). */
  number: string;
  /** Nom du projet. */
  title: string;
  /** Catégorie déjà traduite. */
  category: string;
  /** Année de réalisation, si connue. */
  year?: string;
  /** Chemin de l'image de couverture (dans /public). */
  cover: string;
  /** Description courte, deux lignes au plus à l'écran. */
  summary: string;
  /** Noms des technologies utilisées (« Next.js », « Django »…). */
  techStack: string[];
  /** Le produit tourne en ligne : il reçoit le tampon « En production ». */
  isLive: boolean;
}

/** Propriétés de la carte : ses données + son pilotage par le parent. */
interface ProjectCardProps extends ProjectCardData {
  /** Phase d'animation imposée par `ProjectShowcase`. */
  phase: ShatterPhase;
  /** Ouverture demandée (clic ou clavier) : le parent décide de la suite. */
  onOpen: (anchor: string) => void;
  /** Position dans la grille : n'influence que la priorité de chargement. */
  index: number;
}

/**
 * Suite pseudo-aléatoire déterministe, semée par une chaîne : la même carte
 * éclate toujours de la même façon, sans jamais dépendre de `Math.random`
 * (qui différerait entre le rendu serveur et le navigateur).
 */
function seededRandom(seed: string) {
  // 1. Transforme la chaîne en un nombre de départ (hachage simple « × 31 »,
  //    le même principe que `String.hashCode` en Java). 2147483647 = 2³¹ − 1,
  //    un nombre premier qui borne l'état.
  let state = 0;
  for (let i = 0; i < seed.length; i++) state = (state * 31 + seed.charCodeAt(i)) % 2147483647;

  // 2. Générateur congruentiel linéaire : chaque appel calcule l'état suivant
  //    à partir du précédent, et le ramène dans l'intervalle [0, 1[.
  return () => {
    state = (state * 1103515245 + 12345) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Carte d'un projet : visuel (numéro, puces catégorie/année/en production),
 * titre, résumé, logos des technologies et invitation « Voir le détail ».
 *
 * Pendant une phase animée, une couche de fragments est superposée à la
 * carte ; le CSS masque alors la carte et fait voler les fragments.
 */
export default function ProjectCard({
  anchor,
  number,
  title,
  category,
  year,
  cover,
  summary,
  techStack,
  isLive,
  phase,
  onOpen,
  index,
}: ProjectCardProps) {
  const t = useTranslations('project');

  /* ── Fragments : calculés une fois par carte, jamais pendant l'animation ── */
  const pieces = useMemo(() => {
    const random = seededRandom(anchor);

    return Array.from({ length: SHATTER_COLS * SHATTER_ROWS }, (_, id) => {
      // Position de la tuile dans la grille 6 × 4, déduite de son numéro.
      const col = id % SHATTER_COLS;
      const row = Math.floor(id / SHATTER_COLS);

      // Envol vers le haut, avec une dérive latérale qui suit la colonne :
      // les fragments s'écartent du centre au lieu de partir dans tous les sens.
      // `drift` va de -1 (colonne de gauche) à +1 (colonne de droite).
      const drift = (col / (SHATTER_COLS - 1) - 0.5) * 2;

      return {
        id,
        col,
        row,
        // Déplacement horizontal : jusqu'à ±90 px selon la colonne, ±30 px de hasard.
        dx: `${Math.round(drift * 90 + (random() - 0.5) * 60)}px`,
        // Déplacement vertical : vers le haut (négatif), de 40 à 190 px.
        dy: `${-Math.round(40 + random() * 150)}px`,
        // Rotation : entre -110° et +110°.
        rot: `${Math.round((random() - 0.5) * 220)}deg`,
        // La vague part du bas : les dernières lignes s'envolent en premier.
        delay: `${((SHATTER_ROWS - 1 - row) * 0.045 + random() * 0.06).toFixed(3)}s`,
      };
    });
  }, [anchor]);

  // Logos affichés : seulement les technologies qui ont une icône connue,
  // et 5 au maximum.
  const visibleTechs = techStack.filter((tech) => tech in TECH_ICONS).slice(0, MAX_VISIBLE_TECHS);
  // Le reste (au-delà de 5, ou sans icône) est résumé par « +N ».
  const hiddenTechCount = techStack.length - visibleTechs.length;

  return (
    <>
      {/* Fragments : présents seulement pendant une phase animée. */}
      {phase !== 'idle' && (
        <div
          className="pj-shatter"
          aria-hidden="true"
          style={
            {
              '--cols': SHATTER_COLS,
              '--rows': SHATTER_ROWS,
              // Les fragments sont peints avec la capture du projet.
              '--pj-image': `url("${cover}")`,
            } as React.CSSProperties
          }
        >
          {/* Chaque fragment reçoit sa position (col/row) — le CSS en déduit
              la portion de l'image à afficher — et sa trajectoire. */}
          {pieces.map(({ id, col, row, dx, dy, rot, delay }) => (
            <div
              key={id}
              className="pj-piece"
              style={
                {
                  '--col': col,
                  '--row': row,
                  '--dx': dx,
                  '--dy': dy,
                  '--rot': rot,
                  animationDelay: delay,
                } as React.CSSProperties
              }
            />
          ))}
          {/* Ligne de balayage lumineuse, uniquement à la désintégration. */}
          {phase === 'out' && <div className="pj-scan" />}
        </div>
      )}

      <a
        href={`#${anchor}`}
        className="pj-card"
        onClick={(event) => {
          // Le lien reste vrai (clic milieu, « ouvrir dans un onglet », sans
          // JavaScript) ; seul le clic simple est repris par la modale.
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
          event.preventDefault();
          onOpen(anchor);
        }}
      >
        {/* Zone visuelle : capture, numéro et puces. */}
        <div className="pj-card-media">
          <Image
            src={cover}
            // Décorative : le titre de la carte suffit à la nommer.
            alt=""
            fill
            // Largeur affichée selon l'écran : pleine largeur sur mobile,
            // ~45 % sur tablette (2 colonnes), 30rem au plus sur ordinateur.
            sizes="(max-width: 40rem) 100vw, (max-width: 64rem) 45vw, 30rem"
            /* Les deux premières cartes sont visibles d'emblée : elles ne sont
               pas différées, les suivantes le sont. */
            priority={index < 2}
          />
          <p className="pj-card-number" aria-hidden="true">{number}</p>
          {/* Puces : catégorie, année (si connue), « En production » (si en ligne). */}
          <ul className="pj-card-chips">
            <li className="pj-card-chip">{category}</li>
            {year && <li className="pj-card-chip">{year}</li>}
            {isLive && <li className="pj-card-chip pj-card-chip--live">{t('inProduction')}</li>}
          </ul>
        </div>

        <div className="pj-card-body">
          <h3 className="pj-card-title">{title}</h3>
          <p className="pj-card-text">{summary}</p>

          {/* Rangée de logos des technologies. */}
          {visibleTechs.length > 0 && (
            <ul className="pj-card-stack" aria-label={t('technologies')}>
              {visibleTechs.map((tech) => (
                // `title` : nom de la technologie en infobulle au survol.
                <li key={tech} title={tech}>
                  <TechIcon name={tech} />
                </li>
              ))}
              {hiddenTechCount > 0 && (
                <li className="pj-card-stack-more" aria-hidden="true">+{hiddenTechCount}</li>
              )}
            </ul>
          )}

          {/* Invitation visuelle ; c'est la carte entière qui est cliquable. */}
          <p className="pj-card-cta">
            {t('details')}
            <Arrow />
          </p>
        </div>
      </a>
    </>
  );
}
