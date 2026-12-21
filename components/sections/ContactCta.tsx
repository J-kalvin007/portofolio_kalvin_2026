/**
 * @file ContactCta.tsx
 * @description Bloc d'appel au contact : trois manières d'agir (e-mail,
 * formulaire, CV). Termine l'accueil et la page À propos.
 *
 * Composant serveur, sans JavaScript côté navigateur.
 *
 * @design Le bloc reprend le **verso de la carte de visite** de la charte
 * graphique : aplat encre, filigrane du monogramme à droite, accroche en
 * Bodoni Moda (au-dessus de 24 px, comme l'exige la charte). Le bleu tampon ne
 * se posant jamais sur l'encre, l'action principale prend le papier ; en thème
 * sombre, le bandeau devient une surface levée et l'action retrouve le bleu
 * (voir `.kt-band` dans app/brand.css).
 */

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CONTACT, CV_PATH } from '@/lib/site';
import Arrow from '@/components/ui/Arrow';
import { CONTAINER, FOCUS_RING } from '@/components/ui/styles';

/** Gabarit du bouton principal (mêmes dimensions que `BUTTON_PRIMARY`), couleurs du bandeau. */
const BAND_PRIMARY =
  'vx-glow kt-band-primary inline-flex items-center justify-center gap-2 rounded-control px-5 py-3.5 text-[0.9375rem] font-semibold shadow-e1 cursor-pointer ' +
  'transition-[transform,box-shadow] duration-(--motion-fast) ease-emphasized hover:-translate-y-0.5 hover:shadow-e2 motion-reduce:transform-none ' +
  FOCUS_RING;

/**
 * Bloc final « Un projet, un poste ou une question ? » : texte à gauche, trois actions à droite
 * (écrire un e-mail, ouvrir le formulaire, télécharger le CV).
 */
export default function ContactCta() {
  const t = useTranslations('contact_cta');

  return (
    <section id="contact-rapide" aria-labelledby="contact-cta-title" className="kt-band py-section">
      {/* Filigrane du monogramme, fondu vers le texte (décor seul). */}
      <span className="kt-fili" aria-hidden="true" />
      {/* Dès `lg` : deux colonnes alignées par le BAS (`items-end`), pour que
          les boutons s'alignent sur la dernière ligne du texte. */}
      <div className={`${CONTAINER} grid items-end gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]`}>
        {/* Colonne texte. */}
        <div className="grid gap-4">
          <p className="kt-mark kt-band-overline text-overline font-semibold uppercase">{t('overline')}</p>
          {/* Accroche : Bodoni Moda, la police d'accent de la charte. */}
          <h2 id="contact-cta-title" className="font-accent text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] font-normal leading-[1.05] tracking-[-0.01em] text-balance">
            {t('title')}
          </h2>
          <p className="kt-band-lead text-lead">{t('description')}</p>
        </div>
        {/* Colonne actions, calée à droite sur grand écran. */}
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4 lg:justify-end">
          {/* Action principale : ouvre la messagerie du visiteur. */}
          <a href={`mailto:${CONTACT.email}`} className={BAND_PRIMARY}>
            {t('email')} <Arrow />
          </a>
          {/* Page Contact (formulaire et prise de rendez-vous). */}
          <Link href="/contact" className={`kt-band-link rounded-control ${FOCUS_RING}`}>{t('form')}</Link>
          {/* Téléchargement direct du CV. */}
          <a href={CV_PATH} download className={`kt-band-link rounded-control ${FOCUS_RING}`}>{t('cv')}</a>
        </div>
      </div>
    </section>
  );
}
