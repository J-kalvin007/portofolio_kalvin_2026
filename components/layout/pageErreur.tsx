'use client';

/**
 * @file pageErreur.tsx
 * @description Page d'erreur commune (404 et erreurs d'exécution) — direction « Reçu ».
 *
 * @architecture
 * - Utilisé par `app/[locale]/not-found.tsx` (adresse inconnue, dans le layout).
 * - Utilisé par `app/[locale]/error.tsx` (erreur d'affichage, dans le layout).
 * - Utilisé par `app/not-found.tsx` et `app/global-error.tsx` (hors layout).
 *
 * Présentée comme un billet refusé : code, tampon, explication, actions.
 * Les couleurs suivent le thème du visiteur (l'ancienne version imposait un
 * fond noir et un or codé en dur, un robot animé Lottie et un champ
 * d'étoiles). Tous les styles propres à cette page sont dans `globals.css`
 * (`.err-*`) : Next.js intègre les écrans d'erreur à chaque page, une feuille
 * dédiée serait préchargée partout sans être utilisée.
 *
 * Aucun hook de traduction, volontairement : ce composant sert aussi
 * `global-error.tsx`, qui s'affiche précisément quand le fournisseur i18n a
 * échoué. La langue est lue sur l'attribut `lang` du document.
 */

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { useClientSnapshot, useIsClient } from '@/hooks/useClientSnapshot';

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ MINUTERIE DE REDIRECTION (page 404 uniquement)
   ═══════════════════════════════════════════════════════════════════════════ */

/** Durée du compte à rebours, en secondes. */
const REDIRECT_DELAY = 5;

/** Périmètre du cercle de progression : 2 × π × r, pour r = 10. */
const RING_CIRCUMFERENCE = 62.83;

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ LIBELLÉS
   ═══════════════════════════════════════════════════════════════════════════ */
const UI_STRINGS = {
  fr: {
    defaultTitle: 'Page introuvable',
    defaultMessage: "Cette adresse ne correspond à aucune page du site. Elle a peut-être été déplacée, ou l’adresse comporte une erreur de frappe.",
    stampNotFound: 'Introuvable',
    stampError: 'Erreur',
    home: "Retour à l’accueil",
    retry: 'Réessayer',
    previous: 'Page précédente',
    redirectIn: (s: number) => `Redirection vers l’accueil dans ${s} s`,
    cancel: 'Annuler la redirection',
  },
  en: {
    defaultTitle: 'Page not found',
    defaultMessage: 'This address does not match any page on the site. It may have moved, or the address contains a typo.',
    stampNotFound: 'Not found',
    stampError: 'Error',
    home: 'Back to home',
    retry: 'Try again',
    previous: 'Previous page',
    redirectIn: (s: number) => `Redirecting to the home page in ${s}s`,
    cancel: 'Cancel redirect',
  },
} as const;

/** Langues prises en charge par cette page : les clés de `UI_STRINGS` (« fr » | « en »). */
type ErrorLocale = keyof typeof UI_STRINGS;
/** Langue utilisée tant que la vraie n'est pas connue (rendu serveur) ou si elle est inconnue. */
const FALLBACK_LOCALE: ErrorLocale = 'fr';

/** Langue posée sur `<html lang>` par l'appelant, si elle est connue. */
const readDocumentLocale = (): ErrorLocale => {
  const documentLocale = document.documentElement.lang;
  return documentLocale in UI_STRINGS ? (documentLocale as ErrorLocale) : FALLBACK_LOCALE;
};

/**
 * Réglages d'une animation d'entrée (`.err-rise`, voir `app/globals.css`).
 *
 * Les valeurs passent par des variables CSS plutôt que par des classes : un
 * seul jeu de règles CSS sert ainsi tous les éléments, chacun avec son délai.
 *
 * @param delay - Retard avant le début de l'animation, en secondes.
 * @param shift - Distance verticale de départ (ex. `'16px'` : l'élément monte
 *                de 16 px en apparaissant). `'0px'` = simple fondu.
 * @returns Un objet `style` React portant `--err-delay` et `--err-shift`.
 */
const rise = (delay: number, shift = '0px') =>
  ({ '--err-delay': `${delay}s`, '--err-shift': shift }) as React.CSSProperties;

/** Actions sur le papier du billet : même contraste dans les deux thèmes. */
const ACTION_BASE =
  'inline-flex items-center justify-center rounded-control px-5 py-3 text-[0.9375rem] font-semibold cursor-pointer transition-colors duration-(--motion-fast) ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stamp';
