'use client';

/**
 * @file BookingCalendar.tsx
 * @description Prise de rendez-vous : un calendrier, les créneaux du jour
 * choisi, et le formulaire de demande — en trois temps numérotés.
 *
 * @architecture
 * **Le navigateur ne connaît aucune règle de disponibilité.** Il demande à
 * l'API (`/api/rendezvous`) la liste des créneaux libres et se contente de
 * l'afficher : les jours absents de cette liste sont grisés, sans que le
 * client ait à convertir un fuseau ni à deviner une heure de fermeture. Rien
 * ne peut donc diverger entre ce qui est proposé et ce qui est acceptable.
 *
 * La liste est relue à l'ouverture de la page et après chaque demande : un
 * créneau réservé — ici ou ailleurs dans l'agenda de Kalvin — disparaît du
 * calendrier sans rechargement.
 *
 * @remarks **Les heures sont celles de Lomé (UTC+0).** Un visiteur dans un
 * autre fuseau voit en plus l'heure qu'il sera chez lui : c'est la question
 * qu'il se poserait sinon, et la réponse dépend de son propre navigateur.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm, type RegisterOptions } from 'react-hook-form';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarCheck2, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Loader2, XCircle } from 'lucide-react';
import { BOOKING_LIMITS, MEETING_CHANNELS, type MeetingChannel } from '@/lib/booking/contract';
import { EMAIL_PATTERN, HONEYPOT_FIELD } from '@/lib/contact';
import { padNumber } from '@/lib/format';
import { BUTTON_PRIMARY, OVERLINE } from '@/components/ui/styles';
import './booking.css';

/** Réponse de `GET /api/rendezvous`. */
interface Availability {
  /** Fuseau de référence des créneaux (« Africa/Lome »). */
  timeZone: string;
  /** Durée d'un rendez-vous, en minutes. */
  slotMinutes: number;
  /** Délai de prévenance : aucun créneau n'est proposé avant N heures. */
  noticeHours: number;
  /** `true` si les créneaux tiennent compte de l'agenda réel. */
  synced: boolean;
  /** Créneaux libres par journée : `{ '2026-10-06': ['09:00', …] }`. */
  days: Record<string, string[]>;
}

/**
 * Champs du formulaire de demande (étape 03). La date et l'heure n'y figurent
 * pas : elles viennent des étapes 01 et 02 et sont ajoutées à l'envoi.
 */
interface BookingFields {
  name: string;
  email: string;
  /** Facultatif : utile si le canal choisi est le téléphone ou WhatsApp. */
  phone?: string;
  /** Moyen de se parler (visio, téléphone…), voir `MEETING_CHANNELS`. */
  channel: MeetingChannel;
  subject: string;
  /** Facultatif : contexte libre de la demande. */
  message?: string;
  /** Pot de miel anti-robot : doit rester vide. */
  [HONEYPOT_FIELD]?: string;
}

/** Créneau confirmé, tel que l'API le renvoie. */
interface Confirmation {
  /** Jour au format « AAAA-MM-JJ ». */
  day: string;
  /** Heure de Lomé au format « HH:MM ». */
  time: string;
  /** Contenu du fichier `.ics`, proposé au visiteur en téléchargement. */
  invite: string;
}

/**
 * Classes communes aux champs de saisie — identiques à celles du formulaire
 * de message (ContactForm.tsx) : bordure rouge si `aria-invalid="true"`,
 * neutre si `"false"`, halo coloré au focus.
 */
const FIELD =
  'w-full rounded-control border bg-canvas px-4 py-3 text-body text-ink placeholder:text-ink-faint ' +
  'transition-[border-color,box-shadow] duration-(--motion-fast) ' +
  'focus:border-focus focus:outline-none focus:ring-3 focus:ring-focus/20 ' +
  'aria-invalid:border-danger aria-invalid:focus:ring-danger/20 ' +
  'aria-[invalid=false]:border-line aria-[invalid=false]:hover:border-line-strong';

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ OUTILS DE DATE
   Toutes les dates du calendrier sont construites en UTC : Lomé n'a aucun
   décalage ni heure d'été, l'heure UTC **est** l'heure locale de Kalvin. Le
   fuseau du visiteur ne peut donc pas décaler la grille d'un jour.
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Clé de journée « AAAA-MM-JJ » d'une date, lue en UTC.
 * C'est le format des clés de `Availability.days` et de l'attribut `data-day`.
 * Exemple : 6 octobre 2026 → « 2026-10-06 » (`padNumber` ajoute le zéro).
 */
