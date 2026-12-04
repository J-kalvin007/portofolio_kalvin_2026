'use client';

/**
 * @file LightField.tsx
 * @description Les lumières du fond : le halo qui suit le curseur, sa traîne,
 * et la lueur des motifs autour d'un bouton survolé.
 *
 * @architecture
 * Le composant rend un calque (`.vx-field`) dans son **élément parent**, qui
 * doit être positionné : `<main>` sur le site, la zone d'aperçu dans la régie.
 * Il n'a aucun état React : un mouvement de souris ne provoque **aucun rendu**.
 * Tout passe par trois éléments déplacés à la main, dans une boucle
 * `requestAnimationFrame` qui ne tourne que pendant le mouvement.
 *
 * ```
 *   pointermove ──► cible (coordonnées du curseur)
 *                      │  une image plus tard
 *                      ▼
 *   boucle ──► position lissée ──► transform + background-position
 *                      │
 *                      └─► arrivée à destination : la boucle s'arrête
 * ```
 *
 * @remarks **Pourquoi le halo reste superposé au motif éteint.**
 * Le halo est un carré qui porte la tuile *allumée*. Le fond de la page porte
 * la tuile *éteinte*, de mêmes dimensions (`lib/visual/tile.ts`). À chaque
 * déplacement, la tuile du halo est décalée de l'opposé de sa position :
 * chaque motif allumé retombe exactement sur son jumeau éteint. Le halo est de
 * plus un enfant du flux de la page — il défile avec elle, nativement : pendant
 * un défilement, les motifs allumés ne glissent jamais par rapport au fond.
 *
 * @remarks **Coût.** Un écouteur `pointermove` passif, une lecture de géométrie
 * et quatre écritures de style par image, sur des éléments que le navigateur
 * compose sans recalculer la mise en page. Souris immobile : rien ne tourne.
 * Écran tactile : aucun halo de curseur (il n'y a pas de curseur). Mouvement
 * réduit demandé : le halo se place sans inertie ni traîne.
 */

import { useEffect, useRef } from 'react';
import type { LightFieldSettings } from '@/lib/visual/css';
import './visual.css';

/** La traîne est un peu plus large que le halo : elle déborde derrière lui. */
const TRAIL_SCALE = 1.3;

/** En dessous de cet écart (px), le halo est considéré comme arrivé. */
const SETTLED_DISTANCE = 0.3;

/** Durée d'affichage de la lumière après un toucher, en millisecondes. */
const TOUCH_GLOW_MS = 900;

/** Mesures remontées à la régie (mode diagnostic). */
export interface LightFieldStats {
  /** Images par seconde pendant le dernier mouvement, ou `null` au repos. */
  fps: number | null;
}

interface LightFieldProps {
  /** Réglages calculés par `lightFieldSettings()` ; `null` : rien à afficher. */
  settings: LightFieldSettings | null;
  /**
   * Origine de la tuile du fond. `page` : le fond est celui de la page (site).
   * `host` : le fond est celui de l'élément parent (aperçu de la régie).
   */
  origin?: 'page' | 'host';
  /** Rappel facultatif (régie seulement) recevant les images par seconde mesurées. */
  onStats?: (stats: LightFieldStats) => void;
}

/** Reste toujours positif, contrairement à `%` sur un nombre négatif. */
const modulo = (value: number, divisor: number): number => ((value % divisor) + divisor) % divisor;

/**
 * Calque de lumières interactives, posé dans l'élément parent.
 * @param settings - Réglages calculés ; `null` désactive tout (rien n'est rendu).
 * @param origin   - Référence de la tuile : la page (site) ou le parent (régie).
 * @param onStats  - Mesure de cadence pour le mode diagnostic de la régie.
 */
