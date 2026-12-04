/**
 * @file app/api/rendezvous/route.ts
 * @description Demandes de rendez-vous : lecture des créneaux libres (GET) et
 * réservation (POST).
 *
 * @architecture
 * Tout le calcul des disponibilités vit **ici**, côté serveur. Le navigateur ne
 * reçoit qu'une liste de créneaux libres : il n'a aucune règle à appliquer,
 * aucun fuseau à convertir, et il ne peut donc rien proposer qui n'existe pas.
 *
 * La source des plages occupées est Google Agenda (`lib/booking/google-calendar`).
 * Si l'agenda n'est pas branché ou ne répond pas, la page continue de
 * fonctionner : les créneaux sont alors ceux des règles seules, et la demande
 * reste une **demande**, confirmée par Kalvin — c'est ce que dit la page.
 *
 * Un rendez-vous accepté produit trois choses, dans cet ordre :
 *  1. un événement dans l'agenda (si branché) — ce qui rend le créneau occupé
 *     pour le visiteur suivant, sans base de données ;
 *  2. un e-mail à Kalvin, avec le fichier `.ics` en pièce jointe (transport
 *     choisi par `lib/mailer.ts`) ;
 *  3. le même `.ics` renvoyé au visiteur, qui peut l'ajouter à son agenda.
 *
 * @remarks Le créneau est **revérifié avant écriture**. Une page laissée
 * ouverte une heure affiche des créneaux qui ne sont peut-être plus libres ;
 * sans cette vérification, deux visiteurs pourraient réserver le même.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { escapeHtml } from '@/lib/html-escape';
import { CONTACT, SITE_NAME, SITE_URL } from '@/lib/site';
import { clientIdentifier, createRateLimiter } from '@/lib/rate-limit';
import { MailerNotConfiguredError, sendMail } from '@/lib/mailer';
import { EMAIL_PATTERN, HONEYPOT_FIELD } from '@/lib/contact';
import {
  BOOKING_RULES,
  SLOT_MS,
  bookingWindow,
  freeSlots,
  isSlotBookable,
  slotInstant,
  type BusyInterval,
} from '@/lib/booking/availability';
import { BOOKING_LIMITS, BOOKING_MAX_BODY_BYTES, MEETING_CHANNELS, type MeetingChannel } from '@/lib/booking/contract';
import { buildInvite } from '@/lib/booking/ics';
import { fetchBusy, createEvent } from '@/lib/booking/google-calendar';

/** L'envoi d'e-mail et la signature du jeton Google exigent le runtime Node. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ QUOTAS
   Une demande de rendez-vous est un geste rare : trois par heure et par adresse
   suffisent largement, là où le formulaire de contact en tolère cinq.
   ═══════════════════════════════════════════════════════════════════════════ */
const limiter = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 3 });

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ PLAGES OCCUPÉES, EN CACHE COURT
   ───────────────────────────────────────────────────────────────────────────
   Le calendrier interroge cette route à chaque ouverture de page et à chaque
   changement de mois. Sans ce cache, chaque visiteur déclencherait un appel à
   Google : soixante secondes suffisent à absorber une rafale de visites tout en
   restant fidèle à l'agenda.
   ═══════════════════════════════════════════════════════════════════════════ */
const BUSY_CACHE_MS = 60_000;
/**
 * Dernière lecture de l'agenda et son heure. Variable de module : elle vit
 * tant que l'instance du serveur reste en mémoire, et n'est pas partagée
 * entre plusieurs instances (sans gravité : ce n'est qu'un cache d'affichage).
 */
let busyCache: { at: number; busy: BusyInterval[] | null } | null = null;

/**
 * Plages occupées entre `from` et `to` (horodatages en ms), avec le cache ci-dessus.
 * @returns La liste des plages, ou `null` si l'agenda n'est pas disponible.
 */
