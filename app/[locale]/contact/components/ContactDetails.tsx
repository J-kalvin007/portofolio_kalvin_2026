/**
 * @file ContactDetails.tsx
 * @description Coordonnées de la page Contact, présentées comme un reçu :
 * e-mail, les deux lignes téléphoniques, les profils publics, la localisation,
 * l'heure locale et la disponibilité.
 *
 * Composant serveur ; seule l'heure locale est un îlot client. Les valeurs
 * viennent de `lib/site.ts`, source unique partagée avec le pied de page.
 *
 * @architecture
 * Chaque ligne porte un pictogramme (`ContactIcon`) en tête de libellé. Les
 * pictogrammes se retrouvent alignés sur la même verticale d'une ligne à
 * l'autre, sans aucun filet ni cadre : c'est l'alignement qui structure la
 * fiche, et l'œil suit une colonne de glyphes plus vite qu'une colonne de mots
 * en capitales.
 *
 * Les lignes de réseaux ne sont pas écrites à la main : elles sont dépliées
 * depuis `SOCIAL_LINKS`. Un profil ajouté dans `lib/site.ts` apparaît donc ici,
 * dans le pied de page et dans le menu mobile en une seule modification — et un
 * profil dont l'adresse n'est pas connue n'apparaît nulle part.
 */

import { useLocale, useTranslations } from 'next-intl';
import { CONTACT, CV_PATH, SOCIAL_LINKS } from '@/lib/site';
import type { ContactIconName } from '@/components/ui/contact-icons';
import Arrow from '@/components/ui/Arrow';
import ContactIcon from '@/components/ui/ContactIcon';
import LocalTime from '@/components/ui/LocalTime';
import '@/components/ui/receipt.css';
import '@/components/ui/contact-icons.css';

/**
 * Une ligne de la fiche : pictogramme, libellé, pointillés, valeur.
 *
 * Le pictogramme est le premier enfant du `<dt>` — et non un troisième élément
 * de la ligne — pour que les pointillés continuent de s'étirer entre le libellé
 * et la valeur, quelle que soit la longueur du libellé.
 */
function DetailLine({ icon, label, children }: { icon: ContactIconName; label: string; children: React.ReactNode }) {
  return (
    <div className="rc-line">
      <dt>
        <ContactIcon name={icon} className="rc-glyph" />
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * Fiche de coordonnées (colonne gauche de la page Contact).
 *
 * Ordre des lignes : e-mail → téléphones → réseaux → ville → heure locale →
 * disponibilité ; puis, sous un filet, le bouton de téléchargement du CV.
 */
export default function ContactDetails() {
  // Langue courante, transmise à l'horloge locale.
  const locale = useLocale();
  const t = useTranslations('contact_page');
  const tProject = useTranslations('project');

  // Mention « (s'ouvre dans un nouvel onglet) », invisible à l'écran mais lue
  // par les lecteurs d'écran : le visiteur aveugle sait que le lien quitte
  // la page. Préparée une fois, réutilisée sur chaque lien externe.
  const newTab = <span className="sr-only"> {tProject('newTab')}</span>;

  return (
    // <aside> : contenu complémentaire à la page. Dès `lg`, la fiche reste
    // collée sous la barre de navigation (`sticky top-24`) pendant que le
    // visiteur fait défiler le calendrier ; `self-start` est indispensable,
    // sans lui l'élément serait étiré à toute la hauteur et ne collerait pas.
    <aside aria-labelledby="contact-details-title" className="lg:sticky lg:top-24 lg:self-start">
      {/* Le « papier » du reçu : fond clair dans les deux thèmes. */}
      <div className="rounded-card bg-paper p-6 text-[0.9375rem] text-paper-ink shadow-e1 sm:p-7">
        <h2 id="contact-details-title" className="text-overline font-semibold uppercase text-paper-muted">
          {t('details.title')}
        </h2>

        {/* Liste de définitions : chaque DetailLine est une paire dt/dd.
            `rc-lines--wrap`  : une valeur trop longue passe à la ligne ;
            `rc-lines--airy`  : interlignage plus généreux que sur l'accueil. */}
        <dl className="rc-lines rc-lines--wrap rc-lines--airy mt-5">
          {/* `mailto:` ouvre le logiciel de messagerie du visiteur. */}
          <DetailLine icon="mail" label={t('labels.email')}>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </DetailLine>

          {/* Les deux lignes tiennent dans une seule entrée : c'est une même
              coordonnée, joignable à deux numéros — pas deux coordonnées. */}
          <DetailLine icon="phone" label={t('labels.phone')}>
            <span className="rc-multi">
              {/* `href` au format `tel:+228…` (lien d'appel), `display` au
                  format lisible avec espaces. */}
              {CONTACT.phones.map((phone) => (
                <a key={phone.href} href={phone.href}>{phone.display}</a>
              ))}
            </span>
          </DetailLine>

          {/* Une ligne par réseau social déclaré dans lib/site.ts. */}
          {SOCIAL_LINKS.map(({ label, href, icon, handle }) => (
            <DetailLine key={label} icon={icon} label={label}>
              {/* `target="_blank"` ouvre un nouvel onglet ;
                  `rel="noopener noreferrer"` empêche la page ouverte
                  d'accéder à la nôtre via `window.opener` et masque l'origine. */}
              <a href={href} target="_blank" rel="noopener noreferrer">
                {handle} <Arrow direction="up-right" />
                {newTab}
              </a>
            </DetailLine>
          ))}

          <DetailLine icon="location" label={t('labels.location')}>
            {CONTACT.city}, {CONTACT.country}
          </DetailLine>

          {/* Heure courante à Lomé (îlot client). Le Togo est à UTC+0 toute
              l'année, sans heure d'été : la mention peut rester fixe. */}
          <DetailLine icon="clock" label={t('details.localTime')}>
            <LocalTime locale={locale} timeZone={CONTACT.timeZone} /> · UTC+0
          </DetailLine>

          <DetailLine icon="status" label={t('details.status')}>
            {t('details.statusValue')}
          </DetailLine>
        </dl>

        {/* Filet pointillé : `border-0` retire la bordure par défaut du <hr>,
            `border-t` n'en redessine que le haut. */}
        <hr className="my-6 border-0 border-t border-dashed border-paper-line" />

        {/* Bouton secondaire aux couleurs du papier (le reçu reste clair en thème sombre) */}
        <a
          href={CV_PATH}
          download
          className="inline-flex w-full items-center justify-center gap-2 rounded-control border border-paper-line px-5 py-3 font-semibold text-paper-ink
                     transition-colors duration-(--motion-fast) hover:border-paper-ink
                     focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stamp"
        >
          {t('details.cv')}
        </a>
      </div>
    </aside>
  );
}