export default function LightField({ settings, origin = 'page', onStats }: LightFieldProps) {
  // Calque englobant, puis les trois lumières : halo principal (core),
  // traîne (trail) et lueur autour d'un bouton (target).
  const fieldRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  // Réinstallé à chaque changement de réglages (aperçu en direct dans la régie).
  useEffect(() => {
    const field = fieldRef.current;
    // L'élément parent sert de repère : `<main>` sur le site, l'aperçu en régie.
    const host = field?.parentElement;
    if (!settings || !field || !host) return;

    const core = coreRef.current;
    const trail = trailRef.current;
    const target = targetRef.current;
    // Gardé en objet (et non en booléen) : `.matches` est relu à chaque image,
    // si bien qu'un changement de préférence système s'applique aussitôt.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Diamètre du halo, en pixels.
    const size = settings.radius * 2;

    // Dimensions posées une fois pour toutes ; seuls position et décalage de
    // tuile changent ensuite à chaque image.
    if (core) core.style.width = core.style.height = `${size}px`;
    if (trail) trail.style.width = trail.style.height = `${size * TRAIL_SCALE}px`;

    /* ── État de la boucle (hors React : le modifier ne rend rien) ──────────── */
    // Dernière position connue du curseur (coordonnées de la fenêtre).
    const pointer = { x: 0, y: 0, known: false };
    // Positions lissées du halo et de la traîne, qui « courent » après le curseur.
    const corePosition = { x: 0, y: 0 };
    const trailPosition = { x: 0, y: 0 };
    // Identifiant de la prochaine image demandée ; 0 = boucle à l'arrêt.
    let frame = 0;
    // Horodatage de l'image précédente, pour mesurer le temps écoulé.
    let previousTime = 0;
    // Bouton `.vx-glow` actuellement survolé, s'il y en a un.
    let hovered: HTMLElement | null = null;
    // Minuterie d'extinction de la lumière après un toucher.
    let touchTimer: ReturnType<typeof setTimeout> | undefined;
    // Compteurs du mode diagnostic (images comptées depuis `countingSince`).
    let framesCounted = 0;
    let countingSince = 0;

    /** Pose un halo, centré sur un point de la fenêtre, et recale sa tuile. */
    const place = (element: HTMLElement, bounds: DOMRect, clientX: number, clientY: number, width: number, height: number) => {
      // Positions entières : une tuile peinte à cheval sur deux pixels est floue,
      // et ne se superposerait plus au motif éteint.
      const left = Math.round(clientX - bounds.left - width / 2);
      const top = Math.round(clientY - bounds.top - height / 2);
      // Position du halo dans le repère de la tuile : en mode `page`, la tuile
      // du fond part du haut du document, d'où l'ajout du défilement.
      const phaseX = origin === 'page' ? left + bounds.left + window.scrollX : left;
      const phaseY = origin === 'page' ? top + bounds.top + window.scrollY : top;

      // `translate3d` : déplacement confié au compositeur (carte graphique),
      // sans recalcul de mise en page.
      element.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      // Décalage inverse de la tuile allumée : elle retombe pile sur le motif éteint.
      element.style.backgroundPosition = `${-modulo(Math.round(phaseX), settings.tileWidth)}px ${-modulo(Math.round(phaseY), settings.tileHeight)}px`;
    };

    /** Une image de la boucle : avance les halos vers le curseur, puis se relance si besoin. */
    const tick = (time: number) => {
      // L'image demandée est consommée ; `schedule` pourra en redemander une.
      frame = 0;
      // Après une pause, l'écart de temps serait énorme : on le plafonne.
      const elapsed = Math.min(64, time - previousTime);
      previousTime = time;

      const bounds = host.getBoundingClientRect();
      // Le halo s'allume dès que le curseur approche à moins d'un rayon de la
      // zone : il entre ainsi en douceur par le bord.
      const reach = settings.radius;
      const inside =
        pointer.known &&
        pointer.x >= bounds.left - reach &&
        pointer.x <= bounds.right + reach &&
        pointer.y >= bounds.top - reach &&
        pointer.y <= bounds.bottom + reach;
      field.toggleAttribute('data-active', inside);

      // Lissage exponentiel, indépendant de la cadence d'affichage : à 60 ou à
      // 144 images par seconde, le halo met le même temps à rejoindre le curseur.
      // Mouvement réduit ou lissage nul : le halo saute directement au curseur.
      const instant = reducedMotion.matches || settings.smoothing === 0;
      // Part du chemin restant parcourue pendant cette image (entre 0 et 1).
      // La traîne a une constante de temps plus longue : elle traîne derrière.
      const coreEase = instant ? 1 : 1 - Math.exp(-elapsed / (40 + settings.smoothing * 260));
      const trailEase = instant ? 1 : 1 - Math.exp(-elapsed / (220 + settings.smoothing * 700));

      // Chaque position avance d'une fraction de l'écart qui la sépare du curseur.
      corePosition.x += (pointer.x - corePosition.x) * coreEase;
      corePosition.y += (pointer.y - corePosition.y) * coreEase;
      trailPosition.x += (pointer.x - trailPosition.x) * trailEase;
      trailPosition.y += (pointer.y - trailPosition.y) * trailEase;

      if (core) place(core, bounds, corePosition.x, corePosition.y, size, size);
      if (trail) place(trail, bounds, trailPosition.x, trailPosition.y, size * TRAIL_SCALE, size * TRAIL_SCALE);

      // Diagnostic : une mesure de cadence toutes les 500 ms environ.
      if (onStats) {
        framesCounted += 1;
        if (time - countingSince >= 500) {
          onStats({ fps: Math.round((framesCounted * 1000) / (time - countingSince)) });
          framesCounted = 0;
          countingSince = time;
        }
      }

      // L'élément le plus lent (la traîne s'il y en a une) décide de l'arrêt :
      // tant qu'il n'a pas rejoint le curseur, la boucle continue.
      const follower = trail ? trailPosition : corePosition;
      const settled = Math.abs(pointer.x - follower.x) < SETTLED_DISTANCE && Math.abs(pointer.y - follower.y) < SETTLED_DISTANCE;
      if (settled) onStats?.({ fps: null });
      else schedule();
    };

    /** Démarre la boucle si elle est à l'arrêt (sinon, ne fait rien). */
    const schedule = () => {
      // Une image est déjà demandée : pas de seconde boucle en parallèle.
      if (frame !== 0) return;
      previousTime = performance.now();
      countingSince = previousTime;
      framesCounted = 0;
      frame = requestAnimationFrame(tick);
    };

    /** Mémorise la position du curseur ; la première fois, le halo y naît. */
    const aim = (clientX: number, clientY: number) => {
      if (!pointer.known) {
        corePosition.x = trailPosition.x = clientX;
        corePosition.y = trailPosition.y = clientY;
      }
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.known = true;
      schedule();
    };

    /* ── Lueur des motifs autour d'un bouton ─────────────────────────────── */
    /** Allume les motifs autour de `button`, ou éteint la lueur si `null`. */
    const highlight = (button: HTMLElement | null) => {
      // Option désactivée dans la régie : aucune lueur de bouton.
      if (!target || !settings.linked) return;
      if (!button) {
        target.removeAttribute('data-on');
        return;
      }
      const bounds = host.getBoundingClientRect();
      const rect = button.getBoundingClientRect();
      // La lueur déborde du bouton de `linkedSpread` px de chaque côté.
      const width = rect.width + settings.linkedSpread * 2;
      const height = rect.height + settings.linkedSpread * 2;
      target.style.width = `${width}px`;
      target.style.height = `${height}px`;
      place(target, bounds, rect.left + rect.width / 2, rect.top + rect.height / 2, width, height);
      target.setAttribute('data-on', '');
    };

    /** Bouton `.vx-glow` contenant `node`, à condition qu'il soit dans la zone hôte. */
    const buttonAt = (node: EventTarget | null): HTMLElement | null => {
      const button = node instanceof Element ? node.closest<HTMLElement>('.vx-glow') : null;
      return button && host.contains(button) ? button : null;
    };

    /* ── Écouteurs ───────────────────────────────────────────────────────── */
    /** Déplacement de la souris ou du stylet (le doigt est traité à part). */
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (settings.cursor) aim(event.clientX, event.clientY);

      // Option « suivi » : le reflet du bouton survolé suit le curseur, via
      // deux variables CSS (position relative au bouton) lues par visual.css.
      if (settings.follow && hovered) {
        const rect = hovered.getBoundingClientRect();
        hovered.style.setProperty('--vx-mx', `${Math.round(event.clientX - rect.left)}px`);
        hovered.style.setProperty('--vx-my', `${Math.round(event.clientY - rect.top)}px`);
      }
    };

    /** Entrée du pointeur sur un élément : détecte le passage d'un bouton à l'autre. */
    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const button = buttonAt(event.target);
      // Toujours sur le même bouton (ou toujours hors bouton) : rien ne change.
      if (button === hovered) return;
      hovered = button;
      highlight(button);
    };

    const handleFocusIn = (event: FocusEvent) => {
      const button = buttonAt(event.target);
      // Seul le focus clavier allume : un clic de souris donne aussi le focus,
      // mais le survol s'en charge déjà.
      if (button?.matches(':focus-visible')) highlight(button);
    };
    // Perte du focus : la lueur revient au bouton survolé, ou s'éteint.
    const handleFocusOut = () => highlight(hovered);

    /** Le curseur a quitté la fenêtre : tout s'éteint. */
    const handleLeave = () => {
      pointer.known = false;
      hovered = null;
      field.removeAttribute('data-active');
      highlight(null);
    };

    /** Écran tactile : la lumière naît sous le doigt, puis s'éteint seule. */
    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || !settings.touch) return;
      pointer.known = false; // le halo naît sur place, sans glisser depuis l'ancien point
      aim(event.clientX, event.clientY);
      clearTimeout(touchTimer);
      touchTimer = setTimeout(handleLeave, TOUCH_GLOW_MS);
    };

    // `passive` : l'écouteur promet de ne jamais appeler `preventDefault`, le
    // navigateur peut défiler sans attendre qu'il ait fini.
    const options = { passive: true } as const;
    window.addEventListener('pointermove', handlePointerMove, options);
    window.addEventListener('pointerdown', handlePointerDown, options);
    // Défilement : le curseur n'a pas bougé, mais la page a glissé sous lui.
    window.addEventListener('scroll', schedule, options);
    document.addEventListener('pointerover', handlePointerOver, options);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    document.documentElement.addEventListener('pointerleave', handleLeave);
    // La fenêtre perd le focus (changement d'onglet, Alt+Tab) : tout s'éteint.
    window.addEventListener('blur', handleLeave);

    // Nettoyage : écouteurs retirés, boucle et minuterie arrêtées, lumières
    // éteintes. S'exécute au démontage ou avant une réinstallation.
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
      cancelAnimationFrame(frame);
      clearTimeout(touchTimer);
      field.removeAttribute('data-active');
      target?.removeAttribute('data-on');
    };
  }, [settings, origin, onStats]);

  // Moteur visuel désactivé : aucun calque dans la page.
  if (!settings) return null;

  return (
    // Purement décoratif : masqué aux technologies d'assistance. Seules les
    // lumières activées dans les réglages sont rendues.
    <div ref={fieldRef} className="vx-field" aria-hidden="true">
      {/* Lueur d'ambiance (fixe ou « respirante »), entièrement pilotée en
          CSS par l'attribut `data-vx-ambient` : aucun JavaScript ici. */}
      <div className="vx-ambient" />
      {settings.cursor && settings.trail && <div ref={trailRef} className="vx-spot vx-spot--trail" />}
      {(settings.cursor || settings.touch) && <div ref={coreRef} className="vx-spot vx-spot--core" />}
      {settings.linked && <div ref={targetRef} className="vx-spot vx-spot--target" />}
    </div>
  );
}
