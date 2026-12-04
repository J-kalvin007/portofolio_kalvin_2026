'use client';

/**
 * @file LightboxLayer.tsx
 * @description Couche d'affichage de la visionneuse, chargée à la demande.
 *
 * @remarks Ce module importe framer-motion (animations d'entrée et de sortie de
 * `ImageLightbox`). Il n'est chargé qu'au premier clic sur une galerie
 * (`next/dynamic` dans `TicketGallery`) : les pages n'embarquent pas
 * cette bibliothèque tant que personne n'ouvre une image.
 */

import { AnimatePresence } from 'framer-motion';
import ImageLightbox from './ImageLightbox';

/** Propriétés transmises telles quelles à `ImageLightbox`. */
interface LightboxLayerProps {
  /** Vrai : la visionneuse est affichée. */
  open: boolean;
  /** Nom du projet, utilisé pour le titre et les textes alternatifs. */
  title: string;
  /** Chemins des images à parcourir. */
  images: string[];
  /** Rang de l'image affichée. */
  index: number;
  /** Fermeture demandée (Échap, clic sur le fond, bouton ×). */
  onClose: () => void;
  /** Image suivante. */
  onNext: () => void;
  /** Image précédente. */
  onPrev: () => void;
  /** Saut direct à l'image n° `index` (clic sur une miniature). */
  onGoTo: (index: number) => void;
}

/**
 * Enveloppe `AnimatePresence` autour de la visionneuse.
 *
 * `AnimatePresence` est ce qui permet à framer-motion de jouer l'animation de
 * SORTIE : sans lui, React retirerait la visionneuse du DOM instantanément
 * dès que `open` passe à faux, sans lui laisser le temps de disparaître.
 */
export default function LightboxLayer({ open, title, images, index, onClose, onNext, onPrev, onGoTo }: LightboxLayerProps) {
  return (
    <AnimatePresence>
      {open && (
        <ImageLightbox title={title} images={images} currentIndex={index} onClose={onClose} onNext={onNext} onPrev={onPrev} onGoTo={onGoTo} />
      )}
    </AnimatePresence>
  );
}
