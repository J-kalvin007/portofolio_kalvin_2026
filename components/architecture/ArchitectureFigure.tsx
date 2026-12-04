'use client';

/**
 * @file ArchitectureFigure.tsx
 * @description Enveloppe interactive d'un schéma d'architecture : animation
 * d'apparition, pause des flux hors écran, mise en évidence au survol.
 *
 * @architecture
 * Le schéma lui-même est rendu côté serveur (`ArchitectureDiagram`) et arrive
 * ici en `children`. Ce composant ne fait que piloter des attributs `data-*`
 * sur l'élément `<figure>` ; toute l'animation est en CSS
 * (`architecture.css`). Aucun état React n'est modifié : un défilement ou un
 * survol ne provoque aucun rendu.
 *
 * États de `data-reveal` :
 *  - `static`  : valeur rendue par le serveur. Le schéma est entièrement visible
 *                — sans JavaScript, en mouvement réduit, ou s'il est déjà à
 *                l'écran au chargement.
 *  - `pending` : posé au montage si le schéma est encore hors écran. Les
 *                composants et liaisons sont masqués, en attente.
 *  - `play`    : posé quand le schéma entre à l'écran. Les composants
 *                apparaissent, puis les liaisons se dessinent, puis la cote.
 *
 * `data-visible` suspend les flux animés des schémas hors écran : jusqu'à huit
 * schémas sur la page, qui n'ont pas à être redessinés en permanence.
 */

import { useEffect, useRef, type ReactNode } from 'react';

/** Part du schéma qui doit être visible pour lancer l'animation. */
const REVEAL_THRESHOLD = 0.2;

/**
 * `<figure>` qui anime le schéma reçu en enfant.
 * @param label    - Nom accessible de la figure (« Architecture de … »).
 * @param children - Le schéma SVG et ses listes textuelles, rendus au serveur.
 */
export default function ArchitectureFigure({ label, children }: { label: string; children: ReactNode }) {
  const figureRef = useRef<HTMLElement>(null);

  // Tout le comportement est installé une seule fois, au montage (`[]`).
  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;

    // Faux si le visiteur a demandé moins d'animations : le schéma reste
    // alors en `static` (entièrement visible, sans apparition).
    const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── Apparition : seulement pour un schéma qui n'est pas déjà visible ──
       Un schéma replié dans un <details> a une hauteur nulle : il attend lui
       aussi, et s'anime à l'ouverture de la ligne. */
    // Position du schéma par rapport à la fenêtre. Il est « déjà visible » si
    // sa hauteur est non nulle et qu'il chevauche la zone affichée.
    const bounds = figure.getBoundingClientRect();
    const alreadyVisible = bounds.height > 0 && bounds.top < window.innerHeight && bounds.bottom > 0;
    // `dataset.reveal` écrit l'attribut `data-reveal` du DOM directement,
    // sans passer par React : aucun nouveau rendu n'est déclenché.
    if (motionAllowed && !alreadyVisible) figure.dataset.reveal = 'pending';

    // Prévient quand au moins 20 % du schéma entre à l'écran ou en sort.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // `toggleAttribute(nom, condition)` : ajoute l'attribut si vrai,
          // le retire si faux. Les flux animés ne tournent qu'à l'écran.
          figure.toggleAttribute('data-visible', entry.isIntersecting);
          // Première entrée à l'écran : on lance l'animation d'apparition.
          if (entry.isIntersecting && figure.dataset.reveal === 'pending') figure.dataset.reveal = 'play';
        }
      },
      { threshold: REVEAL_THRESHOLD },
    );
    observer.observe(figure);

    /* ── Survol : les liaisons d'un composant ressortent, le reste s'estompe ── */
    const svg = figure.querySelector('svg');
    // Éléments actuellement mis en évidence (composant survolé, ses liaisons
    // et les composants à l'autre bout de ces liaisons).
    const related = new Set<Element>();

    /** Retire toute mise en évidence. */
    const clearFocus = () => {
      related.forEach((element) => element.classList.remove('is-related'));
      related.clear();
      delete figure.dataset.focus;
    };

    /**
     * Survol d'un composant. UN seul écouteur sur tout le SVG (« délégation
     * d'événements ») plutôt qu'un par composant : `closest` remonte depuis
     * l'élément pointé jusqu'au groupe qui porte `data-node`.
     */
    const handlePointerOver = (event: PointerEvent) => {
      const node = (event.target as Element).closest('[data-node]');
      // Pointeur sur une zone vide ou une liaison : rien à faire.
      if (!node) return;
      // `!` : `closest('[data-node]')` garantit que l'attribut existe.
      const id = node.getAttribute('data-node')!;
      // Même composant qu'avant (passage d'un enfant à l'autre) : déjà fait.
      if (figure.dataset.focus === id) return;

      clearFocus();
      // `data-focus` sur la figure : le CSS estompe tout ce qui n'est pas `.is-related`.
      figure.dataset.focus = id;
      related.add(node);
      // Toutes les liaisons qui partent de ce composant ou y arrivent…
      figure.querySelectorAll(`[data-from="${id}"], [data-to="${id}"]`).forEach((edge) => {
        related.add(edge);
        // …et le composant situé à l'autre extrémité de chacune.
        const otherId = edge.getAttribute('data-from') === id ? edge.getAttribute('data-to') : edge.getAttribute('data-from');
        const other = figure.querySelector(`[data-node="${otherId}"]`);
        if (other) related.add(other);
      });
      related.forEach((element) => element.classList.add('is-related'));
    };

    // `pointerover` remonte depuis les enfants (contrairement à `pointerenter`),
    // ce qui permet la délégation ; `pointerleave` sur le SVG entier efface
    // la mise en évidence quand le pointeur quitte le schéma.
    svg?.addEventListener('pointerover', handlePointerOver);
    svg?.addEventListener('pointerleave', clearFocus);

    // Nettoyage au démontage : observateur et écouteurs retirés.
    return () => {
      observer.disconnect();
      svg?.removeEventListener('pointerover', handlePointerOver);
      svg?.removeEventListener('pointerleave', clearFocus);
    };
  }, []);

  return (
    // `data-reveal="static"` au rendu serveur : visible par défaut, l'effet
    // ci-dessus le fait passer en `pending` seulement si c'est utile.
    <figure ref={figureRef} className="arch" data-reveal="static" aria-label={label}>
      {children}
    </figure>
  );
}
