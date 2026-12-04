/**
 * @file route.ts (API sendEmail)
 * @description Point d'entrée Backend pour l'envoi d'e-mails sécurisé via SMTP.
 * Traite les requêtes POST provenant de la page de contact du client.
 * 
 * @architecture
 * - Reçoit le JSON depuis la page frontend.
 * - Effectue une seconde validation de sécurité avec Zod côté serveur (Ne jamais faire confiance au frontend).
 * - Nettoie (Sanitize) les données pour éviter l'injection de scripts XSS et de Header Injection.
 * - Confie l'expédition à `lib/mailer.ts`, qui choisit le transport selon la
 *   configuration : API HTTP (Brevo) sur une plateforme sans serveur, SMTP
 *   (Gmail) sur un serveur qui tourne en continu.
 * - Construit et envoie un e-mail HTML au design ultra-premium (Or Solaire).
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { escapeHtml } from '@/lib/html-escape';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import { CONTACT_LIMITS, CONTACT_MAX_BODY_BYTES, EMAIL_PATTERN, HONEYPOT_FIELD } from '@/lib/contact';
import { clientIdentifier, createRateLimiter } from '@/lib/rate-limit';
import { MailerNotConfiguredError, sendMail } from '@/lib/mailer';

/**
 * L'envoi ouvre des sockets (SMTP) ou appelle une API distante : ni l'un ni
 * l'autre ne tourne sur le runtime Edge.
 * La déclaration est explicite pour qu'une migration de runtime échoue au build
 * plutôt qu'en production, à la première soumission de formulaire.
 */
export const runtime = 'nodejs';
/** Jamais de mise en cache : chaque envoi est traité à neuf. */
export const dynamic = 'force-dynamic';

/* ════════════════════════════════════════════════════════════════════════════
   ▐ LIMITATION DE DÉBIT
   ───────────────────────────────────────────────────────────────────────────
   Le point d'entrée était totalement ouvert. Un script trivial pouvait le
   marteler et, en quelques minutes, atteindre le quota d'envoi SMTP de Gmail
   (500 messages par jour) — quota dépassé, le compte cesse d'émettre pour
   24 heures, y compris pour votre courrier personnel.

   L'algorithme vit désormais dans `lib/rate-limit.ts` : la route des
   rendez-vous applique le même, avec un quota qui lui est propre. Ses limites
   (état en mémoire du processus, donc par instance) y sont documentées.
   ═══════════════════════════════════════════════════════════════════════════ */

/** Cinq messages par heure et par adresse IP. */
const limiter = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 5 });

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ RÉPONSES LOCALISÉES
   ───────────────────────────────────────────────────────────────────────────
   Les messages étaient renvoyés uniquement en français, et le frontend les
   affiche en priorité sur ses propres traductions
   (`result.message || t('notification.successMessage')`). Un visiteur
   anglophone lisait donc « Message envoyé avec succès ! ».

   La langue est déduite, dans l'ordre : champ `locale` du corps de requête →
   en-tête `Accept-Language` → français. Le champ est facultatif : l'ancien
   contrat de requête reste valide.
   ═══════════════════════════════════════════════════════════════════════════ */
const API_MESSAGES = {
  fr: {
    success: 'Message envoyé avec succès !',
    invalid: 'Données invalides.',
    rateLimited: 'Trop de messages envoyés. Merci de réessayer plus tard.',
    tooLarge: 'Le message envoyé est trop volumineux.',
    failure: "Erreur lors de l'envoi du message. Veuillez réessayer.",
    misconfigured: "Le service d'envoi est momentanément indisponible.",
  },
  en: {
    success: 'Message sent successfully.',
    invalid: 'Invalid data.',
    rateLimited: 'Too many messages sent. Please try again later.',
    tooLarge: 'The submitted message is too large.',
    failure: 'The message could not be sent. Please try again.',
    misconfigured: 'The mail service is temporarily unavailable.',
  },
} as const;

/** Langues des réponses : 'fr' | 'en'. */
type ApiLocale = keyof typeof API_MESSAGES;

