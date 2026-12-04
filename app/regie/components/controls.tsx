'use client';

/**
 * @file controls.tsx
 * @description Contrôles de la régie : un composant par nature de réglage.
 *
 * @architecture
 * `FieldControl` reçoit le **chemin** d'un réglage (`cursor.radius`) et choisit
 * le contrôle d'après son descripteur (`lib/visual/config.ts`) : interrupteur,
 * curseur, choix, couleur ou sélecteur de motif. Libellé, aide, bornes, pas et
 * unité viennent tous du descripteur — la régie n'écrit aucun de ces textes.
 * Un réglage ajouté au schéma apparaît donc ici sans qu'on touche à ce fichier.
 *
 * Chaque contrôle s'appuie sur un élément natif (`input`, `button`) : le clavier,
 * le focus et les lecteurs d'écran fonctionnent sans code supplémentaire.
 */

import { useId, useState, type CSSProperties } from 'react';
import {
  fieldOf,
  type ChoiceField,
  type ColorField,
  type NumberField,
  type VisualField,
  type VisualFieldPath,
  type VisualValue,
} from '@/lib/visual/config';
import { MOTIFS, MOTIF_IDS, motifShape, type MotifId } from '@/lib/visual/motifs';

interface FieldControlProps {
  /** Chemin du réglage dans la configuration, ex. `cursor.radius`. */
  path: VisualFieldPath;
  /** Valeur actuelle du réglage dans le brouillon. */
  value: VisualValue;
  /** Appelé avec le chemin et la nouvelle valeur à chaque modification. */
  onChange: (path: VisualFieldPath, value: VisualValue) => void;
}

/** Valeur d'un nombre telle qu'on la lit : « 35 % », « 220 px », « 0,5 s ». */
function formatNumber(value: number, field: NumberField): string {
  // Fraction 0–1 affichée en pourcentage entier : 0.35 → « 35 % ».
  if (field.percent) return `${Math.round(value * 100)} %`;
  // Format français (virgule décimale), deux décimales au plus.
  const text = value.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
  return field.unit ? `${text} ${field.unit}` : text;
}