const ACTION_PRIMARY = `${ACTION_BASE} bg-stamp text-white hover:bg-stamp/90`;
const ACTION_SECONDARY = `${ACTION_BASE} border border-paper-line text-paper-ink hover:border-paper-ink`;

/** Propriétés acceptées par `PageErreur`. Toutes sont facultatives. */
interface PageErreurProps {
  /** Code affiché en grand (« 404 »). Absent pour une erreur d'exécution. */
  code?: string;
  /** Titre principal (`<h1>`). À défaut : « Page introuvable ». */
  title?: string;
  /** Paragraphe d'explication sous le titre. À défaut : message 404 générique. */
  message?: string;
  /** Fourni par un périmètre d'erreur Next.js : propose de réessayer. */
  reset?: () => void;
}

/**
 * Billet d'erreur affiché au centre de l'écran.
 *
 * Deux modes, choisis par la présence de `reset` :
 * - **404** (`reset` absent) : boutons « Retour à l'accueil » et « Page
 *   précédente », plus un compte à rebours qui ramène à l'accueil ;
 * - **erreur d'exécution** (`reset` fourni) : boutons « Retour à l'accueil »
 *   et « Réessayer », sans redirection automatique.
 */
export default function PageErreur({ code, title, message, reset }: PageErreurProps) {
  // Routeur de Next.js (et non de next-intl) : ce composant peut s'afficher
  // hors du contexte de langue, où le routeur localisé n'existe pas.
  const router = useRouter();
  // Secondes restantes avant la redirection automatique.
  const [countdown, setCountdown] = useState(REDIRECT_DELAY);
  // Vrai tant que le pointeur survole le billet ou qu'un bouton a le focus.
  const [isPaused, setIsPaused] = useState(false);
  // Vrai dès que le visiteur a cliqué sur « × » : plus aucune redirection.
  const [isCancelled, setIsCancelled] = useState(false);

  // Repli au rendu serveur, langue réelle ensuite, sans écart d'hydratation.
  const locale = useClientSnapshot(readDocumentLocale, FALLBACK_LOCALE);
  const strings = UI_STRINGS[locale];
  // Accueil dans la langue courante : « / » repassait par la détection de langue.
  const homeUrl = `/${locale}`;

  /**
   * La présence de `reset` signifie que l'appelant est un périmètre d'erreur :
   * le visiteur a une action à sa disposition — réessayer — et l'emmener
   * ailleurs de force la lui retirerait. La redirection automatique ne
   * concerne donc que la page 404.
   */
  const shouldAutoRedirect = !reset;
  // Le décompte n'est affiché qu'une fois la page interactive : rendu dans le
  // HTML initial, son bouton « Annuler » pouvait être cliqué avant l'hydratation
  // — clic perdu, puis redirection malgré tout. Sans JavaScript, aucune
  // redirection n'a lieu : elle n'est donc pas annoncée.
  const isInteractive = useIsClient();
  const showCountdown = isInteractive && shouldAutoRedirect && !isCancelled;

  /** Décompte seconde par seconde : un délai par tic, arrêté à zéro ou en pause. */
  useEffect(() => {
    if (!shouldAutoRedirect || isCancelled || isPaused || countdown <= 0) return;
    const timeout = setTimeout(() => setCountdown((previous) => previous - 1), 1000);
    return () => clearTimeout(timeout);
  }, [countdown, isPaused, isCancelled, shouldAutoRedirect]);

  /**
   * Redirection à zéro. `replace` et non `push` : sinon, revenir en arrière
   * depuis l'accueil ramenait sur la 404, qui relançait le décompte.
   */
  useEffect(() => {
    if (!shouldAutoRedirect || isCancelled || countdown > 0) return;
    router.replace(homeUrl);
  }, [countdown, isCancelled, shouldAutoRedirect, homeUrl, router]);

  /**
   * Bouton « Retour à l'accueil ». Le décompte est d'abord annulé : sinon,
   * l'effet ci-dessus pourrait déclencher une seconde navigation pendant
   * que la première est en cours.
   */
  const goHome = () => {
    setIsCancelled(true);
    router.replace(homeUrl);
  };

  /** Toute interaction avec le billet suspend le décompte (WCAG 2.2.1). */
  const pauseCountdown = useCallback(() => setIsPaused(true), []);
  const resumeCountdown = useCallback(() => setIsPaused(false), []);

  // Avancement du décompte, de 0 (début) à 1 (redirection) : pilote le
  // remplissage de l'anneau SVG.
  const progress = (REDIRECT_DELAY - countdown) / REDIRECT_DELAY;

  return (
    // Plein écran moins la hauteur de la barre de navigation (4rem). `svh`
    // (small viewport height) ignore la barre d'adresse mobile qui se replie,
    // et évite ainsi un saut de mise en page au défilement.
    <div className="grid min-h-[calc(100svh-4rem)] place-items-center bg-canvas px-4 pb-16 pt-28 text-ink sm:px-6">
      {/* Le billet. Survol, sortie et focus pilotent la pause du décompte.
          `onFocusCapture` (phase de capture) réagit au focus de n'importe quel
          bouton à l'intérieur, pas seulement du conteneur lui-même. */}
      <div
        className="err-rise err-ticket w-full max-w-[30rem]"
        style={rise(0, '16px')}
        onPointerEnter={pauseCountdown}
        onPointerLeave={resumeCountdown}
        onFocusCapture={pauseCountdown}
      >
        <div className="err-paper">
          {/* `flex-wrap` : sur un écran de 320 px, le code et le tampon —
              insécable — ne tiennent pas côte à côte. Sans retour à la ligne,
              ils imposaient leur largeur au billet, qui dépassait l'écran de
              14 px : toute la page défilait de travers. Le tampon passe alors
              sous le code, toujours calé à droite (`margin-left: auto`, dans
              `globals.css`). Dès que la largeur le permet, les deux tiennent
              sur une seule ligne, comme avant. */}
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            {/* Grand numéro décoratif : masqué aux lecteurs d'écran, le titre
                <h1> dit déjà la même chose en toutes lettres. */}
            {code && <p className="err-code" aria-hidden="true">{code}</p>}
            {/* Tampon incliné, qui apparaît 0,35 s après le billet. */}
            <p className="err-stamp err-rise" style={rise(0.35)}>
              {code ? strings.stampNotFound : strings.stampError}
            </p>
          </div>

          {/* `??` : texte fourni par l'appelant, sinon texte par défaut. */}
          <h1 className="mt-4 text-heading font-bold text-balance">{title ?? strings.defaultTitle}</h1>
          <p className="mt-3 text-pretty text-paper-muted">{message ?? strings.defaultMessage}</p>

          {/* Bandeau du compte à rebours (404 uniquement, après hydratation). */}
          {showCountdown && (
            <div className="mt-6 flex items-center gap-3 border-y border-dashed border-paper-line py-3">
              {/* Anneau de progression. `-rotate-90` fait partir le tracé de
                  midi au lieu de 3 h. Technique : un trait pointillé dont
                  le tiret fait tout le périmètre ; en décalant ce tiret
                  (`strokeDashoffset`), on révèle progressivement le cercle. */}
              <svg className="h-6 w-6 shrink-0 -rotate-90" viewBox="0 0 24 24" aria-hidden="true">
                {/* Piste de fond, toujours complète. */}
                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" className="text-paper-line" />
                {/* Arc coloré, qui se remplit avec `progress`. */}
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
                  className="err-ring text-stamp"
                />
              </svg>
              {/* `aria-live="polite"` : le lecteur d'écran annonce le nouveau
                  nombre sans interrompre ce qu'il lit. `tabular-nums` donne à
                  tous les chiffres la même largeur : le texte ne tressaute pas. */}
              <span aria-live="polite" className="flex-1 text-caption font-medium tabular-nums">
                {strings.redirectIn(countdown)}
              </span>
              {/* Bouton « × » : annule définitivement la redirection. Icône
                  seule, d'où `aria-label` (lecteurs d'écran) et `title`
                  (infobulle au survol). */}
              <button
                type="button"
                onClick={() => setIsCancelled(true)}
                aria-label={strings.cancel}
                title={strings.cancel}
                className="cursor-pointer rounded-control p-1.5 text-paper-muted transition-colors hover:text-paper-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stamp"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Actions : empilées sur mobile, côte à côte dès `sm`. */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={goHome} className={ACTION_PRIMARY}>
              {strings.home}
            </button>
            {/* Seconde action : « Réessayer » si l'appelant sait relancer le
                rendu (erreur d'exécution), sinon « Page précédente » (404). */}
            {reset ? (
              <button type="button" onClick={reset} className={ACTION_SECONDARY}>
                {strings.retry}
              </button>
            ) : (
              <button type="button" onClick={() => window.history.back()} className={ACTION_SECONDARY}>
                {strings.previous}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
