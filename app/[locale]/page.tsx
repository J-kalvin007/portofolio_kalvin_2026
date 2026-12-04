/**
 * @file page.tsx (accueil)
 * @description Page d'accueil — direction « Reçu ».
 *
 * @architecture
 * Composant **serveur** : la page entière est pré-rendue au build, dans les
 * deux langues. L'ancienne version était un unique composant client (typewriter,
 * compteurs, carrousels, parallaxe, curseur personnalisé) : tout son code et
 * framer-motion étaient envoyés au navigateur. Ici, seuls trois petits îlots
 * s'exécutent côté client — l'heure locale, les galeries et l'animation des
 * schémas d'architecture.
 */

import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { pageMetadata } from '@/lib/seo';
import ContactCta from '@/components/sections/ContactCta';
import TechIconSprite from '@/components/ui/TechIconSprite';
import { CareerSection, HeroSection, ProjectsSection, StackSection } from './components/HomeSections';
// Feuille de style propre à l'accueil : importée ici (et non dans le layout)
// pour que Next.js ne l'embarque que sur cette route.
import './components/home.css';

/**
 * Construit les balises `<head>` de la page d'accueil (titre, description,
 * URL canonique, alternatives de langue, image Open Graph).
 *
 * Next.js appelle cette fonction **au build**, une fois par langue déclarée
 * dans `generateStaticParams` du layout : le résultat est figé dans le HTML.
 *
 * @param params - Promesse contenant le segment dynamique `[locale]` de l'URL.
 * @returns Les métadonnées Next.js de la page, déjà traduites.
 */
export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  // Valide la langue demandée (« fr » / « en ») ; une valeur inconnue
  // déclenche un 404 plutôt qu'une page à moitié traduite.
  const locale = await resolveLocale(params);
  // Les textes SEO vivent dans l'espace de noms « seo » de messages/*.json.
  const t = await getTranslations({ locale, namespace: 'seo' });

  // Titre complet : le modèle « %s | Kalvin Takoudjou » du layout produirait
  // « Accueil | Kalvin Takoudjou », qui ne dit rien du métier.
  return pageMetadata({
    locale,
    path: '',
    title: t('home.title'),
    description: t('home.description'),
    imageAlt: t('site.imageAlt'),
    absoluteTitle: true,
  });
}

/**
 * Page d'accueil (`/fr` ou `/en`).
 *
 * Ordre de lecture voulu, de haut en bas :
 * 1. `HeroSection`     — qui je suis, en une phrase, avec le reçu de profil ;
 * 2. `ProjectsSection` — les projets mis en avant, sous forme de billets ;
 * 3. `StackSection`    — le relevé des technologies maîtrisées ;
 * 4. `CareerSection`   — le parcours, résumé ;
 * 5. `ContactCta`      — l'appel à l'action final vers la page Contact.
 *
 * @param params - Promesse contenant la langue issue de l'URL.
 */
export default async function HomePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  // Active le rendu statique des traductions dans les composants serveur.
  setRequestLocale(locale);

  return (
    <>
      {/* Réserve des logos de technologies : chaque tracé n'apparaît qu'une
          fois dans la page, et chaque usage n'en porte qu'une référence.

          Elle est déclarée ici, au niveau de la page, et non dans une section :
          les billets de projets (section 2) et le relevé de compétences
          (section 3) y puisent tous les deux. Restreinte aux seules
          compétences, comme auparavant, elle laissait sans logo les
          technologies citées par les projets et absentes du relevé — Traefik,
          Celery, PayDunya. */}
      <TechIconSprite />
      <HeroSection />
      <ProjectsSection />
      <StackSection />
      <CareerSection />
      <ContactCta />
    </>
  );
}
