/**
 * @file contact/page.tsx
 * @description Page Contact — direction « Reçu ».
 *
 * @architecture
 * Composant **serveur**. Les coordonnées sont rendues au serveur ; seuls le
 * calendrier de rendez-vous (`BookingCalendar`), le formulaire de message
 * (`ContactForm`) et l'heure locale s'exécutent dans le navigateur.
 *
 * @remarks La page mène deux conversations, dans cet ordre : **prendre
 * rendez-vous**, qui occupe la page, et **écrire un message**, replié sous
 * elle. Le second reste accessible en un clic — tout le monde n'a pas une date
 * en tête au moment d'écrire — mais il ne dispute plus la vedette au premier.
 */

import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { pageMetadata } from '@/lib/seo';
import Arrow from '@/components/ui/Arrow';
import PageHeader from '@/components/ui/PageHeader';
import { CONTAINER, FOCUS_RING } from '@/components/ui/styles';
import BookingCalendar from './components/BookingCalendar';
import ContactDetails from './components/ContactDetails';
import ContactForm from './components/ContactForm';

/**
 * Métadonnées `<head>` de la page Contact, générées au build pour chaque langue.
 *
 * @param params - Promesse contenant le segment `[locale]` de l'URL.
 * @returns Titre, description, canonique et alternatives `hreflang` traduits.
 */
export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  // Langue validée ; une langue inconnue produit un 404.
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'seo' });

  // Chemin sans préfixe de langue : `pageMetadata` ajoute `/fr` ou `/en`.
  return pageMetadata({
    locale,
    path: '/contact',
    title: t('contact.title'),
    description: t('contact.description'),
    imageAlt: t('site.imageAlt'),
  });
}

/**
 * Page Contact (`/fr/contact` ou `/en/contact`).
 *
 * Mise en page :
 * - mobile  : une seule colonne — coordonnées, puis calendrier, puis message ;
 * - ≥ `lg`  : deux colonnes — coordonnées à gauche (22rem max), calendrier et
 *             formulaire replié à droite (le reste de la largeur).
 *
 * @param params - Promesse contenant la langue issue de l'URL.
 */
export default async function ContactPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  // Rendu statique : la langue est fixée ici plutôt que lue dans la requête.
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'contact_page' });

  return (
    <>
      <PageHeader overline={t('overline')} title={t('title')} lead={t('lead')} />
      {/* Grille principale. `minmax(0, …)` empêche une colonne de s'élargir
          au-delà de sa part quand un contenu (une longue adresse e-mail, par
          exemple) ne peut pas se couper. `items-start` évite d'étirer la
          colonne des coordonnées à la hauteur du calendrier. */}
      <div className={`${CONTAINER} grid items-start gap-10 pb-section pt-block lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-12`}>
        {/* Colonne gauche : e-mail, téléphone, ville, heure locale, réseaux. */}
        <ContactDetails />

        {/* Colonne droite : les deux façons d'entrer en contact. */}
        <div className="grid gap-10">
          {/* 1. Prise de rendez-vous (composant client, interroge /api/rendezvous). */}
          <BookingCalendar />

          {/* Écrire un message : replié, mais entier. Le formulaire reste dans
              le document — ses champs, ses limites et son pot de miel sont
              inchangés — simplement masqué tant qu'on ne l'ouvre pas. */}
          {/* <details>/<summary> natifs : ouverture/fermeture sans une ligne de
              JavaScript, accessible au clavier et aux lecteurs d'écran.
              `group/message` nomme le groupe Tailwind pour que la flèche puisse
              réagir à l'état ouvert (`group-open/message:`). */}
          <details className="group/message grid gap-6">
            {/* `list-none` + `::-webkit-details-marker:hidden` masquent le
                triangle par défaut du navigateur, remplacé par notre flèche. */}
            <summary
              className={`flex cursor-pointer list-none items-center justify-between gap-4 rounded-card border border-line
                          bg-surface px-5 py-4 text-[0.9375rem] font-semibold text-ink
                          transition-colors duration-(--motion-fast) hover:border-line-strong
                          [&::-webkit-details-marker]:hidden ${FOCUS_RING}`}
            >
              {t('messageSummary')}
              {/* La flèche pivote de 180° quand le bloc est ouvert. */}
              <Arrow direction="down" className="text-ink-muted transition-transform duration-(--motion-fast) group-open/message:rotate-180" />
            </summary>
            <ContactForm />
          </details>
        </div>
      </div>
    </>
  );
}
