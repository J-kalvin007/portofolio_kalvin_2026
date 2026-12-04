"use client";

/**
 * @file ImageLightbox.tsx
 * @description Visionneuse plein écran des captures d'un projet.
 *
 * Commandes disponibles :
 *  - **souris**   : flèches ‹ ›, vignettes en bas, × pour fermer, clic dans
 *                   le vide pour fermer ;
 *  - **clavier**  : ← → pour naviguer, Échap pour fermer, Tab confiné ;
 *  - **tactile**  : glisser à gauche/droite pour naviguer, vers le haut ou
 *                   le bas pour fermer (le fond s'éclaircit avec le geste).
 *
 * @architecture
 * Animée avec framer-motion. Ce module n'est jamais importé directement : il
 * passe par `LightboxLayer`, lui-même chargé à la demande par `TicketGallery`.
 * framer-motion n'est donc téléchargé qu'à la première ouverture.
 */

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useIsClient } from "@/hooks/useClientSnapshot";

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ CONSTANTES D'INTERACTION
   ═══════════════════════════════════════════════════════════════════════════ */

/** Course horizontale (px) au-delà de laquelle le geste change d'image. */
const SWIPE_DISTANCE_THRESHOLD = 90;

/** Vitesse (px/s) qui déclenche le changement d'image même sur un geste court. */
const SWIPE_VELOCITY_THRESHOLD = 550;

/** Course verticale (px) au-delà de laquelle le geste ferme la visionneuse. */
const DISMISS_DISTANCE_THRESHOLD = 140;

/** Amplitude du couplage geste vertical → opacité / échelle. */
const DISMISS_FADE_RANGE = 320;

/** Déplacement (px) au-delà duquel un clic est traité comme un glissement. */
const CLICK_DRAG_TOLERANCE = 8;

/**
 * Courbe d'entrée/sortie — décélération franche, sans rebond.
 * Les quatre nombres sont les points de contrôle d'une courbe de Bézier
 * cubique, comme `cubic-bezier(0.16, 1, 0.3, 1)` en CSS.
 */
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Variantes de translation latérale, orientées par le sens de navigation.
 *
 * `direction` vaut +1 (image suivante) ou -1 (précédente) :
 * - `enter`  : la nouvelle image arrive du côté où l'on va (48 px de décalage) ;
 * - `center` : position de repos ;
 * - `exit`   : l'ancienne image part du côté opposé.
 * Le léger `scale: 0.985` ajoute une impression de profondeur.
 */
