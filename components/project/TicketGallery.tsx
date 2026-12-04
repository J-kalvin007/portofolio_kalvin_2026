'use client';

/**
 * @file TicketGallery.tsx
 * @description Visuel d'un billet de projet, qui ouvre la visionneuse plein écran.
 *
 * Deux variantes :
 *  - `cover` (accueil) : la capture de couverture et le nombre de captures ;
 *  - `full` (page Projets) : la couverture et une rangée de vignettes, chacune
 *    ouvrant la visionneuse sur sa propre capture.
 *
 * @remarks La série affichée commence par la couverture, suivie des captures du
 * projet, sans doublon. La couverture ne figurait pas toujours dans la série :
 * cliquer dessus ouvrait alors la visionneuse sur une autre image.
 */

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
/* Les styles de la galerie voyagent avec son balisage : la feuille était
   importée par le billet de projet seulement, et la galerie se retrouvait sans
   dimensions partout ailleurs — son image, posée en `fill`, débordait alors sur
   tout son conteneur. */
import './project.css';

/**
 * Visionneuse chargée au premier clic seulement (voir LightboxLayer).
 * `next/dynamic` sépare ce module dans son propre fichier JavaScript, qui
 * n'est téléchargé qu'au premier rendu de `<LightboxLayer>` ; `ssr: false`
 * l'exclut du rendu serveur (elle n'a de sens que dans le navigateur).
 */
const LightboxLayer = dynamic(() => import('./LightboxLayer'), { ssr: false });

/** Nombre maximal de vignettes sous la couverture (variante complète). */
const MAX_THUMBNAILS = 5;

/** Propriétés de la galerie d'un billet. */
interface TicketGalleryProps {
  /** Nom du projet (libellés accessibles et titre de la visionneuse). */
  title: string;
  /** Image de couverture. */
  cover: string;
  /** Autres captures du projet. */
  images: string[];
  /** `cover` (défaut) : couverture seule. `full` : couverture + vignettes. */
  variant?: 'cover' | 'full';
}

/** Visuel cliquable d'un billet ; chaque image ouvre la visionneuse. */
export default function TicketGallery({ title, cover, images, variant = 'cover' }: TicketGalleryProps) {
  const tGallery = useTranslations('gallery');

  // Série complète : couverture en tête, captures ensuite, doublons retirés.
  const gallery = [...new Set([cover, ...images])];
  // Rang de l'image affichée dans la visionneuse.
  const [index, setIndex] = useState(0);
  // Vrai quand la visionneuse est visible.
  const [open, setOpen] = useState(false);
  // Tant que la galerie n'a jamais été ouverte, la couche n'est pas montée (ni téléchargée).
  // Une fois montée, elle le reste : sa fermeture peut ainsi être animée.
  const [hasOpened, setHasOpened] = useState(false);

  /** Ouvre la visionneuse sur l'image n° `position`. */
  const openAt = (position: number) => {
    setIndex(position);
    setOpen(true);
    setHasOpened(true);
  };
  const count = gallery.length;
  // Fonctions mémorisées (`useCallback`) : elles gardent la même identité
  // d'un rendu à l'autre, et la visionneuse n'a pas à réinstaller ses
  // écouteurs clavier à chaque changement d'image.
  const close = useCallback(() => setOpen(false), []);
  // Modulo : après la dernière image, on revient à la première…
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  // …et avant la première, on passe à la dernière (`+ count` évite un
  // résultat négatif, que `%` renverrait tel quel en JavaScript).
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);
  const goTo = useCallback((position: number) => setIndex(position), []);

  // Bouton de couverture, partagé par les deux variantes.
  const coverButton = (
    <button type="button" className="tk-media" onClick={() => openAt(0)} aria-label={tGallery('open', { title })}>
      <Image
        src={cover}
        alt=""
        fill
        // Largeurs affichées selon la variante et l'écran, pour que Next.js
        // choisisse le fichier le plus léger qui reste net.
        sizes={variant === 'full' ? '(max-width: 640px) 100vw, (max-width: 1152px) 42vw, 460px' : '(max-width: 640px) 100vw, (max-width: 1152px) 38vw, 380px'}
      />
      {/* Pastille « 6 captures ». Masquée aux lecteurs d'écran : l'aria-label
          du bouton suffit. */}
      <span className="tk-media-count" aria-hidden="true">{tGallery('count', { count })}</span>
    </button>
  );

  // Vignettes : les images 2 à 6 (la couverture est déjà affichée en grand).
  const thumbnails = gallery.slice(1, MAX_THUMBNAILS + 1);
  // Images au-delà de la 6e, résumées par « +N » sur la dernière vignette.
  const hiddenCount = gallery.length - 1 - thumbnails.length;

  return (
    <>
      {variant === 'cover' ? (
        coverButton
      ) : (
        <div className="tk-gallery">
          {coverButton}
          {thumbnails.length > 0 && (
            <ul className="tk-thumbs" aria-label={tGallery('imagesLabel')}>
              {thumbnails.map((source, i) => {
                // Rang dans la série complète (0 = couverture, d'où le + 1).
                const position = i + 1;
                const isLast = i === thumbnails.length - 1;
                return (
                  <li key={source}>
                    <button
                      type="button"
                      className="tk-thumb"
                      onClick={() => openAt(position)}
                      // Numérotation humaine (à partir de 1) : « image 2 de … ».
                      aria-label={tGallery('openAt', { title, position: position + 1 })}
                    >
                      <Image src={source} alt="" fill sizes="(max-width: 640px) 20vw, 96px" />
                      {isLast && hiddenCount > 0 && (
                        <span className="tk-thumb-more" aria-hidden="true">+{hiddenCount}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Visionneuse : montée au premier clic, puis conservée. */}
      {hasOpened && (
        <LightboxLayer
          open={open}
          title={title}
          images={gallery}
          index={index}
          onClose={close}
          onNext={next}
          onPrev={prev}
          onGoTo={goTo}
        />
      )}
    </>
  );
}