const dayKey = (date: Date): string =>
  [date.getUTCFullYear(), padNumber(date.getUTCMonth() + 1), padNumber(date.getUTCDate())].join('-');

/**
 * Instant précis d'un créneau (Lomé = UTC), en millisecondes depuis 1970.
 * Le « Z » final indique explicitement l'UTC : sans lui, `Date.parse`
 * interpréterait l'heure dans le fuseau du visiteur.
 */
const instantOf = (day: string, time: string): number => Date.parse(`${day}T${time}:00Z`);

/** Lundi de la semaine contenant cette date, en UTC. */
function mondayOf(date: Date): Date {
  const copy = new Date(date);
  // `getUTCDay()` : 0 = dimanche. On ramène dimanche en fin de semaine.
  // Nombre de jours à reculer : lundi → 0, mardi → 1, …, dimanche → 6.
  const shift = (copy.getUTCDay() + 6) % 7;
  copy.setUTCDate(copy.getUTCDate() - shift);
  return copy;
}

/**
 * Module de prise de rendez-vous en trois étapes, affichées côte à côte sur
 * grand écran et empilées sur mobile :
 * - **01 · La date**  — calendrier mensuel ; seuls les jours avec des
 *   créneaux libres sont cliquables ;
 * - **02 · L'heure**  — les créneaux libres du jour choisi ;
 * - **03 · Les coordonnées** — nom, e-mail, sujet, canal, puis envoi.
 *
 * Après un envoi réussi, le module est remplacé par un écran de confirmation
 * proposant l'invitation `.ics` à ajouter à son agenda.
 */
