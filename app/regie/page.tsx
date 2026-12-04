/**
 * @file regie/page.tsx
 * @description Page de la régie : l'écran de mot de passe, ou le panneau.
 *
 * @architecture
 * Composant **serveur**. C'est lui — et non le navigateur — qui décide quoi
 * afficher, en vérifiant le cookie de session :
 *
 *  - session absente, expirée ou falsifiée → seul l'écran de connexion est
 *    rendu. Le panneau et la configuration ne sont **pas envoyés** au
 *    navigateur : il n'y a rien à débloquer en trafiquant l'état d'une page ;
 *  - session valide → le panneau, avec la configuration actuellement publiée.
 *
 * Un état React ne protège rien : il vit chez le visiteur, qui peut le changer.
 * Le cookie, lui, est signé par le serveur et illisible pour JavaScript.
 */

import { cookies } from 'next/headers';
import { SESSION_COOKIE, isAdminConfigured, isValidSessionToken } from '@/lib/visual/session';
import { readPublishedVisualConfig, visualStorageKind } from '@/lib/visual/store';
import LoginForm from './components/LoginForm';
import RegiePanel from './components/RegiePanel';

/** Lire un cookie rend la page dynamique ; le dire ici évite toute mise en cache. */
export const dynamic = 'force-dynamic';

/** Rend l'écran de connexion ou le panneau, selon la validité du cookie de session. */
export default async function RegiePage() {
  // Cookies de la requête entrante (asynchrone depuis Next.js 15).
  const cookieStore = await cookies();
  // Jeton absent → `undefined` → session invalide. La signature et la date
  // d'expiration sont vérifiées dans `lib/visual/session.ts`.
  const isAuthenticated = isValidSessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  // Non connecté : écran de mot de passe (ou avis « régie fermée » si aucun
  // mot de passe n'est configuré sur le serveur).
  if (!isAuthenticated) return <LoginForm isConfigured={isAdminConfigured()} />;

  // Connecté : panneau, avec la configuration relue sans cache (`fresh`) pour
  // partir de la dernière version publiée, et le type de stockage utilisé.
  return <RegiePanel initialConfig={await readPublishedVisualConfig({ fresh: true })} storage={visualStorageKind()} />;
}