async function busyIntervals(from: number, to: number): Promise<BusyInterval[] | null> {
  // Lecture de moins de 60 s : resservie telle quelle, sans appel à Google.
  if (busyCache && Date.now() - busyCache.at < BUSY_CACHE_MS) return busyCache.busy;

  const busy = await fetchBusy(from, to);
  busyCache = { at: Date.now(), busy };
  return busy;
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ RÉPONSES LOCALISÉES
   ═══════════════════════════════════════════════════════════════════════════ */
const API_MESSAGES = {
  fr: {
    success: 'Demande envoyée. Vous recevrez la confirmation sous 24 heures.',
    invalid: 'Données invalides.',
    taken: 'Ce créneau vient d’être réservé. Choisissez-en un autre.',
    rateLimited: 'Trop de demandes envoyées. Merci de réessayer plus tard.',
    tooLarge: 'La demande envoyée est trop volumineuse.',
    failure: 'Erreur lors de l’envoi de la demande. Veuillez réessayer.',
    misconfigured: 'Le service de rendez-vous est momentanément indisponible.',
  },
  en: {
    success: 'Request sent. You will receive confirmation within 24 hours.',
    invalid: 'Invalid data.',
    taken: 'That slot has just been taken. Please choose another one.',
    rateLimited: 'Too many requests sent. Please try again later.',
    tooLarge: 'The submitted request is too large.',
    failure: 'The request could not be sent. Please try again.',
    misconfigured: 'The booking service is temporarily unavailable.',
  },
} as const;

/** Langues des réponses : 'fr' | 'en'. */
type ApiLocale = keyof typeof API_MESSAGES;

/** Libellés des canaux, pour l'e-mail et l'événement d'agenda. */
const CHANNEL_LABELS: Record<MeetingChannel, { fr: string; en: string }> = {
  video: { fr: 'Visioconférence', en: 'Video call' },
  phone: { fr: 'Appel téléphonique', en: 'Phone call' },
  whatsapp: { fr: 'WhatsApp', en: 'WhatsApp' },
  onsite: { fr: `Sur place · ${CONTACT.city}`, en: `On site · ${CONTACT.city}` },
};

/**
 * Langue de la réponse. Priorité : la langue envoyée par la page (`bodyLocale`),
 * sinon la première langue du navigateur (en-tête `Accept-Language`), sinon le français.
 */
function resolveLocale(request: NextRequest, bodyLocale?: string): ApiLocale {
  if (bodyLocale && bodyLocale in API_MESSAGES) return bodyLocale as ApiLocale;

  const acceptLanguage = request.headers.get('accept-language') ?? '';
  return acceptLanguage.toLowerCase().startsWith('en') ? 'en' : 'fr';
}

/** Réponse JSON jamais mise en cache (les créneaux changent en permanence). */
const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ GET — les créneaux libres
   ═══════════════════════════════════════════════════════════════════════════ */

/** GET /api/rendezvous — jours et créneaux libres de la fenêtre de réservation. */
export async function GET() {
  // Fenêtre réservable : de maintenant + préavis jusqu'à l'horizon maximal.
  const { from, to } = bookingWindow();
  const busy = await busyIntervals(from, to);

  return json(
    {
      timeZone: BOOKING_RULES.timeZone,
      slotMinutes: BOOKING_RULES.slotMinutes,
      noticeHours: BOOKING_RULES.noticeHours,
      /** `true` si les créneaux tiennent compte de l'agenda réel. */
      synced: busy !== null,
      // Agenda indisponible (`null`) : on calcule avec une liste vide, donc
      // avec les seules règles (jours et heures ouvrés, préavis).
      days: freeSlots(busy ?? [], Date.now()),
    },
    200,
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ POST — réserver un créneau
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Schéma Zod de la demande : tout champ manquant, mal formé ou trop long fait
 * échouer `parse` (→ réponse 400). Les bornes viennent de `lib/booking/contract`,
 * partagées avec le formulaire du navigateur.
 */
const bookingSchema = z.object({
  // Jour au format AAAA-MM-JJ.
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  // Heure HH:MM sur 24 h (00:00 à 23:59).
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  name: z.string().min(BOOKING_LIMITS.nameMin).max(BOOKING_LIMITS.nameMax),
  email: z.string().regex(EMAIL_PATTERN),
  phone: z.string().max(BOOKING_LIMITS.phoneMax).optional(),
  // Canal parmi la liste fermée : visio, téléphone, WhatsApp, sur place.
  channel: z.enum(MEETING_CHANNELS),
  subject: z.string().min(BOOKING_LIMITS.subjectMin).max(BOOKING_LIMITS.subjectMax),
  message: z.string().max(BOOKING_LIMITS.messageMax).optional(),
  locale: z.string().max(5).optional(),
  /* Pot de miel : accepté, jamais refusé — un robot ne doit pas apprendre
     qu'il a été repéré (même raisonnement que la route de contact). */
  [HONEYPOT_FIELD]: z.string().max(500).optional(),
});

/**
 * Retire tout retour à la ligne d'une valeur destinée à un en-tête SMTP.
 * Un « \r\n » dans un objet ou un nom permettrait sinon d'ajouter des
 * en-têtes arbitraires (Bcc…) : c'est l'injection d'en-têtes.
 */
const stripHeaderInjection = (value: string) => value.replace(/[\r\n]/g, ' ').trim();

/**
 * POST /api/rendezvous — enregistre une demande de rendez-vous.
 * Étapes numérotées de 0 à 7 ci-dessous ; toute erreur est convertie en
 * réponse JSON dans le `catch` final.
 */
export async function POST(request: NextRequest) {
  // Langue provisoire (d'après le navigateur), affinée une fois le corps lu.
  let locale: ApiLocale = resolveLocale(request);

  try {
    /* ── 0. Quota ────────────────────────────────────────────────────────── */
    const { limited, retryAfterSeconds } = limiter.check(clientIdentifier(request));
    if (limited) {
      return json({ success: false, message: API_MESSAGES[locale].rateLimited }, 429, {
        'Retry-After': String(retryAfterSeconds),
      });
    }

    /* ── 1. Corps borné, puis JSON valide ────────────────────────────────── */
    // Premier contrôle, gratuit : la taille annoncée par le client.
    if (Number(request.headers.get('content-length') ?? 0) > BOOKING_MAX_BODY_BYTES) {
      return json({ success: false, message: API_MESSAGES[locale].tooLarge }, 413);
    }

    // Second contrôle, sur la taille réelle : l'en-tête peut mentir ou manquer.
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody) > BOOKING_MAX_BODY_BYTES) {
      return json({ success: false, message: API_MESSAGES[locale].tooLarge }, 413);
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return json({ success: false, message: API_MESSAGES[locale].invalid }, 400);
    }

    // La langue est lue AVANT la validation : même une demande invalide
    // reçoit son message d'erreur dans la langue de la page.
    if (body && typeof body === 'object' && 'locale' in body && typeof body.locale === 'string') {
      locale = resolveLocale(request, body.locale);
    }

    // Lève une `ZodError` (→ 400) si un champ est invalide.
    const data = bookingSchema.parse(body);

    /* ── 2. Pot de miel : succès silencieux ──────────────────────────────── */
    if (data[HONEYPOT_FIELD]) {
      return json({ success: true, message: API_MESSAGES[locale].success }, 200);
    }

    /* ── 3. Le créneau est-il encore libre ? ───────────────────────────────
       Lecture **sans cache** : à l'instant d'écrire, une minute de retard
       suffirait à laisser deux visiteurs réserver le même créneau. Le cache de
       soixante secondes reste réservé à l'affichage, où il absorbe les rafales
       de visites sans conséquence. */
    const { from, to } = bookingWindow();
    const busy = await fetchBusy(from, to);
    if (!isSlotBookable(data.day, data.time, busy ?? [], Date.now())) {
      return json({ success: false, message: API_MESSAGES[locale].taken }, 409);
    }

    /* ── 4. Mise en forme du rendez-vous ─────────────────────────────────── */
    // Début (instant exact, fuseau du calendrier pris en compte) et fin du créneau.
    const start = new Date(slotInstant(data.day, data.time));
    const end = new Date(start.getTime() + SLOT_MS);
    const channelLabel = CHANNEL_LABELS[data.channel][locale];

    /** Formate la date de début dans la langue du visiteur et le fuseau du calendrier. */
    const format = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { timeZone: BOOKING_RULES.timeZone, ...options }).format(start);
    // Ex. « lundi 7 décembre 2026 ».
    const longDate = format({ dateStyle: 'full' });
    // Ex. « 10:00–10:30 » (heure de fin calculée, format 24 h).
    const clock = `${data.time}–${new Intl.DateTimeFormat('fr-FR', { timeZone: BOOKING_RULES.timeZone, hour: '2-digit', minute: '2-digit' }).format(end)}`;

    // Versions sûres pour les en-têtes d'e-mail : sans saut de ligne, sans
    // guillemet double (qui fermerait le nom affiché), longueur bornée.
    const safeName = stripHeaderInjection(data.name).replace(/"/g, "'").slice(0, 200);
    const safeSubject = stripHeaderInjection(data.subject).slice(0, 300);

    // Récapitulatif en texte brut, réutilisé dans l'agenda, le .ics et l'e-mail.
    // Les lignes `null` (champs facultatifs absents) sont retirées par `filter`.
    const details = [
      `${longDate} · ${clock} (${BOOKING_RULES.timeZone}, UTC+0)`,
      `${channelLabel}`,
      ``,
      `${data.name} <${data.email}>`,
      data.phone ? `Téléphone : ${data.phone}` : null,
      ``,
      `Sujet : ${data.subject}`,
      data.message ? `\n${data.message}` : null,
    ]
      .filter((line) => line !== null)
      .join('\n');

    /* ── 5. Agenda : l'événement occupe le créneau pour les suivants ─────── */
    // Lien vers l'événement créé, ou `null` si l'agenda n'est pas branché.
    const eventLink = await createEvent({
      summary: `Rendez-vous · ${safeName}`,
      description: `${details}\n\nDemandé depuis ${SITE_URL}`,
      start,
      end,
      timeZone: BOOKING_RULES.timeZone,
    });

    /* ── 6. Invitation .ics, pour Kalvin et pour le visiteur ─────────────── */
    const invite = buildInvite({
      // Identifiant unique et stable de l'événement : jour + heure + 12
      // caractères tirés de l'e-mail (en hexadécimal, sans l'exposer en clair).
      uid: `${data.day}-${data.time.replace(':', '')}-${Buffer.from(data.email).toString('hex').slice(0, 12)}@kalvin-takoudjou`,
      start,
      end,
      summary: locale === 'en' ? `Meeting · ${safeName}` : `Rendez-vous · ${safeName}`,
      description: details,
      location: channelLabel,
      organizerEmail: CONTACT.email,
      organizerName: SITE_NAME,
    });

    /* ── 7. E-mail : la pièce maîtresse, toujours envoyée ────────────────── */
    await sendMail({
      senderName: safeName,
      // « Répondre » dans la messagerie de Kalvin écrit directement au visiteur.
      replyTo: { name: safeName, email: data.email },
      subject: `Rendez-vous demandé · ${longDate} à ${data.time} · ${safeSubject}`,
      text: [
        'Demande de rendez-vous',
        '──────────────────────',
        '',
        details,
        '',
        eventLink ? `Ajouté à votre agenda : ${eventLink}` : 'Agenda non branché : le rendez-vous n’a pas été inscrit automatiquement.',
        '',
        'Répondre directement à cet e-mail pour joindre le demandeur.',
      ].join('\n'),
      // Version HTML : chaque saisie du visiteur est échappée (`<` → `&lt;`…)
      // pour qu'aucune balise ne puisse être injectée dans l'e-mail.
      html: buildBookingEmail({
        name: escapeHtml(data.name),
        email: escapeHtml(data.email),
        phone: data.phone ? escapeHtml(data.phone) : null,
        subject: escapeHtml(data.subject),
        message: data.message ? escapeHtml(data.message) : null,
        channel: escapeHtml(channelLabel),
        longDate: escapeHtml(longDate),
        clock: escapeHtml(clock),
        eventLink,
      }),
      attachments: [{ filename: 'rendez-vous.ics', content: invite, contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }],
    });

    // Le cache des plages occupées est périmé : le créneau vient d'être pris.
    busyCache = null;

    // Le texte .ics est renvoyé : la page le propose au téléchargement.
    return json({ success: true, message: API_MESSAGES[locale].success, invite }, 200);
  } catch (error) {
    // Données invalides (schéma Zod) → 400.
    if (error instanceof z.ZodError) {
      return json({ success: false, message: API_MESSAGES[locale].invalid }, 400);
    }

    // Aucun transport d'e-mail configuré → 503 (service indisponible).
    if (error instanceof MailerNotConfiguredError) {
      console.error('[rendezvous] configuration manquante :', error.message);
      return json({ success: false, message: API_MESSAGES[locale].misconfigured }, 503);
    }

    // Toute autre erreur → 500. Seul le message est journalisé, pas les
    // données personnelles du visiteur.
    console.error('[rendezvous] échec :', error instanceof Error ? error.message : error);
    return json({ success: false, message: API_MESSAGES[locale].failure }, 500);
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ E-MAIL — le billet de rendez-vous
   ───────────────────────────────────────────────────────────────────────────
   Tableaux imbriqués et styles en ligne : Outlook pour Windows rend le HTML
   avec le moteur de Word, qui ignore `border-radius`, `box-shadow` et la
   plupart des mises en page modernes. Le pré-en-tête masqué contrôle la ligne
   d'aperçu affichée dans la boîte de réception.
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Construit le HTML de l'e-mail reçu par Kalvin.
 * @param fields - Valeurs DÉJÀ échappées par l'appelant (sauf `eventLink`,
 *                 qui vient de Google et non du visiteur).
 */
function buildBookingEmail(fields: {
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string | null;
  channel: string;
  longDate: string;
  clock: string;
  eventLink: string | null;
}): string {
  // Couleurs écrites en dur : un e-mail ne peut pas lire les variables CSS du site.
  const INK = '#11161d';
  const MUTED = '#5a636e';
  const LINE = '#c9ced4';
  const BRAND = '#1f3bcc';

  /** Une ligne du tableau : intitulé en petites capitales à gauche, valeur à droite. */
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px dashed ${LINE};font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:${MUTED};font-weight:700;white-space:nowrap;vertical-align:top;">${label}</td>
      <td style="padding:10px 0 10px 16px;border-bottom:1px dashed ${LINE};font-size:14px;color:${INK};vertical-align:top;">${value}</td>
    </tr>`;

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>Demande de rendez-vous</title>
</head>
<body style="margin:0;padding:0;background:#eef0ef;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${fields.longDate} à ${fields.clock} — ${fields.name}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0ef;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:560px;max-width:100%;background:#fbfbf8;border:1px solid ${LINE};">
          <tr>
            <td style="padding:22px 26px 0;">
              <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};font-weight:700;">Demande de rendez-vous</p>
              <p style="margin:10px 0 0;font-size:24px;line-height:1.2;font-weight:800;color:${INK};">${fields.longDate}</p>
              <p style="margin:4px 0 0;font-size:16px;font-weight:700;color:${BRAND};">${fields.clock} · ${fields.channel}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 26px 6px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                ${row('Demandeur', `${fields.name}<br /><a href="mailto:${fields.email}" style="color:${BRAND};">${fields.email}</a>`)}
                ${fields.phone ? row('Téléphone', fields.phone) : ''}
                ${row('Sujet', fields.subject)}
                ${fields.message ? row('Contexte', fields.message.replace(/\n/g, '<br />')) : ''}
                ${row('Agenda', fields.eventLink
                  ? `<a href="${fields.eventLink}" style="color:${BRAND};">Ouvrir l’événement</a>`
                  : 'Non inscrit automatiquement — voir la pièce jointe')}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 26px 24px;">
              <p style="margin:0;font-size:12px;line-height:1.6;color:${MUTED};">
                Répondez directement à cet e-mail pour confirmer au demandeur.
                La pièce jointe <strong style="color:${INK};">rendez-vous.ics</strong> ajoute le créneau à n’importe quel agenda.
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:14px 0 0;font-size:11px;color:${MUTED};">${SITE_NAME} · ${SITE_URL}</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
