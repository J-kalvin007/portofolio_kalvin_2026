/**
 * @file propos/page.tsx
 * @description Page À propos — direction « Reçu ».
 *
 * @architecture
 * Composant **serveur** intégralement : aucune ligne de JavaScript propre à
 * la page n'est envoyée au navigateur.
 */

import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { Link } from '@/i18n/navigation';
import { PROJECTS } from '@/lib/data/projects';
import { CONTACT, CV_PATH } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import ContactCta from '@/components/sections/ContactCta';
import ContactIcon from '@/components/ui/ContactIcon';
import PageHeader from '@/components/ui/PageHeader';
import { BUTTON_PRIMARY, LINK_SECONDARY } from '@/components/ui/styles';
import '@/components/ui/contact-icons.css';
import { CareerLedger, MethodSection, ProfileCard, ProfileSection, RecommendationsSection } from './components/AboutSections';

/**
 * Métadonnées `<head>` de la page À propos, générées au build pour chaque langue.
 *
 * @param params - Promesse contenant le segment `[locale]` de l'URL.
 * @returns Titre, description, canonique et alternatives `hreflang` traduits.
 */
export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  // Langue validée ; une langue inconnue produit un 404.
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'seo' });

  // `path` est le chemin **sans** préfixe de langue : `pageMetadata` ajoute
  // lui-même `/fr` ou `/en` et calcule les liens alternatifs.
  return pageMetadata({
    locale,
    path: '/propos',
    title: t('about.title'),
    description: t('about.description'),
    imageAlt: t('site.imageAlt'),
  });
}

/**
 * Page À propos (`/fr/propos` ou `/en/propos`).
 *
 * Structure :
 * - `PageHeader`            — titre, accroche, boutons CV / Contact, faits clés
 *                             et, à droite, la fiche de profil (`ProfileCard`) ;
 * - `CareerLedger`          — le parcours présenté comme un registre comptable ;
 * - `MethodSection`         — la méthode de travail ;
 * - `ProfileSection`        — le profil détaillé ;
 * - `RecommendationsSection`— les recommandations reçues ;
 * - `ContactCta`            — l'appel à l'action final.
 *
 * @param params - Promesse contenant la langue issue de l'URL.
 */
export default async function AboutPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  // Indispensable au rendu statique : sans cet appel, next-intl lirait la
  // langue dans les en-têtes de la requête et forcerait un rendu dynamique.
  setRequestLocale(locale);

  // Tous les textes visibles de la page viennent de l'espace « about_page ».
  const t = await getTranslations({ locale, namespace: 'about_page' });

  return (
    <>
      {/* En-tête de page commun à toutes les pages intérieures (voir
          components/ui/PageHeader.tsx) : chaque zone est passée en prop. */}
      <PageHeader
        className="ab-page-head"
        overline={t('overline')}
        title={t('title')}
        lead={t('lead')}
        actions={
          <>
            {/* Lien simple <a> (et non <Link>) : c'est un fichier PDF statique
                servi depuis /public, pas une page de l'application. L'attribut
                `download` demande au navigateur de l'enregistrer. */}
            <a href={CV_PATH} download className={BUTTON_PRIMARY}>{t('ctaCv')}</a>
            {/* <Link> de next-intl : ajoute automatiquement le préfixe de langue. */}
            <Link href="/contact" className={LINK_SECONDARY}>{t('ctaContact')}</Link>
          </>
        }
        /* Trois faits vérifiables, en pied d'en-tête : le lieu et son fuseau,
           la disponibilité affichée sur la fiche, et le nombre de projets
           réellement présentés sur le site. */
        meta={
          <ul className="ab-facts">
            {/* Le seul fait qui soit une coordonnée porte son épingle, comme
                dans le pied de page et sur la page Contact. Les deux autres
                sont un tampon et un décompte : ils n'en demandent pas. */}
            <li>
              <span className="ab-fact">
                <ContactIcon name="location" />
                {CONTACT.city}, {CONTACT.country} · {t('facts.timezone')}
              </span>
            </li>
            <li>{t('card.stamp')}</li>
            {/* Le nombre est calculé depuis les données réelles : il reste juste
                quand on ajoute ou retire un projet. `count` alimente aussi la
                règle de pluriel ICU du message traduit. */}
            <li>{t('facts.projects', { count: PROJECTS.length })}</li>
          </ul>
        }
        aside={<ProfileCard />}
      />
      {/* Sections du corps de page, dans l'ordre de lecture. */}
      <CareerLedger />
      <MethodSection />
      <ProfileSection />
      <RecommendationsSection />
      <ContactCta />
    </>
  );
}
