/**
 * @file ProfileReceipt.tsx
 * @description Le reçu du profil — geste signature de la page d'accueil.
 *
 * @architecture
 * Composant serveur. Tout ce qui est chiffré est calculé à partir des données
 * (`PROJECT_COUNT_BY_CATEGORY`, `mostUsedTechnologies`) : ajouter un projet
 * met le reçu à jour sans toucher à ce fichier. Seule l'heure locale est un
 * îlot client (`LocalTime`).
 *
 * Répond à la lecture « 10 secondes » d'un recruteur : statut, poste,
 * formation, volume livré et technologies principales, sur un seul objet.
 */

import { useLocale, useTranslations } from 'next-intl';
import { PROJECTS, PROJECT_COUNT_BY_CATEGORY, mostUsedTechnologies } from '@/lib/data/projects';
import { CONTACT } from '@/lib/site';
import { padNumber } from '@/lib/format';
import { barcodeBars } from '@/lib/barcode';
import LocalTime from '@/components/ui/LocalTime';
import '@/components/ui/receipt.css';

/** Nombre de technologies citées sur la ligne « Stack ». */
const STACK_LINE_LENGTH = 5;

/** Largeur du code-barres du reçu, en unités de son `viewBox`. */
const BARCODE_WIDTH = 150;
/** Barres du code-barres, tirées du nom : identiques à chaque rendu (lib/barcode.ts). */
const BARCODE = barcodeBars('kalvin-takoudjou-profil', BARCODE_WIDTH);

/**
 * Ligne de reçu : libellé, pointillés, valeur.
 *
 * Rendue en paire `<dt>`/`<dd>` à l'intérieur d'une liste de définitions
 * `<dl>` : la structure « intitulé → valeur » est ainsi explicite pour les
 * lecteurs d'écran. Les pointillés sont dessinés en CSS (receipt.css).
 *
 * @param label    - Intitulé à gauche (ex. « Statut »).
 * @param children - Valeur à droite.
 * @param total    - Si vrai, ligne de total : style renforcé (`rc-total`).
 */
function ReceiptLine({ label, children, total = false }: { label: string; children: React.ReactNode; total?: boolean }) {
  return (
    <div className={total ? 'rc-line rc-total' : 'rc-line'}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * Reçu du profil, présenté comme un ticket de caisse qui sort d'une fente.
 *
 * Quatre blocs séparés par des filets pointillés :
 * 1. en-tête   — nom, poste, ville et fuseau ;
 * 2. situation — heure locale, statut, missions, poste, formation ;
 * 3. décompte  — nombre de projets par catégorie, puis total ;
 * 4. stack     — les technologies les plus utilisées, puis tampon et merci.
 */
export default function ProfileReceipt() {
  // Langue courante, transmise au formateur de l'heure (toujours sur 24 h).
  const locale = useLocale();
  const t = useTranslations('home.receipt');
  // Noms traduits des catégories de projets (« Web », « Mobile »…).
  const tCategories = useTranslations('project.categories');

  return (
    // <figure> nommée : un lecteur d'écran annonce « Reçu du profil, figure ».
    <figure className="rc" aria-label={t('label')}>
      {/* Tête de l'imprimante d'où sort le ticket : boîtier, voyant d'état,
          monogramme gravé et fente. Purement décorative. */}
      <div className="rc-printer" aria-hidden="true">
        <span className="rc-led" />
        <span className="rc-printer-mono kt-mono" />
        <span className="rc-slot" />
      </div>
      {/* Le papier du ticket. */}
      <div className="rc-paper">
        {/* Monogramme en tête, comme le logo imprimé d'un vrai ticket de caisse. */}
        <span className="rc-logo kt-mono" aria-hidden="true" />
        {/* Nom écrit en dur : c'est un nom propre, identique dans toutes les langues. */}
        <p className="rc-head">Kalvin Takoudjou</p>
        <p className="rc-sub">
          {t('role')}
          <br />
          {t('location')} · UTC+0
        </p>

        {/* `rc-lines--wrap` : une valeur trop longue pour tenir à côté de son
            libellé passe à la ligne suivante, alignée à droite. Sans cette
            variante, le libellé — insécable — était comprimé et venait
            s'imprimer **par-dessus** la valeur : sur un téléphone de 360 px,
            « POSTE ACTUEL » mordait d'environ 25 px sur « Ingénieur · Myriade
            Groupe », et de 65 px à 320 px ; « FORMATION ACTUELLE » faisait de
            même. Là où la ligne tient — sur ordinateur et sur les plus grands
            téléphones — rien ne change, au pixel près. */}
        <hr className="rc-rule" />
        <dl className="rc-lines rc-lines--wrap">
          {/* Heure actuelle à Lomé : seul îlot client du reçu, rafraîchi
              toutes les 15 secondes dans le navigateur. */}
          <ReceiptLine label={t('localTime')}>
            <LocalTime locale={locale} timeZone={CONTACT.timeZone} />
          </ReceiptLine>
          <ReceiptLine label={t('status')}>{t('statusValue')}</ReceiptLine>
          <ReceiptLine label={t('missions')}>{t('missionsValue')}</ReceiptLine>
          <ReceiptLine label={t('position')}>{t('positionValue')}</ReceiptLine>
          <ReceiptLine label={t('education')}>{t('educationValue')}</ReceiptLine>
        </dl>

        {/* Bloc 3 : décompte des projets, une ligne par catégorie, calculé
            depuis les données. `padNumber` affiche « 03 » plutôt que « 3 ». */}
        <hr className="rc-rule" />
        <dl className="rc-lines rc-lines--wrap">
          {PROJECT_COUNT_BY_CATEGORY.map(({ category, count }) => (
            <ReceiptLine key={category} label={tCategories(category)}>{padNumber(count)}</ReceiptLine>
          ))}
          <ReceiptLine label={t('total')} total>{padNumber(PROJECTS.length)}</ReceiptLine>
        </dl>

        {/* Bloc 4 : les 5 technologies les plus utilisées dans les projets,
            classées par nombre d'occurrences et séparées par « · ». */}
        <hr className="rc-rule" />
        <p className="rc-stack">
          <strong>{t('stack')}</strong> {mostUsedTechnologies(STACK_LINE_LENGTH).join(' · ')}
        </p>

        {/* Tampon de disponibilité, incliné comme un vrai coup de tampon. */}
        <p className="rc-stamp-row">
          <span className="rc-stamp">{t('stamp')}</span>
        </p>
        {/* Code-barres de pied de ticket (décor). */}
        <svg className="rc-barcode" viewBox={`0 0 ${BARCODE_WIDTH} 24`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {BARCODE.map(({ x, width }) => (
            <rect key={x} x={x} y="0" width={width} height="24" />
          ))}
        </svg>
        <p className="rc-thanks">{t('thanks')}</p>
      </div>
    </figure>
  );
}
