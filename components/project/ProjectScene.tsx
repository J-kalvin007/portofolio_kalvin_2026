'use client';

/**
 * @file ProjectScene.tsx
 * @description Premier écran de la fiche d'un projet : trois colonnes, dans
 * l'esprit de la modale d'avant la refonte.
 *
 *   ┌───────────────┬──────────────────────────┬───────────────┐
 *   │  DESCRIPTION  │        CAPTURES          │ TECHNOLOGIES  │
 *   │   pluie ↓     │   carrousel + vignettes  │   pluie ↑     │
 *   └───────────────┴──────────────────────────┴───────────────┘
 *
 * @architecture
 * Composant **client**, monté uniquement pour le projet ouvert : les neuf
 * scènes n'existent jamais en même temps, et aucune capture d'un projet fermé
 * n'est téléchargée. Le contenu, lui, vient de la fiche serveur — la scène ne
 * fait que le mettre en mouvement.
 *
 * Les deux colonnes défilent en **sens contraires**, ce qui donne sa
 * respiration à l'écran, et s'arrêtent net au survol : c'est ce qui les rend
 * lisibles, là où l'ancienne version ne s'arrêtait jamais.
 *
 * @remarks La scène est une mise en scène, pas la source. Tout ce qu'elle
 * montre — description complète, liste des technologies, captures — figure en
 * clair dans le dossier, juste en dessous, et dans le HTML de la page pour les
 * moteurs de recherche et les visiteurs sans JavaScript. Les deux pluies sont
 * donc masquées aux lecteurs d'écran.
 */

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import TechIcon from '@/components/ui/TechIcon';
import { TECH_ICONS } from '@/components/ui/tech-icons';
import ProjectCarousel from './ProjectCarousel';
import RainColumn from './RainColumn';
import './scene.css';

/**
 * Longueur d'un bloc de la colonne de description, en mots.
 *
 * Un bloc doit se lire d'un coup d'œil pendant qu'il passe : une douzaine de
 * mots, soit deux à trois lignes dans cette largeur.
 */
const WORDS_PER_CHUNK = 12;

/** Vitesse des deux colonnes : temps accordé à un élément, en secondes. */
// Colonne de gauche : un bloc de texte demande plus de temps de lecture…
const SECONDS_PER_CHUNK = 5.2;
// …que la colonne de droite, où chaque élément n'est qu'un logo et un nom.
const SECONDS_PER_TECH = 3.6;

/**
 * Taille du texte de la colonne de gauche, selon la longueur de la
 * description.
 *
 * Les descriptions vont de vingt à deux cents mots. À taille fixe, les plus
 * courtes laissaient la colonne à moitié vide et se répétaient trois fois dans
 * la hauteur ; les plus longues s'y entassaient. Le texte grandit donc quand il
 * y en a peu.
 */
function textSize(chunkCount: number): string {
  // ≤ 3 blocs (≈ 36 mots au plus) : 20 px.
  if (chunkCount <= 3) return '1.25rem';
  // ≤ 6 blocs (≈ 72 mots au plus) : 17 px.
  if (chunkCount <= 6) return '1.0625rem';
  // Au-delà : 15 px.
  return '0.9375rem';
}

/** Propriétés de la scène, transmises par `ProjectShowcase`. */
interface ProjectSceneProps {
  /** Nom du projet (libellés accessibles du carrousel). */
  title: string;
  /** Description longue du projet, telle qu'elle défile à gauche. */
  description: string;
  /** Captures, couverture comprise et sans doublon. */
  images: string[];
  /** Technologies du projet, qui défilent à droite. */
  techStack: string[];
}

/**
 * Découpe un texte en blocs de lecture d'une longueur régulière.
 * Exemple avec 12 mots par bloc : un texte de 30 mots donne 3 blocs
 * (12 + 12 + 6 mots).
 */
function splitIntoChunks(text: string, wordsPerChunk: number): string[] {
  // Découpe sur tout blanc (espaces, retours à la ligne, tabulations) ;
  // `filter(Boolean)` retire les chaînes vides dues aux blancs en bord de texte.
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];

  // Avance de `wordsPerChunk` mots à chaque tour et regroupe la tranche.
  for (let start = 0; start < words.length; start += wordsPerChunk) {
    chunks.push(words.slice(start, start + wordsPerChunk).join(' '));
  }

  return chunks;
}

/**
 * Écran d'ouverture de la modale : description qui descend à gauche,
 * carrousel de captures au centre, technologies qui montent à droite.
 */
export default function ProjectScene({ title, description, images, techStack }: ProjectSceneProps) {
  const t = useTranslations('projects_page');
  const tProject = useTranslations('project');

  // `useMemo` : le découpage n'est refait que si la description change,
  // et non à chaque rendu.
  const chunks = useMemo(() => splitIntoChunks(description, WORDS_PER_CHUNK), [description]);

  /* Les clés ne servent pas au rendu — chaque élément est inséré seul dans une
     ligne déjà identifiée par la piste — mais React et ESLint attendent qu'un
     tableau de nœuds en porte une. */
  const textItems = useMemo(
    () => [
      ...chunks.map((chunk, index) => <p key={index} className="pj-rain-text">{chunk}</p>),
      /* Marque de fin de description. La colonne boucle nécessairement, et une
         description courte se répète donc deux fois dans la hauteur : sans
         repère, la répétition se lit comme un bogue. Le bord perforé du billet
         — le motif de la direction « Reçu » — ferme chaque passage. */
      <span key="fin" className="pj-rain-mark" />,
    ],
    [chunks],
  );

  // Éléments de la colonne de droite : logo (ou initiale) + nom.
  const techItems = useMemo(
    () =>
      techStack.map((tech) => (
        <span key={tech} className="pj-tech">
          {/* Logo connu dans le catalogue d'icônes ? */}
          {tech in TECH_ICONS ? (
            <TechIcon name={tech} className="pj-tech-icon" />
          ) : (
            /* Filet de sécurité : les 29 technologies citées par les projets ont
               aujourd'hui leur tracé. Une nouvelle venue sans logo publié
               recevrait cette pastille à son initiale — aucune marque n'est
               inventée pour combler un vide. */
            <span className="pj-tech-letter" aria-hidden="true">{tech.charAt(0)}</span>
          )}
          <span className="pj-tech-name">{tech}</span>
        </span>
      )),
    [techStack],
  );

  return (
    <div className="pj-scene">
      {/* ── Gauche : la description, qui descend ───────────────────────────── */}
      {/* La taille du texte est transmise au CSS par une variable. */}
      <div
        className="pj-scene-side pj-scene-side--text"
        style={{ '--pj-rain-size': textSize(chunks.length) } as React.CSSProperties}
      >
        {/* Titre de colonne + indication « survolez pour figer ». */}
        <p className="pj-scene-label">
          {t('descriptionColumn')}
          <span className="pj-scene-hint">{t('pauseHint')}</span>
        </p>
        <RainColumn items={textItems} direction="down" secondsPerItem={SECONDS_PER_CHUNK} />
      </div>

      {/* ── Centre : les captures ──────────────────────────────────────────── */}
      <div className="pj-scene-center">
        <ProjectCarousel title={title} images={images} />
      </div>

      {/* ── Droite : les technologies, qui montent ─────────────────────────── */}
      <div className="pj-scene-side pj-scene-side--tech">
        <p className="pj-scene-label">
          {tProject('technologies')}
          <span className="pj-scene-hint">{t('pauseHint')}</span>
        </p>
        <RainColumn items={techItems} direction="up" secondsPerItem={SECONDS_PER_TECH} />
      </div>
    </div>
  );
}
