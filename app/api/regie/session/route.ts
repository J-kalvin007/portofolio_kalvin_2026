/**
 * @file route.ts (API regie/session)
 * @description Ouverture et fermeture de la session de la régie.
 *
 *  - `POST`   — reçoit le mot de passe saisi, le compare **sur le serveur**, et
 *               pose le cookie de session s'il est juste.
 *  - `DELETE` — efface le cookie (déconnexion).
 *
 * @architecture Toute la logique de vérification et de signature vit dans
 * `lib/visual/session.ts`. Cette route ne fait que l'habiller : quota de
 * tentatives, lecture bornée du corps, réponses sans détail exploitable.
 */

import { NextRequest, NextResponse } from 'next/server';
import { clientIdentifier, createRateLimiter } from '@/lib/rate-limit';
import {
  SESSION_COOKIE,
  createSessionToken,
  isAdminConfigured,
  isSameOrigin,
  readBoundedBody,
  sessionCookieOptions,
  verifyPassword,
} from '@/lib/visual/session';

/** `node:crypto` n'existe pas sur le runtime Edge. */
export const runtime = 'nodejs';
/** Jamais de mise en cache : chaque appel est traité à neuf. */
export const dynamic = 'force-dynamic';

/**
 * Huit tentatives par quart d'heure et par adresse IP. Un mot de passe ne se
 * devine pas en huit essais, et quelqu'un qui se trompe de touche n'est pas
 * bloqué pour autant. (Limites de ce compteur en mémoire : `lib/rate-limit.ts`.)
 */
const limiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 8 });

/** Un mot de passe tient en quelques dizaines d'octets : au-delà, ce n'en est pas un. */
const MAX_BODY_BYTES = 2 * 1024;

/** En-tête interdisant à tout cache de conserver la réponse. */
const NO_STORE = { 'Cache-Control': 'no-store' };

/** Réponse JSON `{ ok, message? }`, jamais mise en cache. */
const reply = (body: { ok: boolean; message?: string }, status: number, headers: Record<string, string> = {}) =>
  NextResponse.json(body, { status, headers: { ...NO_STORE, ...headers } });

/**
 * POST /api/regie/session — connexion.
 * Contrôles, dans l'ordre : origine → régie configurée → quota → taille →
 * JSON → mot de passe → création du jeton → pose du cookie.
 */
export async function POST(request: NextRequest) {
  // 403 si la requête ne vient pas de ce site (protection CSRF).
  if (!isSameOrigin(request)) return reply({ ok: false, message: 'Requête refusée.' }, 403);

  // 503 si aucun mot de passe n'est défini côté serveur : régie fermée.
  if (!isAdminConfigured()) {
    return reply({ ok: false, message: 'La régie n’est pas configurée : la variable VISUAL_ADMIN_PASSWORD est absente.' }, 503);
  }

  const { limited, retryAfterSeconds } = limiter.check(clientIdentifier(request));
  if (limited) {
    return reply({ ok: false, message: 'Trop de tentatives. Réessayez dans quelques minutes.' }, 429, { 'Retry-After': String(retryAfterSeconds) });
  }

  // Corps lu en s'arrêtant à 2 Ko ; `null` = trop gros → 413.
  const rawBody = await readBoundedBody(request, MAX_BODY_BYTES);
  if (rawBody === null) return reply({ ok: false, message: 'Requête refusée.' }, 413);

  // `unknown` : on ne fait aucune confiance au contenu reçu ; son type est
  // vérifié juste après.
  let password: unknown;
  try {
    password = (JSON.parse(rawBody) as { password?: unknown }).password;
  } catch {
    return reply({ ok: false, message: 'Requête illisible.' }, 400);
  }

  // Une seule réponse pour « champ absent » et « mot de passe faux » : rien ne
  // distingue les deux aux yeux de qui essaie.
  if (typeof password !== 'string' || !verifyPassword(password)) {
    return reply({ ok: false, message: 'Mot de passe incorrect.' }, 401);
  }

  // Jeton signé (contient sa date d'expiration). `null` si la clé de
  // signature manque côté serveur.
  const token = createSessionToken();
  if (token === null) return reply({ ok: false, message: 'La régie n’est pas configurée.' }, 503);

  // Succès : cookie posé avec les options sûres définies dans session.ts.
  const response = reply({ ok: true }, 200);
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return response;
}

/** DELETE /api/regie/session — déconnexion : le cookie est remplacé par un cookie expiré. */
export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return reply({ ok: false, message: 'Requête refusée.' }, 403);

  const response = reply({ ok: true }, 200);
  // Même chemin et mêmes attributs qu'à la pose : sans cela, le navigateur
  // considère qu'il s'agit d'un autre cookie et garde l'ancien.
  response.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