/** Choisit et rend le bon contrôle pour le réglage désigné par `path`. */
export function FieldControl({ path, value, onChange }: FieldControlProps) {
  // Descripteur du réglage : nature, libellé, aide, bornes…
  const field: VisualField = fieldOf(path);
  // Identifiant unique stable, pour relier libellés, aides et champs.
  const id = useId();
  // Raccourci : les contrôles n'ont pas à connaître le chemin.
  const change = (next: VisualValue) => onChange(path, next);

  // Un cas par nature de réglage (`kind`) ; TypeScript affine le type de
  // `field` dans chaque branche (NumberField, ColorField…).
  switch (field.kind) {
    case 'boolean':
      return <SwitchControl id={id} label={field.label} hint={field.hint} checked={value === true} onChange={change} />;
    case 'number':
      return <SliderControl id={id} field={field} value={Number(value)} onChange={change} />;
    case 'choice':
      return <ChoiceControl id={id} field={field} value={String(value)} onChange={change} />;
    case 'color':
      return <ColorControl id={id} field={field} value={String(value)} onChange={change} />;
    case 'motif':
      return <MotifControl id={id} label={field.label} hint={field.hint} value={value as MotifId} onChange={change} />;
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ INTERRUPTEUR
   ═══════════════════════════════════════════════════════════════════════════ */

interface SwitchControlProps {
  /** Préfixe des identifiants (`${id}-label`, `${id}-hint`). */
  id: string;
  label: string;
  /** Phrase d'aide facultative sous le libellé. */
  hint?: string;
  /** État actuel : activé ou non. */
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/**
 * Interrupteur marche/arrêt (exporté, bien qu'aujourd'hui utilisé seulement
 * par `FieldControl` ci-dessus). C'est un `<button role="switch">` : le lecteur d'écran annonce « interrupteur,
 * activé / désactivé » grâce à `aria-checked`.
 */
export function SwitchControl({ id, label, hint, checked, onChange }: SwitchControlProps) {
  return (
    <div className="rg-field rg-field--inline">
      <div>
        <p id={`${id}-label`} className="rg-label">
          {label}
        </p>
        {hint && (
          <p id={`${id}-hint`} className="rg-hint">
            {hint}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        // Bascule à chaque clic (ou Espace / Entrée, natifs sur un bouton).
        onClick={() => onChange(!checked)}
        className="rg-switch"
      >
        {/* Pastille qui glisse d'un côté à l'autre (animée en CSS). */}
        <span aria-hidden="true" className="rg-switch-thumb" />
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ CURSEUR NUMÉRIQUE
   ═══════════════════════════════════════════════════════════════════════════ */

/** Curseur (`<input type="range">`) avec la valeur lisible affichée au-dessus. */
function SliderControl({ id, field, value, onChange }: { id: string; field: NumberField; value: number; onChange: (value: number) => void }) {
  // Part de la piste déjà parcourue : sert à la peindre (`regie.css`).
  const filled = ((value - field.min) / (field.max - field.min)) * 100;

  return (
    <div className="rg-field">
      <div className="rg-field-head">
        <label htmlFor={id} className="rg-label">
          {field.label}
        </label>
        {/* `<output>` : élément HTML prévu pour afficher le résultat d'un champ. */}
        <output htmlFor={id} className="rg-value">
          {formatNumber(value, field)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={field.min}
        max={field.max}
        step={field.step}
        value={value}
        // La valeur d'un champ est toujours une chaîne : on la reconvertit en nombre.
        onChange={(event) => onChange(Number(event.target.value))}
        aria-describedby={field.hint ? `${id}-hint` : undefined}
        // Le lecteur d'écran annonce « 35 % » plutôt que « 0,35 ».
        aria-valuetext={formatNumber(value, field)}
        className="rg-range"
        style={{ '--rg-fill': `${filled}%` } as CSSProperties}
      />
      {field.hint && (
        <p id={`${id}-hint`} className="rg-hint">
          {field.hint}
        </p>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ CHOIX — boutons radio natifs, habillés en pastilles
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Choix exclusif parmi quelques options. `<fieldset>` + `<legend>` regroupent
 * les boutons radio sous un même intitulé ; le `name` commun (l'`id`) fait
 * qu'un seul peut être coché, et les flèches du clavier passent de l'un à l'autre.
 */
function ChoiceControl({ id, field, value, onChange }: { id: string; field: ChoiceField; value: string; onChange: (value: string) => void }) {
  return (
    <fieldset className="rg-field rg-fieldset" aria-describedby={field.hint ? `${id}-hint` : undefined}>
      <legend className="rg-label">{field.label}</legend>
      <div className="rg-choices">
        {field.options.map((option) => (
          <label key={option.value} className="rg-choice">
            <input type="radio" name={id} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {field.hint && (
        <p id={`${id}-hint`} className="rg-hint">
          {field.hint}
        </p>
      )}
    </fieldset>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ COULEUR
   ═══════════════════════════════════════════════════════════════════════════ */

/** Code couleur complet : `#` suivi de 6 chiffres hexadécimaux (casse indifférente). */
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** Couleur : pastille native du navigateur + champ texte pour taper le code. */
function ColorControl({ id, field, value, onChange }: { id: string; field: ColorField; value: string; onChange: (value: string) => void }) {
  /**
   * Saisie en cours dans le champ de code, tant qu'elle n'est pas un code
   * complet (`#1f3`). `null` : le champ affiche la couleur du réglage — il suit
   * donc de lui-même la pastille, un préréglage ou un import.
   */
  const [pendingCode, setPendingCode] = useState<string | null>(null);

  /** Frappe dans le champ de code. */
  const handleCodeChange = (code: string) => {
    if (HEX_COLOR.test(code)) {
      // Code complet : transmis (en minuscules, forme canonique) et le champ
      // reprend l'affichage de la valeur du réglage.
      setPendingCode(null);
      onChange(code.toLowerCase());
    } else {
      // Code incomplet : gardé dans le champ, sans toucher au réglage.
      setPendingCode(code);
    }
  };

  return (
    <div className="rg-field">
      <div className="rg-field-head">
        <label htmlFor={id} className="rg-label">
          {field.label}
        </label>
        <div className="rg-color">
          <input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value)} className="rg-color-swatch" aria-describedby={field.hint ? `${id}-hint` : undefined} />
          {/* Champ libre : la saisie n'est transmise qu'une fois complète
              (`#rrggbb`). Quitter le champ sur un code incomplet le ramène à
              la couleur en vigueur. */}
          <input
            type="text"
            value={pendingCode ?? value}
            onChange={(event) => handleCodeChange(event.target.value)}
            onBlur={() => setPendingCode(null)}
            spellCheck={false}
            maxLength={7}
            aria-label={`${field.label} — code hexadécimal`}
            className="rg-color-code"
          />
        </div>
      </div>
      {field.hint && (
        <p id={`${id}-hint`} className="rg-hint">
          {field.hint}
        </p>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ▌ MOTIF — une vignette par forme du registre
   ═══════════════════════════════════════════════════════════════════════════ */

/** Côté du motif dans sa vignette, en unités du `viewBox` (24). */
const THUMBNAIL_SIZE = 14;

/** Choix du motif du fond : boutons radio présentés en vignettes dessinées. */
function MotifControl({ id, label, hint, value, onChange }: { id: string; label: string; hint?: string; value: MotifId; onChange: (value: MotifId) => void }) {
  return (
    <fieldset className="rg-field rg-fieldset" aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend className="rg-label">{label}</legend>
      <div className="rg-motifs">
        {MOTIF_IDS.map((motif) => {
          // Tracé du motif, mis à la taille de la vignette.
          const shape = motifShape(motif, THUMBNAIL_SIZE);
          return (
            <label key={motif} className="rg-motif">
              {/* Bouton radio natif (masqué visuellement en CSS) : clavier et
                  lecteur d'écran fonctionnent comme pour un choix ordinaire. */}
              <input type="radio" name={id} value={motif} checked={value === motif} onChange={() => onChange(motif)} />
              <span className="rg-motif-tile">
                {/* viewBox centré sur 0 : le motif, dessiné autour de l'origine,
                    tombe au milieu de la vignette. */}
                <svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
                  {/* Motif plein, ou motif en traits s'il déclare une épaisseur. */}
                  {shape.stroke === undefined ? (
                    <path d={shape.d} fill="currentColor" />
                  ) : (
                    <path d={shape.d} fill="none" stroke="currentColor" strokeWidth={shape.stroke} strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </svg>
                <span className="rg-motif-name">{MOTIFS[motif].label}</span>
              </span>
            </label>
          );
        })}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="rg-hint">
          {hint}
        </p>
      )}
    </fieldset>
  );
}
