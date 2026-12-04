'use client';

/**
 * @file not-found.tsx (Locale)
 * @description Page 404 locale de l'application (dans le scope [locale]).
 * 
 * @architecture
 * Ce fichier est affiché quand l'application appelle explicitement la fonction `notFound()` 
 * (par exemple si une langue non supportée est demandée dans l'URL).
 * Puisqu'il est situé dans `[locale]`, il hérite automatiquement de `app/[locale]/layout.tsx` 
 * (et donc de ses balises html/body et de son Header/Footer).
 */

import { useTranslations } from 'next-intl';
import PageErreur from '@/components/layout/pageErreur';

/**
 * Page 404 traduite.
 *
 * `'use client'` est requis parce que `useTranslations` est appelé ici comme
 * hook. Les traductions sont disponibles côté client grâce au
 * `NextIntlClientProvider` posé par `app/[locale]/layout.tsx`.
 *
 * Le rendu lui-même (grand code, titre, message, bouton de retour) est délégué
 * à `PageErreur`, partagé avec les pages d'erreur.
 */
export default function NotFound() {
  // Traduction dynamique du titre et de la description via i18n
  // (espace de noms « notfound » de messages/fr.json et messages/en.json).
  const t = useTranslations('notfound');

  // Pas de prop `reset` : une page introuvable ne se « réessaie » pas. Sans
  // `reset`, PageErreur propose « Retour à l'accueil » et « Page précédente »,
  // et lance un compte à rebours de 5 s avant de rediriger vers l'accueil.
  // `code="404"` affiche le grand numéro et le tampon « Introuvable ».
  return (
    <PageErreur code={t('code')} title={t('title')} message={t('description')} />
  );
}