/**
 * Langue de la réponse : `bodyLocale` s'il est connu, sinon l'en-tête
 * `Accept-Language` (anglais s'il commence par « en »), sinon le français.
 */
function resolveLocale(request: NextRequest, bodyLocale?: string): ApiLocale {
  if (bodyLocale && bodyLocale in API_MESSAGES) return bodyLocale as ApiLocale;

  const acceptLanguage = request.headers.get('accept-language') ?? '';
  return acceptLanguage.toLowerCase().startsWith('en') ? 'en' : 'fr';
}

/**
 * Utilitaire de sécurité : Strip Header Injection
 * Empêche l'attaquant d'insérer des retours à la ligne illégaux (`\r\n`) 
 * dans le sujet ou le nom pour manipuler les headers SMTP (BCC, etc.).
 */
function stripHeaderInjection(s: string): string {
  return s.replace(/[\r\n]/g, ' ').trim();
}

/**
 * Schéma Zod côté Serveur.
 * Pourquoi : On duplique la logique du frontend ici car un attaquant peut contourner le navigateur 
 * et envoyer des données corrompues directement avec cURL ou Postman.
 */
const contactSchema = z.object({
  // Limites importées de lib/contact.ts : identiques à celles du formulaire.
  name: z.string().min(CONTACT_LIMITS.nameMin).max(CONTACT_LIMITS.nameMax),
  // Même motif que le formulaire (lib/contact.ts).
  email: z.string().regex(EMAIL_PATTERN),
  subject: z.string().min(CONTACT_LIMITS.subjectMin).max(CONTACT_LIMITS.subjectMax),
  message: z.string().min(CONTACT_LIMITS.messageMin).max(CONTACT_LIMITS.messageMax),

  /** Langue de l'interface, facultative — voir `resolveLocale`. */
  locale: z.string().max(5).optional(),

  /**
   * Pot de miel : champ invisible que seuls les robots remplissent.
   *
   * ⚠️ Correctif. Le schéma imposait `.max(0)` : un robot qui remplissait le
   * champ faisait donc ÉCHOUER la validation et recevait une erreur 400 — il
   * apprenait qu'il avait été repéré, et la branche « succès silencieux » plus
   * bas ne pouvait jamais s'exécuter. Le champ est désormais accepté tel quel,
   * et c'est sa présence qui déclenche l'abandon silencieux.
   */
  [HONEYPOT_FIELD]: z.string().max(500).optional(),
});

/**
 * POST /api/sendEmail — reçoit le formulaire de contact et l'envoie par e-mail.
 * Ordre : quota → taille → JSON → langue → validation → pot de miel →
 * nettoyage → envoi. Réponse : `{ success, message }`.
 */