const slideVariants = {
    enter: (direction: number) => ({ opacity: 0, x: direction * 48, scale: 0.985 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (direction: number) => ({ opacity: 0, x: direction * -48, scale: 0.985 }),
};

/**
 * @component ImageLightbox
 * @description Lightbox en plein écran pour visualiser les images d'un projet.
 * Supporte la navigation (précédent/suivant) et la fermeture.
 *
 * @remarks Trois corrections structurelles :
 *  1. La racine est un `motion.div` — `AnimatePresence` ne pouvait pas jouer
 *     l'animation de sortie sur un `div` standard.
 *  2. Le rendu passe par un portail sur `document.body` : `position: fixed`
 *     est neutralisé dès qu'un ancêtre porte un `transform`, ce qui est le cas
 *     de toutes les cartes animées de la page.
 *  3. Les raccourcis clavier annoncés en bas d'écran sont désormais réellement
 *     implémentés (ils ne l'étaient pas).
 */
interface ImageLightboxProps {
    /** Nom du projet : il figure dans le texte alternatif de chaque capture. */
    title: string;
    /** Chemins des captures, dans l'ordre de la série. */
    images: string[];
    /** Rang de la capture affichée (0 = première). */
    currentIndex: number;
    /** Demande de fermeture (le parent passe `open` à faux). */
    onClose: () => void;
    /** Capture suivante (boucle sur la première après la dernière). */
    onNext: (e?: React.MouseEvent) => void;
    /** Capture précédente (boucle sur la dernière avant la première). */
    onPrev: (e?: React.MouseEvent) => void;
    /** Accès direct à une capture (rail de vignettes). */
    onGoTo: (index: number) => void;
}

const ImageLightbox = ({ title, images, currentIndex, onClose, onNext, onPrev, onGoTo }: ImageLightboxProps) => {
    /*
     * Namespace `gallery` : l'ancien namespace `lightbox` n'existait dans aucun
     * catalogue. Les boutons Précédent / Suivant / Fermer étaient annoncés aux
     * lecteurs d'écran sous la forme brute « lightbox.previous ». Le typage des
     * traductions (types/i18n.types.ts) rend désormais ce défaut impossible.
     */
    const tGallery = useTranslations('gallery');

    // Vrai si le visiteur a activé « réduire les animations » dans son système :
    // les glissements sont alors remplacés par de simples fondus.
    const shouldReduceMotion = useReducedMotion();
    // Racine du dialogue : reçoit le focus et délimite le piège à focus.
    const containerRef = useRef<HTMLDivElement>(null);

    /* ═══════════════════════════════════════════════════════════════════════
       ▌ FERMETURE AU CLIC DANS LE VIDE
       Le cadre centré occupe presque tout l'écran et retenait le clic sur
       toute sa surface : seule une mince bordure autour fermait la
       visionneuse. Désormais, seuls l'image et les commandes le retiennent —
       cliquer n'importe où ailleurs referme.

       Le déplacement du pointeur est mesuré : un glissement (navigation ou
       geste de fermeture) se termine souvent hors de l'image, et ne doit pas
       être pris pour un clic dans le vide.
       ═══════════════════════════════════════════════════════════════════════ */
    // Coordonnées du pointeur au moment de l'appui (bouton enfoncé / doigt posé).
    // Une `ref` et non un état : la changer ne doit provoquer aucun rendu.
    const pointerOrigin = useRef<{ x: number; y: number } | null>(null);

    /** Mémorise le point de départ du pointeur à chaque appui. */
    const rememberPointer = useCallback((event: React.PointerEvent) => {
        pointerOrigin.current = { x: event.clientX, y: event.clientY };
    }, []);

    /** Ferme la visionneuse si le clic est un vrai clic, tombé dans le vide. */
    const closeOnVoidClick = useCallback(
        (event: React.MouseEvent) => {
            const origin = pointerOrigin.current;
            // Distance parcourue entre l'appui et le relâchement (théorème de
            // Pythagore : `Math.hypot(dx, dy)` = √(dx² + dy²)).
            const travelled = origin ? Math.hypot(event.clientX - origin.x, event.clientY - origin.y) : 0;

            // L'image et les commandes portent `data-lightbox-keep` : un clic sur
            // elles ne ferme pas. Un glissement non plus, où qu'il se termine.
            if ((event.target as HTMLElement).closest('[data-lightbox-keep]')) return;
            if (travelled > CLICK_DRAG_TOLERANCE) return;

            onClose();
        },
        [onClose],
    );

    /* ── Portail : monté uniquement côté client ────────────────────────────── */
    const isMounted = useIsClient();

    /* ── Sens de navigation, déduit de la variation d'index ────────────────── */
    // Calculé pendant le rendu, dès que l'index change (motif « informations du
    // rendu précédent » de la documentation React). L'ancien `useEffect`
    // affichait d'abord l'image avec le sens de la navigation PRÉCÉDENTE, puis
    // corrigeait au rendu suivant.
    const [navigation, setNavigation] = useState({ index: currentIndex, direction: 0 });
    if (navigation.index !== currentIndex) {
        // Écart entre l'ancien et le nouvel index (+1 = suivante, -1 = précédente).
        const delta = currentIndex - navigation.index;
        const total = images.length;

        // Un saut d'amplitude maximale correspond à un bouclage : le sens réel est inversé.
        // Exemple avec 5 images : passer de 4 à 0 donne delta = -4, mais c'est
        // un « suivant » ; l'animation doit donc aller vers la gauche.
        // (Avec 2 images seulement, impossible de distinguer : pas d'inversion.)
        const isWrapAround = total > 2 && Math.abs(delta) === total - 1;
        setNavigation({ index: currentIndex, direction: isWrapAround ? -Math.sign(delta) : Math.sign(delta) });
    }
    const direction = navigation.direction;

    /* ── Geste vertical couplé à l'opacité et à l'échelle ──────────────────── */
    // Déplacement vertical courant du geste. Une « motion value » se met à jour
    // à chaque image d'animation SANS provoquer de rendu React : fluide.
    const dragY = useMotionValue(0);
    // `useTransform` convertit une plage en une autre : à 0 px le fond est
    // opaque (1) ; à ±320 px, il est transparent (0). Entre les deux, linéaire.
    const backdropOpacity = useTransform(dragY, [-DISMISS_FADE_RANGE, 0, DISMISS_FADE_RANGE], [0, 1, 0]);
    // Même principe pour l'échelle : l'image rétrécit jusqu'à 86 % en s'éloignant.
    const contentScale = useTransform(dragY, [-DISMISS_FADE_RANGE, 0, DISMISS_FADE_RANGE], [0.86, 1, 0.86]);

    /**
     * Fin d'un glissement : décide s'il faut fermer, naviguer ou ne rien faire.
     * `info.offset` = distance parcourue, `info.velocity` = vitesse au lâcher.
     */
    const handleDragEnd = useCallback(
        (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
            const { offset, velocity } = info;

            // Le geste dominant décide : vertical → fermeture, horizontal → navigation.
            if (Math.abs(offset.y) > Math.abs(offset.x)) {
                if (Math.abs(offset.y) > DISMISS_DISTANCE_THRESHOLD || Math.abs(velocity.y) > SWIPE_VELOCITY_THRESHOLD) {
                    onClose();
                }
                return;
            }

            const isDecisiveSwipe =
                Math.abs(offset.x) > SWIPE_DISTANCE_THRESHOLD || Math.abs(velocity.x) > SWIPE_VELOCITY_THRESHOLD;

            // Geste trop timide : l'image revient simplement au centre.
            if (!isDecisiveSwipe) return;
            // Doigt parti vers la gauche → image suivante (comme on tourne une page).
            if (offset.x < 0) onNext();
            else onPrev();
        },
        [onClose, onNext, onPrev]
    );

    /* ═══════════════════════════════════════════════════════════════════════
       ▌ VERROUILLAGE DU DÉFILEMENT
       La largeur de la barre de défilement est compensée : sans cela, le fond
       de page se décale d'une dizaine de pixels à l'ouverture.
       ═══════════════════════════════════════════════════════════════════════ */
    // Tableau de dépendances vide : verrouillé au montage, libéré au démontage.
    useEffect(() => {
        const { body, documentElement } = document;
        // Largeur de la barre de défilement (0 sur mobile).
        const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
        // Valeurs d'origine, restaurées à l'identique au démontage.
        const previousOverflow = body.style.overflow;
        const previousPaddingRight = body.style.paddingRight;

        body.style.overflow = 'hidden';
        if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

        return () => {
            body.style.overflow = previousOverflow;
            body.style.paddingRight = previousPaddingRight;
        };
    }, []);

    /* ═══════════════════════════════════════════════════════════════════════
       ▌ CLAVIER — navigation, fermeture, et confinement du focus
       ═══════════════════════════════════════════════════════════════════════ */
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // `preventDefault` sur chaque touche gérée : empêche le
            // navigateur de faire défiler la page en arrière-plan.
            switch (event.key) {
                case 'Escape':
                    event.preventDefault();
                    onClose();
                    break;
                case 'ArrowRight':
                    event.preventDefault();
                    onNext();
                    break;
                case 'ArrowLeft':
                    event.preventDefault();
                    onPrev();
                    break;
                case 'Tab': {
                    // Piège de focus : la tabulation tourne en boucle dans la modale.
                    const focusables = containerRef.current?.querySelectorAll<HTMLElement>(
                        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
                    );
                    if (!focusables || focusables.length === 0) return;

                    const first = focusables[0];
                    const last = focusables[focusables.length - 1];

                    if (event.shiftKey && document.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && document.activeElement === last) {
                        event.preventDefault();
                        first.focus();
                    }
                    break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, onNext, onPrev]);

    /* ── Prise de focus à l'ouverture, restitution à la fermeture ──────────── */
    useEffect(() => {
        // Élément actif avant l'ouverture (la vignette cliquée) : il retrouve
        // le focus à la fermeture, le visiteur au clavier ne perd pas sa place.
        const previouslyFocused = document.activeElement as HTMLElement | null;
        containerRef.current?.focus({ preventScroll: true });

        return () => previouslyFocused?.focus?.({ preventScroll: true });
    }, []);

    /* ── Préchargement des images adjacentes : la navigation paraît instantanée ── */
    useEffect(() => {
        if (images.length < 2) return;

        const neighbours = [
            images[(currentIndex + 1) % images.length],
            images[(currentIndex - 1 + images.length) % images.length],
        ];

        // Créer un objet Image et lui donner une `src` suffit à lancer le
        // téléchargement ; le navigateur met le fichier en cache, et la
        // vraie balise <img> l'affichera sans attendre.
        neighbours.forEach((source) => {
            const preloader = new window.Image();
            preloader.src = source;
        });
    }, [currentIndex, images]);

    /* ── Libellés (catalogue `gallery`) ──────────────────────────────────── */
    const galleryLabel = tGallery('label');
    const thumbnailLabel = (position: number) => tGallery('goTo', { position });

    // Rien au rendu serveur : `document.body`, cible du portail, n'y existe pas.
    if (!isMounted) return null;

    // `createPortal(contenu, cible)` : le contenu est rendu dans <body>, hors
    // de l'arbre DOM de la carte, mais reste un enfant React (contexte,
    // événements et traductions continuent de fonctionner normalement).
    return createPortal(
        <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-label={galleryLabel}
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 outline-none"
            /* La fermeture est décidée ici, à la racine : tous les clics y
               passent, y compris ceux du rail de vignettes, qui est hors du
               cadre de l'image. */
            onPointerDown={rememberPointer}
            onClick={closeOnVoidClick}
        >
            {/* ── Fond : sa densité suit le geste de fermeture ──────────────── */}
            <motion.div
                aria-hidden="true"
                style={{ opacity: shouldReduceMotion ? 1 : backdropOpacity }}
                className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />

            {/* Conteneur principal de l'image avec animation de transition */}
            {/* `touch-none` : le navigateur ne traite pas lui-même le geste
                tactile (défilement, zoom) — framer-motion le reçoit en entier. */}
            <motion.div
                className="relative w-full h-full max-w-6xl max-h-[90vh] flex items-center justify-center cursor-grab active:cursor-grabbing touch-none"
                // Glisser activé, sauf si le visiteur préfère moins d'animations.
                drag={shouldReduceMotion ? false : true}
                // Contraintes à 0 : l'image revient toujours au centre au lâcher…
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                // …mais suit le doigt à 10 % de sa course (effet élastique).
                dragElastic={0.1}
                onDragEnd={handleDragEnd}
                style={{ y: dragY, scale: shouldReduceMotion ? 1 : contentScale }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
            >
                {/* Image affichée avec mode 'contain' pour s'assurer qu'elle rentre dans l'écran */}
                {/* - `initial={false}` : pas d'animation d'entrée pour la toute
                      première image (la visionneuse s'anime déjà en entier) ;
                    - `mode="popLayout"` : l'image sortante est retirée du flux
                      aussitôt, les deux images se croisent sans se pousser ;
                    - `custom` : transmet le sens aux variantes, y compris à
                      l'image qui SORT (qui n'a plus accès aux props à jour). */}
                <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                    {/* `key` change à chaque image : React traite chaque
                        capture comme un nouvel élément, ce qui déclenche la
                        sortie de l'ancienne et l'entrée de la nouvelle. */}
                    <motion.img
                        key={currentIndex}
                        custom={direction}
                        src={images[currentIndex]}
                        alt={tGallery('screenshotAlt', { title, position: currentIndex + 1 })}
                        // Désactive le glisser-déposer natif de l'image, qui
                        // entrerait en conflit avec le geste de navigation.
                        draggable={false}
                        /* Cliquer l'image ne ferme pas : seul le vide autour ferme. */
                        data-lightbox-keep=""
                        variants={shouldReduceMotion ? undefined : slideVariants}
                        initial={shouldReduceMotion ? { opacity: 0 } : "enter"}
                        animate={shouldReduceMotion ? { opacity: 1 } : "center"}
                        exit={shouldReduceMotion ? { opacity: 0 } : "exit"}
                        transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
                        className="max-w-full max-h-full object-contain rounded-2xl select-none
                                   shadow-[0_40px_120px_-24px_rgba(0,0,0,0.9)]"
                    />
                </AnimatePresence>

                {/* Flèches de navigation (gauche et droite) */}
                {images.length > 1 && (
                    <>
                        <button
                            onClick={onPrev}
                            data-lightbox-keep=""
                            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-3 rounded-full
                                       bg-black/40 hover:bg-black/70 backdrop-blur-md border border-white/10
                                       text-white transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                                       hover:scale-105 active:scale-95 motion-reduce:transform-none
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40
                                       cursor-pointer"
                            aria-label={tGallery('previous')}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="32"
                                height="32"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <polyline points="15 18 9 12 15 6" />
                            </svg>
                        </button>

                        <button
                            onClick={onNext}
                            data-lightbox-keep=""
                            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-3 rounded-full
                                       bg-black/40 hover:bg-black/70 backdrop-blur-md border border-white/10
                                       text-white transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                                       hover:scale-105 active:scale-95 motion-reduce:transform-none
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40
                                       cursor-pointer"
                            aria-label={tGallery('next')}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="32"
                                height="32"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <polyline points="9 18 15 12 9 6" />
                            </svg>
                        </button>
                    </>
                )}

                {/* Compteur d'images et bouton de fermeture */}
                <div className="absolute bottom-4 right-4" data-lightbox-keep="">
                    {/* Affichage du compteur d'images et du bouton de fermeture groupés */}
                    <div className="flex items-center gap-3 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-white">
                        {/* Compteur d'images — `tabular-nums` fige la largeur, le bloc ne tressaute pas */}
                        <span className="text-sm font-semibold tabular-nums tracking-wide">
                            <span className="text-white">{currentIndex + 1}</span>
                            <span className="text-white/40 mx-1">/</span>
                            <span className="text-white/60">{images.length}</span>
                        </span>

                        {/* Fin séparateur vertical décoratif. */}
                        <span aria-hidden="true" className="w-px h-4 bg-white/15" />

                        {/* Bouton de fermeture */}
                        <button
                            onClick={onClose}
                            className="p-1 rounded-md hover:bg-white/10 transition-colors
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70
                                       cursor-pointer"
                            aria-label={tGallery('close')}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* ── Rail de vignettes : donne la profondeur de la série d'un coup d'œil ── */}
            {images.length > 1 && (
                // Centré en bas, visible dès `md`. Largeur limitée à 70 % de
                // l'écran : au-delà, le rail défile horizontalement, barre de
                // défilement masquée (Firefox : `scrollbar-width`, Chrome/Safari :
                // `::-webkit-scrollbar`).
                <div
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-2
                               p-2 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 max-w-[70vw] overflow-x-auto
                               [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    data-lightbox-keep=""
                >
                    {images.map((source, position) => (
                        <button
                            key={`${source}-${position}`}
                            // Accès direct : les vignettes simulaient auparavant autant de
                            // « suivant » ou « précédent » que d'images d'écart.
                            onClick={() => onGoTo(position)}
                            aria-label={thumbnailLabel(position + 1)}
                            // Signale la vignette de l'image affichée.
                            aria-current={position === currentIndex}
                            className={`relative shrink-0 h-12 w-16 rounded-lg overflow-hidden
                                        transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70
                                        cursor-pointer ${position === currentIndex
                                    ? 'ring-2 ring-white opacity-100 scale-100'
                                    : 'opacity-40 hover:opacity-80 scale-95 hover:scale-100'
                                }`}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={source} alt="" className="h-full w-full object-cover" draggable={false} />
                        </button>
                    ))}
                </div>
            )}

            {/* Aide clavier, affichée à partir de la largeur tablette : sur téléphone,
                elle ne sert à rien et débordait de l'écran (une ligne insécable). */}
            <div className="absolute bottom-[5.5rem] left-1/2 -translate-x-1/2 pointer-events-none hidden md:block
                            text-white/60 text-[11px] tracking-[0.14em] uppercase font-medium whitespace-nowrap">
                {tGallery('keyboardHint')}
            </div>
        </motion.div>,
        document.body
    );
};

export default ImageLightbox;