export default function BookingCalendar() {
  const t = useTranslations('contact_page.booking');
  // Messages d'erreur partagés avec le formulaire de message.
  const tValidation = useTranslations('contact_page.validation');
  const locale = useLocale();

  // ── État du composant ──────────────────────────────────────────────────
  // Créneaux libres reçus de l'API ; `null` tant qu'ils ne sont pas chargés.
  const [availability, setAvailability] = useState<Availability | null>(null);
  // Vrai si le chargement des créneaux a échoué (affiche « Réessayer »).
  const [loadFailed, setLoadFailed] = useState(false);
  // Compteur dont l'unique rôle est de relancer le chargement : l'incrémenter
  // change la dépendance de l'effet ci-dessous, qui s'exécute à nouveau.
  const [reloadToken, setReloadToken] = useState(0);
  // N'importe quelle date du mois actuellement affiché ; `null` avant le
  // premier chargement (on ne sait pas encore quel mois ouvrir).
  const [monthCursor, setMonthCursor] = useState<Date | null>(null);
  // Jour choisi à l'étape 01, au format « AAAA-MM-JJ ».
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  // Heure choisie à l'étape 02, au format « HH:MM ».
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  // Vrai pendant l'envoi de la demande.
  const [isSending, setIsSending] = useState(false);
  // Message d'erreur d'envoi à afficher sous le bouton.
  const [sendError, setSendError] = useState<string | null>(null);
  // Créneau confirmé : quand il est défini, l'écran de confirmation s'affiche.
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  // Référence vers la grille des jours, pour y déplacer le focus au clavier.
  const gridRef = useRef<HTMLDivElement>(null);

  /* ── Disponibilités ─────────────────────────────────────────────────────
     Relues à l'ouverture, puis après chaque demande acceptée. */
  useEffect(() => {
    // Permet d'annuler la requête si le composant est démonté (ou si un
    // nouveau chargement démarre) avant la réponse : évite de mettre à jour
    // l'état d'un composant qui n'existe plus.
    const controller = new AbortController();

    fetch('/api/rendezvous', { signal: controller.signal, headers: { Accept: 'application/json' } })
      // Un statut HTTP d'erreur ne fait pas échouer `fetch` : on le
      // transforme nous-mêmes en échec pour tomber dans le `.catch`.
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: Availability) => {
        setAvailability(data);
        setLoadFailed(false);
        // Le calendrier s'ouvre sur le mois du premier créneau libre : c'est
        // la seule page où le visiteur n'a rien à chercher.
        // Le format « AAAA-MM-JJ » se trie correctement par ordre alphabétique.
        const first = Object.keys(data.days).sort()[0];
        // Aucun créneau du tout : on ouvre sur le mois en cours.
        setMonthCursor(first ? new Date(`${first}T00:00:00Z`) : new Date());
      })
      .catch((error) => {
        // Annulation volontaire (démontage) : ce n'est pas une panne.
        if (error instanceof Error && error.name === 'AbortError') return;
        setLoadFailed(true);
      });

    // Nettoyage : annule la requête en cours si l'effet est relancé ou démonté.
    return () => controller.abort();
  }, [reloadToken]);

  /* Mémorisé : sans cela, l'objet vide de repli serait neuf à chaque rendu et
     ferait recalculer les mois ouverts pour rien. */
  const days = useMemo(() => availability?.days ?? {}, [availability]);
  // Créneaux de la journée choisie (liste vide si aucun jour n'est choisi).
  const slotsOfSelectedDay = selectedDay ? (days[selectedDay] ?? []) : [];

  /* ── Grille du mois affiché ─────────────────────────────────────────────
     Six semaines complètes, toujours : la hauteur du calendrier ne saute pas
     d'un mois à l'autre. */
  const weeks = useMemo(() => {
    if (!monthCursor) return [];

    // La grille commence au lundi de la semaine qui contient le 1er du mois :
    // les premières cases peuvent donc appartenir au mois précédent.
    const firstOfMonth = new Date(Date.UTC(monthCursor.getUTCFullYear(), monthCursor.getUTCMonth(), 1));
    const start = mondayOf(firstOfMonth);

    // Tableau 6 × 7 : 6 semaines de 7 jours, chaque case étant une Date.
    return Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, weekday) => {
        const date = new Date(start);
        date.setUTCDate(start.getUTCDate() + week * 7 + weekday);
        return date;
      }),
    );
  }, [monthCursor]);

  /** Mois ouverts à la navigation : ceux qui contiennent au moins un créneau. */
  const openMonths = useMemo(() => {
    // `Set` : chaque mois « AAAA-MM » n'est compté qu'une fois.
    const months = new Set<string>();
    for (const day of Object.keys(days)) months.add(day.slice(0, 7));
    return [...months].sort();
  }, [days]);

  // Position du mois affiché dans la liste des mois ouverts, et mois voisins.
  // Les flèches sautent directement au mois ouvert précédent/suivant : un
  // mois sans aucun créneau n'est jamais affiché pour rien.
  const monthKey = monthCursor ? dayKey(monthCursor).slice(0, 7) : '';
  const monthIndex = openMonths.indexOf(monthKey);
  // `null` = pas de mois avant/après : la flèche correspondante est désactivée.
  const previousMonth = monthIndex > 0 ? openMonths[monthIndex - 1] : null;
  const nextMonth = monthIndex >= 0 && monthIndex < openMonths.length - 1 ? openMonths[monthIndex + 1] : null;

  /** Affiche le mois « AAAA-MM » donné ; ne fait rien si `key` est `null`. */
  const goToMonth = (key: string | null) => {
    if (key) setMonthCursor(new Date(`${key}-01T00:00:00Z`));
  };

  /* ── Libellés de date, dans la langue de l'interface ────────────────────
     Tirés d'`Intl` plutôt que du catalogue de traductions : les noms de mois
     et de jours n'ont pas à être recopiés à la main dans chaque langue. */
  // Anglais britannique plutôt qu'américain : semaine au lundi et ordre
  // « jour mois », cohérents avec la grille et avec la version française.
  const intlLocale = locale === 'en' ? 'en-GB' : 'fr-FR';
  /**
   * Formate une date dans la langue de l'interface. `timeZone: 'UTC'` est
   * indispensable : nos dates sont construites en UTC ; formatées dans le
   * fuseau du visiteur, elles pourraient basculer sur le jour d'avant.
   */
  const formatIn = useCallback(
    (date: Date, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(intlLocale, { timeZone: 'UTC', ...options }).format(date),
    [intlLocale],
  );

  // En-têtes de colonnes du calendrier, du lundi au dimanche :
  // `short` = initiale affichée (« L », « M »…), `long` = nom complet.
  const weekdayLabels = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        // 2024-01-01 est un lundi : la semaine commence donc au bon jour.
        const date = new Date(Date.UTC(2024, 0, 1 + index));
        return { short: formatIn(date, { weekday: 'narrow' }), long: formatIn(date, { weekday: 'long' }) };
      }),
    [formatIn],
  );

  /* ── Heure chez le visiteur ─────────────────────────────────────────────
     Lue après le montage : le serveur ne peut pas connaître le fuseau du
     navigateur, et le deviner produirait un écart d'hydratation. */
  // Fuseau du visiteur ; reste `null` s'il est déjà à Lomé (rien à convertir).
  const [visitorZone, setVisitorZone] = useState<string | null>(null);
  useEffect(() => {
    // Fuseau IANA configuré dans le système du visiteur (ex. « Europe/Paris »).
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone && zone !== 'Africa/Lome') setVisitorZone(zone);
    // Tableau de dépendances vide : exécuté une seule fois, après le montage.
  }, []);

  /**
   * Heure du créneau chez le visiteur, ou `null` si elle tombe à la même
   * heure : répéter « ≈ 09:00 chez vous » sous « 09:00 » n'apprend rien.
   */
  const visitorTime = (day: string, time: string): string | null => {
    // Sans `timeZone` explicite, Intl formate dans le fuseau du navigateur :
    // c'est précisément l'heure « chez le visiteur » que l'on veut.
    const local = new Intl.DateTimeFormat(intlLocale, { hour: '2-digit', minute: '2-digit' }).format(new Date(instantOf(day, time)));
    // Les espaces sont retirés avant comparaison (certains formats en
    // insèrent, parfois insécables) pour comparer « 09:00 » à « 09:00 ».
    return local.replace(/\s/g, '') === time ? null : local;
  };

  /* ── Choix d'une journée ────────────────────────────────────────────────── */
  /**
   * Sélectionne une journée. L'heure éventuellement choisie est effacée :
   * elle appartenait à un autre jour et n'y est peut-être pas disponible.
   */
  const chooseDay = (key: string) => {
    setSelectedDay(key);
    setSelectedTime(null);
    setSendError(null);
  };

  /**
   * Flèches du clavier : déplacement de jour en jour dans la grille.
   * @param from      - Jour qui a actuellement le focus.
   * @param deltaDays - Décalage : ±1 (gauche/droite) ou ±7 (haut/bas).
   */
  const moveFocus = (from: Date, deltaDays: number) => {
    const target = new Date(from);
    // `setUTCDate` gère seul les débordements : le 31 + 1 devient le 1er du
    // mois suivant.
    target.setUTCDate(target.getUTCDate() + deltaDays);
    // Recherche du bouton du jour cible grâce à son attribut `data-day`.
    const button = gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(target)}"]`);
    if (button) {
      button.focus();
      return;
    }
    // Jour absent de la grille : on change de mois et le focus suivra au rendu.
    goToMonth(dayKey(target).slice(0, 7));
  };

  /* ── Formulaire ─────────────────────────────────────────────────────────── */
  // Le canal « visio » est coché par défaut : c'est le plus courant, et un
  // groupe de boutons radio doit toujours avoir une valeur.
  const { register, handleSubmit, formState: { errors }, reset } = useForm<BookingFields>({
    defaultValues: { channel: 'video' },
  });

  /** Règles « obligatoire + longueur min/max » d'un champ texte. */
  const lengthRules = (min: number, max: number, minMessage: string, maxMessage: string): RegisterOptions<BookingFields> => ({
    required: minMessage,
    minLength: { value: min, message: minMessage },
    maxLength: { value: max, message: maxMessage },
  });

  /**
   * Envoie la demande de rendez-vous. Appelée par react-hook-form uniquement
   * si les champs sont valides.
   *
   * Réponses possibles de l'API :
   * - 2xx → demande acceptée : écran de confirmation ;
   * - 409 → créneau pris entre-temps : message + relecture des créneaux ;
   * - autre → message d'erreur du serveur (ou texte générique).
   */
  const onSubmit = async (values: BookingFields) => {
    // Garde-fou : le bouton est déjà désactivé sans date ni heure.
    if (!selectedDay || !selectedTime) return;

    setIsSending(true);
    setSendError(null);

    try {
      const response = await fetch('/api/rendezvous', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Champs du formulaire + créneau choisi + langue (pour les e-mails).
        body: JSON.stringify({ ...values, day: selectedDay, time: selectedTime, locale }),
      });
      // Corps illisible (pas du JSON) : objet vide plutôt qu'une exception.
      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        // On mémorise le créneau AVANT de vider la sélection, pour l'afficher.
        setConfirmation({ day: selectedDay, time: selectedTime, invite: result.invite ?? '' });
        reset();
        setSelectedTime(null);
        // Les disponibilités sont relues : le créneau retenu disparaît.
        setReloadToken((token) => token + 1);
      } else {
        setSendError(result.message || t('sendError'));
        // Créneau pris entre-temps : la liste est rafraîchie sous les yeux.
        if (response.status === 409) setReloadToken((token) => token + 1);
      }
    } catch {
      // Requête impossible (hors ligne, serveur injoignable).
      setSendError(t('networkError'));
    } finally {
      setIsSending(false);
    }
  };

  /* ═══════════════════════════════════════════════════════════════════════
     ▌ ÉTAT : DEMANDE ENVOYÉE
     ═══════════════════════════════════════════════════════════════════════ */

  if (confirmation) {
    // Date du rendez-vous à minuit UTC, pour en formater le jour.
    const date = new Date(`${confirmation.day}T00:00:00Z`);
    // Lien « data: » : le fichier .ics est contenu dans l'URL elle-même,
    // aucun aller-retour au serveur n'est nécessaire pour le télécharger.
    // `encodeURIComponent` protège les retours à la ligne et caractères spéciaux.
    const inviteHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(confirmation.invite)}`;

    return (
      <section aria-labelledby="booking-title" className="bk">
        <BookingHeading id="booking-title" />
        {/* `role="status"` : le lecteur d'écran annonce la confirmation. */}
        <div className="bk-done" role="status">
          <CheckCircle2 aria-hidden="true" className="bk-done-icon" />
          <p className="bk-done-title">{t('confirmed.title')}</p>
          <p className="bk-done-slot">
            {formatIn(date, { weekday: 'long', day: 'numeric', month: 'long' })} · {confirmation.time}
          </p>
          <p className="bk-done-text">{t('confirmed.text')}</p>
          <div className="bk-done-actions">
            {/* Bouton d'invitation affiché seulement si l'API en a fourni une. */}
            {confirmation.invite && (
              <a className={BUTTON_PRIMARY} href={inviteHref} download="rendez-vous.ics">
                <CalendarCheck2 aria-hidden="true" className="h-[1.1em] w-[1.1em]" />
                {t('confirmed.ics')}
              </a>
            )}
            {/* « Prendre un autre rendez-vous » : revient au calendrier. */}
            <button type="button" className="bk-link" onClick={() => setConfirmation(null)}>
              {t('confirmed.again')}
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════
     ▌ ÉTAT COURANT : CHOISIR, PUIS DEMANDER
     ═══════════════════════════════════════════════════════════════════════ */

  return (
    <section aria-labelledby="booking-title" className="bk">
      <BookingHeading id="booking-title" />

      <div className="bk-grid">
        {/* ── 01 · La date ─────────────────────────────────────────────── */}
        <div className="bk-panel">
          <p className="bk-step"><span className="bk-step-num">01</span>{t('steps.date')}</p>

          {/* Trois cas : échec du chargement → chargement en cours → calendrier. */}
          {loadFailed ? (
            <div className="bk-empty">
              <p>{t('loadError')}</p>
              <button type="button" className="bk-link" onClick={() => setReloadToken((token) => token + 1)}>
                {t('retry')}
              </button>
            </div>
          ) : !availability || !monthCursor ? (
            <p className="bk-empty" aria-live="polite">
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
              {t('loading')}
            </p>
          ) : (
            <>
              {/* Barre de mois : ‹ Octobre 2026 › */}
              <div className="bk-month">
                <button
                  type="button"
                  className="bk-month-step"
                  onClick={() => goToMonth(previousMonth)}
                  disabled={!previousMonth}
                  aria-label={t('previousMonth')}
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                </button>
                {/* `aria-live` : le nouveau mois est annoncé après un clic sur une flèche. */}
                <p className="bk-month-name" aria-live="polite">
                  {formatIn(monthCursor, { month: 'long', year: 'numeric' })}
                </p>
                <button
                  type="button"
                  className="bk-month-step"
                  onClick={() => goToMonth(nextMonth)}
                  disabled={!nextMonth}
                  aria-label={t('nextMonth')}
                >
                  <ChevronRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              {/* Grille des jours. Chaque jour est un vrai <button> : il est
                  atteignable à la tabulation et activable avec Entrée/Espace. */}
              <div className="bk-cal" role="group" aria-label={t('steps.date')} ref={gridRef}>
                {/* En-têtes L M M J V S D : masqués aux lecteurs d'écran, car
                    le nom complet du jour figure déjà dans l'aria-label de
                    chaque bouton. */}
                <div className="bk-cal-row bk-cal-head" aria-hidden="true">
                  {weekdayLabels.map((weekday, index) => (
                    <span key={index}>{weekday.short}</span>
                  ))}
                </div>

                {weeks.map((week, weekIndex) => (
                  <div key={weekIndex} className="bk-cal-row">
                    {week.map((date) => {
                      const key = dayKey(date);
                      // Nombre de créneaux libres ce jour-là (0 = jour grisé).
                      const free = days[key]?.length ?? 0;
                      // Faux pour les cases qui débordent sur le mois voisin.
                      const inMonth = date.getUTCMonth() === monthCursor.getUTCMonth();

                      return (
                        <button
                          key={key}
                          type="button"
                          // Repère utilisé par `moveFocus` pour retrouver ce bouton.
                          data-day={key}
                          className="bk-day"
                          // Attribut présent (vide) = jour hors du mois : estompé en CSS.
                          data-outside={inMonth ? undefined : ''}
                          // Bouton « enfoncé » = jour sélectionné (annoncé comme tel).
                          aria-pressed={selectedDay === key}
                          disabled={free === 0}
                          onClick={() => chooseDay(key)}
                          onKeyDown={(event) => {
                            // Correspondance touche → décalage en jours.
                            const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
                            const delta = moves[event.key];
                            // Autre touche (Tab, Entrée…) : comportement normal.
                            if (delta === undefined) return;
                            // Empêche la page de défiler avec les flèches.
                            event.preventDefault();
                            moveFocus(date, delta);
                          }}
                          // Libellé complet lu par les lecteurs d'écran, ex. :
                          // « mardi 6 octobre — 4 créneaux libres ».
                          aria-label={`${formatIn(date, { weekday: 'long', day: 'numeric', month: 'long' })} — ${
                            free > 0 ? t('slotsAvailable', { count: free }) : t('noSlots')
                          }`}
                        >
                          <span className="bk-day-num">{date.getUTCDate()}</span>
                          {/* Pastille sous le numéro : « des créneaux sont libres ». */}
                          {free > 0 && <span className="bk-day-dot" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Rappel : les heures affichées sont celles de Lomé. */}
              <p className="bk-zone">{t('timeZoneNote')}</p>
            </>
          )}
        </div>

        {/* ── 02 · L'heure ─────────────────────────────────────────────── */}
        <div className="bk-panel">
          <p className="bk-step"><span className="bk-step-num">02</span>{t('steps.time')}</p>

          {/* Tant qu'aucun jour n'est choisi : invitation à en choisir un. */}
          {!selectedDay ? (
            <p className="bk-empty">{t('pickDayFirst')}</p>
          ) : (
            <>
              {/* Rappel du jour choisi en toutes lettres. */}
              <p className="bk-chosen-day">
                {formatIn(new Date(`${selectedDay}T00:00:00Z`), { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              <ul className="bk-slots" aria-label={t('steps.time')}>
                {slotsOfSelectedDay.map((time) => (
                  <li key={time}>
                    <button
                      type="button"
                      className="bk-slot"
                      aria-pressed={selectedTime === time}
                      onClick={() => {
                        setSelectedTime(time);
                        setSendError(null);
                      }}
                    >
                      {/* Heure de Lomé, en grand. */}
                      <span className="bk-slot-time">{time}</span>
                      {/* Durée du rendez-vous (45 min si l'API ne l'a pas précisée). */}
                      <span className="bk-slot-length">{t('duration', { minutes: availability?.slotMinutes ?? 45 })}</span>
                      {/* Heure équivalente chez le visiteur, seulement si elle
                          diffère. Le `!` est sûr : la condition juste avant
                          garantit que la valeur n'est pas `null`. */}
                      {visitorZone && visitorTime(selectedDay, time) && (
                        <span className="bk-slot-yours">{t('yourTime', { time: visitorTime(selectedDay, time)! })}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* ── 03 · Les coordonnées ─────────────────────────────────────── */}
        <form className="bk-panel bk-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <p className="bk-step"><span className="bk-step-num">03</span>{t('steps.details')}</p>

          {/* Champs principaux. Les `id` sont préfixés « bk- » pour ne pas
              entrer en collision avec ceux du formulaire de message, présent
              sur la même page (un `id` doit être unique dans le document). */}
          <div className="bk-fields">
            <BookingField name="name" label={t('fields.name')} error={errors.name?.message}>
              <input
                id="bk-name"
                type="text"
                autoComplete="name"
                maxLength={BOOKING_LIMITS.nameMax}
                className={FIELD}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'bk-name-error' : undefined}
                {...register('name', lengthRules(BOOKING_LIMITS.nameMin, BOOKING_LIMITS.nameMax, tValidation('nameMin'), tValidation('nameMax', { max: BOOKING_LIMITS.nameMax })))}
              />
            </BookingField>

            <BookingField name="email" label={t('fields.email')} error={errors.email?.message}>
              <input
                id="bk-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                className={FIELD}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'bk-email-error' : undefined}
                {...register('email', { required: tValidation('emailInvalid'), pattern: { value: EMAIL_PATTERN, message: tValidation('emailInvalid') } })}
              />
            </BookingField>

            <BookingField name="phone" label={t('fields.phone')} hint={t('fields.optional')} error={errors.phone?.message}>
              <input
                id="bk-phone"
                type="tel"
                autoComplete="tel"
                maxLength={BOOKING_LIMITS.phoneMax}
                className={FIELD}
                aria-invalid={Boolean(errors.phone)}
                {...register('phone', { maxLength: { value: BOOKING_LIMITS.phoneMax, message: t('fields.phoneTooLong') } })}
              />
            </BookingField>

            <BookingField name="subject" label={t('fields.subject')} error={errors.subject?.message}>
              <input
                id="bk-subject"
                type="text"
                maxLength={BOOKING_LIMITS.subjectMax}
                className={FIELD}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'bk-subject-error' : undefined}
                {...register('subject', lengthRules(BOOKING_LIMITS.subjectMin, BOOKING_LIMITS.subjectMax, tValidation('subjectMin'), tValidation('subjectMax', { max: BOOKING_LIMITS.subjectMax })))}
              />
            </BookingField>
          </div>

          {/* Canal : quatre façons de se parler, toutes déjà proposées sur la page. */}
          <fieldset className="bk-channels">
            <legend className="bk-field-label">{t('fields.channel')}</legend>
            <div className="bk-channel-row">
              {/* Un bouton radio par canal ; le <label> englobant rend toute
                  la pastille cliquable. */}
              {MEETING_CHANNELS.map((channel) => (
                <label key={channel} className="bk-channel">
                  <input type="radio" value={channel} {...register('channel')} />
                  <span>{t(`channels.${channel}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <BookingField name="message" label={t('fields.message')} hint={t('fields.optional')} error={errors.message?.message}>
            <textarea
              id="bk-message"
              rows={4}
              maxLength={BOOKING_LIMITS.messageMax}
              className={`${FIELD} resize-y`}
              placeholder={t('fields.messagePlaceholder')}
              {...register('message', { maxLength: { value: BOOKING_LIMITS.messageMax, message: t('fields.messageTooLong') } })}
            />
          </BookingField>

          {/* Pot de miel : hors écran, hors tabulation, invisible aux lecteurs d'écran. */}
          <div aria-hidden="true" className="bk-honeypot">
            <label htmlFor={`bk-${HONEYPOT_FIELD}`}>Website</label>
            <input id={`bk-${HONEYPOT_FIELD}`} type="text" tabIndex={-1} autoComplete="off" {...register(HONEYPOT_FIELD)} />
          </div>

          {/* Récapitulatif : le créneau retenu, en clair, juste avant l'envoi. */}
          <div className="bk-recap" aria-live="polite">
            <p className="bk-recap-label">{t('recap')}</p>
            <p className="bk-recap-value">
              {selectedDay && selectedTime
                ? `${formatIn(new Date(`${selectedDay}T00:00:00Z`), { weekday: 'long', day: 'numeric', month: 'long' })} · ${selectedTime}`
                : t('recapEmpty')}
            </p>
          </div>

          {/* Envoi impossible tant qu'un jour ET une heure ne sont pas choisis,
              ou pendant un envoi en cours. Icône : spinner pendant l'envoi,
              calendrier sinon. */}
          <button type="submit" className={BUTTON_PRIMARY} disabled={!selectedDay || !selectedTime || isSending} aria-busy={isSending}>
            {isSending
              ? <Loader2 aria-hidden="true" className="h-[1.1em] w-[1.1em] animate-spin motion-reduce:animate-none" />
              : <CalendarDays aria-hidden="true" className="h-[1.1em] w-[1.1em]" />}
            {isSending ? t('submitting') : t('submit')}
          </button>

          {/* Zone d'erreur : `assertive` interrompt la lecture en cours, car
              le visiteur doit savoir tout de suite que sa demande a échoué. */}
          <div aria-live="assertive">
            {sendError && (
              <p role="alert" className="bk-error">
                <XCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                {sendError}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ EN-TÊTE DE LA SECTION
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * En-tête du module (sur-titre, titre, accroche), partagé par l'état courant
 * et l'écran de confirmation.
 * @param id - Identifiant du titre <h2>, référencé par `aria-labelledby`.
 */
function BookingHeading({ id }: { id: string }) {
  const t = useTranslations('contact_page.booking');

  return (
    <header className="bk-head">
      <p className={OVERLINE}>{t('overline')}</p>
      <h2 id={id} className="bk-title">{t('title')}</h2>
      <p className="bk-lead">{t('lead')}</p>
    </header>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ CHAMP
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Enveloppe d'un champ du formulaire de réservation : libellé (+ mention
 * « facultatif » éventuelle), contrôle, message d'erreur.
 *
 * @param name     - Nom du champ ; l'`id` du contrôle doit valoir `bk-${name}`.
 * @param label    - Libellé visible.
 * @param hint     - Mention discrète après le libellé (« facultatif »).
 * @param error    - Message d'erreur courant.
 * @param children - Le contrôle (<input> ou <textarea>).
 */
function BookingField({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bk-field">
      <label htmlFor={`bk-${name}`} className="bk-field-label">
        {label}
        {hint && <span className="bk-field-hint">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`bk-${name}-error`} className="bk-field-error">
          {error}
        </p>
      )}
    </div>
  );
}