export async function POST(request: NextRequest) {
  // La locale est résolue avant tout traitement : même une erreur précoce doit
  // pouvoir répondre dans la bonne langue.
  let locale: ApiLocale = resolveLocale(request);

  try {
    /* ── 0. Quota par adresse IP ────────────────────────────────────────── */
    const { limited, retryAfterSeconds } = limiter.check(clientIdentifier(request));

    if (limited) {
      return NextResponse.json(
        { success: false, message: API_MESSAGES[locale].rateLimited },
        { status: 429, headers: { 'Retry-After': String(retryAfterSeconds), 'Cache-Control': 'no-store' } }
      );
    }

    /* ── 0 bis. Corps de requête borné et JSON valide ───────────────────────
       `request.json()` lisait le corps entier en mémoire quelle que soit sa
       taille, puis levait une exception sur un JSON invalide — traitée comme une
       panne serveur (500). Un corps démesuré est maintenant refusé (413), un
       JSON illisible est une erreur du client (400). */
    // Taille annoncée par le client (contrôle immédiat, sans rien lire)…
    const declaredLength = Number(request.headers.get('content-length') ?? 0);
    if (declaredLength > CONTACT_MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, message: API_MESSAGES[locale].tooLarge },
        { status: 413, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // …puis taille réelle en octets (l'en-tête peut mentir ou être absent).
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody) > CONTACT_MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, message: API_MESSAGES[locale].tooLarge },
        { status: 413, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, message: API_MESSAGES[locale].invalid },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Langue lue AVANT la validation : si les données sont invalides, le message
    // d'erreur doit déjà être dans la langue de l'interface. Elle n'était résolue
    // qu'après une validation réussie — un visiteur anglophone recevait donc
    // « Données invalides. ».
    if (body && typeof body === 'object' && 'locale' in body && typeof body.locale === 'string') {
      locale = resolveLocale(request, body.locale);
    }

    // 1. Validation de sécurité Zod (Lèvera une erreur si les données sont incorrectes)
    const validatedData = contactSchema.parse(body);

    /* ── 1 bis. Pot de miel ─────────────────────────────────────────────────
       Un robot remplit tous les champs qu'il trouve. On répond succès pour ne
       pas lui apprendre qu'il a été repéré, et on n'envoie rien. */
    if (validatedData[HONEYPOT_FIELD]) {
      return NextResponse.json(
        { success: true, message: API_MESSAGES[locale].success },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // 2. Nettoyage strict (Sanitization)
    // Sécurisation de l'en-tête de l'e-mail (From / Subject)
    const safeName = stripHeaderInjection(validatedData.name).replace(/"/g, "'").slice(0, 200);
    const safeSubject = stripHeaderInjection(validatedData.subject).slice(0, 500);

    // Échappement HTML pour prévenir les injections XSS si le client de messagerie affiche du HTML non filtré
    const htmlName = escapeHtml(validatedData.name);
    const htmlEmail = escapeHtml(validatedData.email);
    const htmlSubject = escapeHtml(validatedData.subject);
    const htmlMessage = escapeHtml(validatedData.message);

    /* L'en-tête `Origin` est fourni par le client : un appel forgé avec
       `Origin: https://exemple-malveillant.test` faisait charger le logo depuis
       un domaine tiers dans votre propre boîte de réception. L'URL du site est
       désormais lue côté serveur, elle n'est plus négociable. */
    const logoUrl = `${SITE_URL}/logo/kal_04_nobg.jpeg`;

    // Date et heure de réception, à l'heure de Lomé (UTC+0), ex. « lundi
    // 7 décembre 2026 à 14:05 ».
    const receivedAt = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Africa/Lome',
    }).format(new Date());

    /**
     * 4. Envoi de l'e-mail
     *
     * Le transport est choisi par `lib/mailer.ts` ; la route ne décrit que le
     * message. L'expéditeur reste l'adresse du compte — envoyer au nom du
     * domaine du visiteur ferait échouer sa politique DMARC — et son adresse
     * part dans `replyTo` : le bouton « Répondre » écrit donc bien au visiteur.
     */
    await sendMail({
      senderName: safeName,
      replyTo: { name: safeName, email: validatedData.email },
      subject: `Nouveau Message Portfolio : ${safeSubject}`,
      // Version texte brut : lue par les messageries qui n'affichent pas le
      // HTML, et améliore la note anti-spam (un e-mail HTML seul est suspect).
      text: [
        `Nouveau message depuis le portfolio`,
        `───────────────────────────────────`,
        ``,
        `De      : ${validatedData.name} <${validatedData.email}>`,
        `Sujet   : ${validatedData.subject}`,
        `Reçu le : ${receivedAt}`,
        ``,
        `Message :`,
        validatedData.message,
        ``,
        `───────────────────────────────────`,
        `Répondre directement à cet e-mail pour joindre l'expéditeur.`,
      ].join('\n'),
      html: buildEmailHtml({ htmlName, htmlEmail, htmlSubject, htmlMessage, logoUrl, receivedAt }),
    });

    // Retourne une réponse JSON HTTP 200 (OK) au client.
    return NextResponse.json(
      { success: true, message: API_MESSAGES[locale].success },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );

  } catch (error) {
    // Si Zod a détecté une faille dans la validation
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        // Le détail des erreurs Zod (`error.issues`) n'est plus renvoyé : le
        // formulaire ne l'utilise pas (il valide avec les mêmes règles avant
        // l'envoi), et il décrivait le schéma interne à quiconque interroge l'API.
        { success: false, message: API_MESSAGES[locale].invalid },
        { status: 400, headers: { 'Cache-Control': 'no-store' } } // Bad Request
      );
    }

    // Configuration serveur incomplète : le message distingué évite de faire
    // chercher une panne réseau là où il manque une variable d'environnement.
    if (error instanceof MailerNotConfiguredError) {
      console.error('[sendEmail] Configuration manquante :', error.message);
      return NextResponse.json(
        { success: false, message: API_MESSAGES[locale].misconfigured },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Capture des autres exceptions (Erreur réseau, Serveur SMTP en panne, etc.)
    console.error('[sendEmail] Échec de l\'envoi :', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { success: false, message: API_MESSAGES[locale].failure },
      { status: 500, headers: { 'Cache-Control': 'no-store' } } // Internal Server Error
    );
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ GABARIT HTML DE L'E-MAIL
   ───────────────────────────────────────────────────────────────────────────
   Réécrit en tableaux imbriqués. Le rendu précédent reposait sur des `div`
   avec `max-width`, `border-radius` et `box-shadow` : Outlook pour Windows
   utilise le moteur de rendu de Word, qui ignore ces trois propriétés. La carte
   s'y affichait donc pleine largeur, à angles droits et sans relief.

   Trois ajouts qui distinguent un e-mail professionnel d'un e-mail correct :
     — un **pré-en-tête** masqué, qui contrôle la ligne d'aperçu dans la boîte
       de réception (elle affichait jusqu'ici les premiers mots trouvés au hasard) ;
     — `color-scheme: light`, qui empêche Gmail et Apple Mail d'inverser
       arbitrairement la palette en thème sombre ;
     — les attributs `width` / `height` en HTML sur l'image, qu'Outlook exige
       en plus du CSS.
   ═══════════════════════════════════════════════════════════════════════════ */

/** Or Impérial — la teinte du mode clair, seule pertinente sur un fond d'e-mail blanc. */
const EMAIL_GOLD = '#C8900A';
/** Encre du texte principal (presque noir). */
const EMAIL_INK = '#111827';
/** Gris des étiquettes et du texte secondaire. */
const EMAIL_MUTED = '#9ca3af';
/** Fond gris très clair des encadrés et du pied de page. */
const EMAIL_SURFACE = '#f9fafb';
/** Fond extérieur, autour de la carte. */
const EMAIL_CANVAS = '#f4f6f9';

/**
 * Construit le HTML complet de l'e-mail de contact.
 * Toutes les valeurs reçues sont DÉJÀ échappées par l'appelant (préfixe `html`).
 */
function buildEmailHtml({
  htmlName,
  htmlEmail,
  htmlSubject,
  htmlMessage,
  logoUrl,
  receivedAt,
}: {
  htmlName: string;
  htmlEmail: string;
  htmlSubject: string;
  htmlMessage: string;
  logoUrl: string;
  receivedAt: string;
}): string {
  /** Style commun à toutes les étiquettes de section. */
  const labelStyle = `margin:0;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:${EMAIL_MUTED};font-weight:700;`;

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>Nouveau message depuis le portfolio</title>
  <!-- Commentaire conditionnel lu par Outlook (mso) seulement : impose une
       police système, Outlook remplaçant sinon les polices web par Times. -->
  <!--[if mso]>
  <style type="text/css">
    body, table, td, a { font-family: Arial, Helvetica, sans-serif !important; }
  </style>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${EMAIL_CANVAS};color:${EMAIL_INK};-webkit-font-smoothing:antialiased;">

  <!-- Pré-en-tête : contrôle la ligne d'aperçu affichée dans la liste des messages. -->
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${EMAIL_CANVAS};opacity:0;">
    ${htmlName} — ${htmlSubject}
    <!-- Caractères invisibles de remplissage : empêchent la messagerie de
         compléter l'aperçu avec le début du corps de l'e-mail. -->
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${EMAIL_CANVAS};">
    <tr>
      <td align="center" style="padding:40px 20px;">

        <!-- Carte principale — 600 px, la largeur sûre sur tous les clients -->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#ffffff;border-radius:20px;border:1px solid #eaeaea;overflow:hidden;">

          <!-- En-tête -->
          <tr>
            <td align="center" style="padding:48px 40px 32px 40px;background-color:#fafafa;border-bottom:1px solid #f4f4f5;">
              <img src="${logoUrl}" alt="" width="88" height="88" style="display:block;width:88px;height:88px;border-radius:50%;object-fit:cover;margin:0 auto 24px auto;border:2px solid #ffffff;" />
              <h1 style="margin:0;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:26px;font-weight:300;letter-spacing:2px;color:${EMAIL_INK};text-transform:uppercase;">
                Nouvelle <span style="font-weight:800;color:${EMAIL_GOLD};">Connexion</span>
              </h1>
              <p style="margin:12px 0 0 0;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15px;color:#6b7280;">
                Un visiteur souhaite échanger avec vous.
              </p>
              <p style="margin:6px 0 0 0;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:12px;color:${EMAIL_MUTED};">
                ${receivedAt}
              </p>
            </td>
          </tr>

          <!-- Corps -->
          <tr>
            <td style="padding:40px;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">

              <!-- Profil de l'expéditeur -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${EMAIL_SURFACE};border-radius:14px;border:1px solid #f0f0f0;">
                <tr>
                  <td style="padding:28px 28px 20px 28px;">
                    <p style="${labelStyle}">Profil de l'expéditeur</p>
                    <p style="margin:6px 0 0 0;font-size:17px;color:${EMAIL_INK};font-weight:600;">${htmlName}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 28px 28px 28px;">
                    <p style="${labelStyle}">Email de contact</p>
                    <p style="margin:6px 0 0 0;font-size:16px;">
                      <!-- encodeURIComponent transformait l'arobase en %40 :
                           l'adresse restait cliquable mais arrivait déformée
                           dans certains clients. -->
                      <a href="mailto:${htmlEmail}" style="color:${EMAIL_GOLD};text-decoration:none;font-weight:600;">${htmlEmail}</a>
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Objet -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding:32px 0 0 0;">
                    <p style="${labelStyle}">Objet de la requête</p>
                    <h2 style="margin:8px 0 0 0;font-size:20px;color:${EMAIL_INK};font-weight:700;">${htmlSubject}</h2>
                  </td>
                </tr>
              </table>

              <!-- Message -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding:24px 0 0 0;">
                    <p style="${labelStyle}margin-bottom:12px;">Contenu du message</p>
                  </td>
                </tr>
                <tr>
                  <td style="background-color:#ffffff;padding:28px;border-radius:14px;border:1px solid #e5e7eb;border-left:4px solid ${EMAIL_GOLD};">
                    <p style="margin:0;font-size:15px;line-height:1.8;color:#374151;white-space:pre-wrap;">${htmlMessage}</p>
                  </td>
                </tr>
              </table>

              <!-- Action -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="padding:48px 0 0 0;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <!-- Bouton « à l'épreuve d'Outlook » : la couleur est
                             portée par la cellule (bgcolor), pas seulement par le lien. -->
                        <td align="center" bgcolor="${EMAIL_INK}" style="border-radius:40px;">
                          <a href="mailto:${htmlEmail}?subject=${encodeURIComponent('Re: ')}" style="display:inline-block;padding:16px 40px;color:#ffffff;text-decoration:none;border-radius:40px;font-weight:600;font-size:15px;letter-spacing:0.5px;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
                            Répondre à ${htmlName}
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Pied de page -->
          <tr>
            <td align="center" style="background-color:${EMAIL_SURFACE};padding:28px;border-top:1px solid #eaeaea;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
              <p style="margin:0;font-size:12px;color:${EMAIL_MUTED};text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">
                ${SITE_NAME} &copy; ${new Date().getFullYear()}
              </p>
              <p style="margin:10px 0 0 0;font-size:12px;color:#d1d5db;line-height:1.5;">
                Message transmis depuis le formulaire de contact de votre site.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>`;
}