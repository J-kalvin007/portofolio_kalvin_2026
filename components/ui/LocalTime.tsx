'use client';

/**
 * @file LocalTime.tsx
 * @description Heure locale de Kalvin (Lomé), affichée sur le reçu du profil
 * (accueil) et dans les coordonnées (page Contact).
 *
 * @remarks Information utile, pas décorative : un recruteur ou un client situé
 * sur un autre fuseau sait immédiatement s'il peut attendre une réponse.
 *
 * `useSyncExternalStore` abonne le composant à une horloge : au rendu serveur et
 * à l'hydratation, un repli neutre (`--:--`) est affiché — l'heure du build
 * serait fausse — puis l'heure réelle, mise à jour toutes les 15 secondes.
 */

import { useSyncExternalStore } from 'react';

/**
 * Intervalle de rafraîchissement : 15 s. L'affichage ne montre que les
 * minutes, l'heure affichée a donc au plus 15 s de retard sur la réalité —
 * imperceptible — pour un coût négligeable.
 */
const REFRESH_INTERVAL_MS = 15_000;
/** Texte affiché tant que l'heure réelle n'est pas connue (serveur, hydratation). */
const PLACEHOLDER = '--:--';

/**
 * Un formateur par langue et par fuseau, créé une seule fois.
 * Créer un `Intl.DateTimeFormat` est coûteux ; le réutiliser ne l'est pas.
 * Clé de la table : « langue|fuseau », ex. « fr|Africa/Lome ».
 */
const formatters = new Map<string, Intl.DateTimeFormat>();

/**
 * Renvoie l'heure actuelle dans le fuseau demandé, au format « HH:MM » sur 24 h.
 *
 * @param locale   - Langue d'affichage (« fr », « en »).
 * @param timeZone - Fuseau IANA (ex. « Africa/Lome »).
 */
function formatNow(locale: string, timeZone: string): string {
  const key = `${locale}|${timeZone}`;
  let formatter = formatters.get(key);
  // Premier appel pour cette combinaison : on crée et on mémorise le formateur.
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone });
    formatters.set(key, formatter);
  }
  return formatter.format(new Date());
}

/**
 * Abonnement attendu par `useSyncExternalStore` : appelle `onTick` à chaque
 * intervalle pour que React relise l'heure, et renvoie la fonction de
 * désabonnement (appelée au démontage du composant).
 */
function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, REFRESH_INTERVAL_MS);
  return () => window.clearInterval(id);
}

/**
 * Affiche l'heure locale courante dans un fuseau donné.
 *
 * @param locale   - Langue d'affichage.
 * @param timeZone - Fuseau IANA dont on affiche l'heure.
 */
export default function LocalTime({ locale, timeZone }: { locale: string; timeZone: string }) {
  // Trois arguments : (1) comment s'abonner aux changements, (2) comment lire
  // la valeur dans le navigateur, (3) quelle valeur utiliser au serveur et à
  // l'hydratation. React bascule de (3) à (2) sans erreur d'hydratation.
  const time = useSyncExternalStore(
    subscribe,
    () => formatNow(locale, timeZone),
    () => PLACEHOLDER,
  );

  // Repli : simple <span>, car « --:-- » n'est pas une heure valide pour
  // l'attribut `dateTime`. Heure réelle : balise <time>, sémantique.
  return time === PLACEHOLDER
    ? <span>{time}</span>
    : <time dateTime={time}>{time}</time>;
}
