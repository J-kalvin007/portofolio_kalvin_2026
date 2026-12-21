<a id="top"></a>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/banner-dark.svg" />
  <img src=".github/readme/banner-light.svg" alt="Kalvin Takoudjou — Ingénieur logiciel full-stack, backend et mobile. Du besoin métier au logiciel en production." width="100%" />
</picture>

# Portfolio & documentation technique

*Huit projets livrés, chacun avec son schéma d'architecture animé — un parcours, une méthode,
et une prise de rendez-vous branchée sur un agenda réel. Bilingue français / anglais.*

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16-11161D?style=for-the-badge&labelColor=11161D&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-11161D?style=for-the-badge&labelColor=11161D&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-11161D?style=for-the-badge&labelColor=11161D&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-11161D?style=for-the-badge&labelColor=11161D&logo=tailwindcss&logoColor=06B6D4)](https://tailwindcss.com)
<br />
[![next-intl](https://img.shields.io/badge/next--intl-FR%20%C2%B7%20EN-1F3BCC?style=for-the-badge&labelColor=11161D)](https://next-intl.dev)
[![Node.js](https://img.shields.io/badge/Node.js-24-1F3BCC?style=for-the-badge&labelColor=11161D&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Docker](https://img.shields.io/badge/Docker-pr%C3%AAt-1F3BCC?style=for-the-badge&labelColor=11161D&logo=docker&logoColor=white)](#deploiement)
[![Charte graphique](https://img.shields.io/badge/Charte-13%20planches-F0D861?style=for-the-badge&labelColor=11161D)](./charte_graphique)

<br />

<table>
<tr>
<td align="center">

**[🌐 Voir le site en ligne](https://kalvin.dealandconsulting.com)**
<br /><sub>kalvin.dealandconsulting.com</sub>

</td>
<td align="center">

**[🎨 Lire la charte graphique](./charte_graphique/Charte%20graphique%20Kalvin%20Takoudjou.pdf)**
<br /><sub>livret A4 · 13 planches</sub>

</td>
</tr>
</table>

[Démarrer](#demarrer) &nbsp;·&nbsp; [Architecture](#architecture) &nbsp;·&nbsp; [Identité visuelle](#design-system) &nbsp;·&nbsp; [La régie](#moteur-visuel) &nbsp;·&nbsp; [Recettes](#recettes) &nbsp;·&nbsp; [Déploiement](#deploiement) &nbsp;·&nbsp; [Pièges connus](#pieges)

</div>

<br />

> [!NOTE]
> **Le fond du site, ses lumières et l'éclairage de ses boutons se règlent depuis une page
> d'administration protégée — la _régie_ —, sans toucher au code ni redéployer.**
> Éteint (son état par défaut), ce moteur visuel n'ajoute strictement rien à la page.

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

## 📊 En un coup d'œil

<div align="center">

| 🗂️ Pages | 🌍 Langues | 💼 Projets | 🧰 Technologies | 🎛️ Réglages visuels | 🧪 Vérifications |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **4** publiques + **1** régie | **2** · FR / EN | **8** livrés | **23** · 5 groupes | **33** · 14 motifs · 6 préréglages | **356** de bout en bout |

</div>

| Ce qui compte | En une phrase |
| --- | --- |
| ⚡ **Rendu** | 8 documents (4 pages × 2 langues) **pré-rendus au build** ; le navigateur ne reçoit du JavaScript que pour quelques îlots interactifs. |
| 🧭 **Données** | Aucune base, aucun CMS : des fichiers TypeScript typés et deux catalogues de traductions. |
| 📅 **Rendez-vous** | Les créneaux sont lus dans Google Agenda et l'événement y est inscrit — **sans base de données**. |
| 🎛️ **Régie** | Un mot de passe vérifié par le serveur, une publication qui s'applique **à la visite suivante**. |
| 🛡️ **Sécurité** | CSP stricte, quotas par IP, validation Zod côté serveur, session signée HMAC. |
| 📏 **Taille** | ≈ 22 900 lignes de TypeScript, TSX et CSS — **chaque fichier commenté en français**. |
| 🎨 **Identité** | Une [charte graphique](#design-system) complète : monogramme, palette, Poppins et Bodoni Moda, 16 pictogrammes, sceau, motif — appliquée au site. |

<br />

## 📚 Sommaire

<table>
<tr>
<td valign="top" width="50%">

**I · Découvrir**

1. [Ce que fait le site](#ce-que-fait-le-site)
2. [Démarrer en 2 minutes](#demarrer)
3. [Variables d'environnement](#variables)

**II · Comprendre**

4. [Architecture](#architecture)
5. [Structure des dossiers](#structure)
6. [Les pages, une par une](#pages)
7. [Le moteur visuel et la régie](#moteur-visuel)

**III · Référence**

8. [Les composants](#composants)
9. [Les modules](#modules)
10. [Les API](#api)
11. [Identité visuelle et design](#design-system)
12. [Les données](#donnees)

</td>
<td valign="top" width="50%">

**IV · Maintenir**

13. [Recettes de maintenance](#recettes)
14. [Conventions de code](#conventions)
15. [Pièges connus](#pieges)

**V · Qualité & exploitation**

16. [Sécurité](#securite)
17. [Performance](#performance)
18. [Accessibilité](#accessibilite)
19. [Référencement](#referencement)
20. [Déploiement](#deploiement)
21. [Vérification](#verification)

</td>
</tr>
</table>

<br />

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<!--                              I · DÉCOUVRIR                               -->
<!-- ═══════════════════════════════════════════════════════════════════════ -->

<a id="ce-que-fait-le-site"></a>

## 🧭 1 · Ce que fait le site

| | Page | Adresse | Ce qu'on y trouve |
| :---: | --- | --- | --- |
| 🏠 | **Accueil** | `/fr` · `/en` | Reçu du profil sur le monogramme en filigrane, quatre projets phares en billets, les autres en lignes dépliables, relevé de compétences, parcours |
| 💼 | **Projets** | `/fr/projets` | Grille de huit cartes qui **se désintègrent** au clic, sommaire à aperçus, filtre par catégorie, et une **modale plein écran** par projet (pluies de texte et de logos, carrousel de captures, dossier complet, schéma d'architecture) |
| 👤 | **À propos** | `/fr/propos` | Fiche d'identité avec **portrait agrandissable en plein écran**, registre du parcours, quatre principes de méthode, langues / atouts / centres d'intérêt, recommandations |
| ✉️ | **Contact** | `/fr/contact` | **Prise de rendez-vous** (calendrier, créneaux libres, formulaire) et, replié dessous, le formulaire de message |
| 🎛️ | **Régie** | `/regie` | **Page d'administration**, absente de tout menu et jamais indexée : un écran de mot de passe, puis le réglage du motif du fond, des lumières et de l'éclairage des boutons, avec aperçu en direct |

### Les quatre fonctions à connaître avant de reprendre le projet

<table>
<tr>
<td width="50%" valign="top">

#### 🎛️ Le moteur visuel
Dessine le fond, les lumières qui suivent le curseur et l'éclairage des boutons à partir d'une
configuration publiée depuis la régie. **Éteint — son état par défaut —, il n'ajoute rien** :
le site est rendu exactement comme s'il n'existait pas.
→ [En savoir plus](#moteur-visuel)

</td>
<td width="50%" valign="top">

#### 🧩 Les schémas d'architecture
Calculés **au build** par une fonction pure, rendus en **SVG statique**. Seule l'animation est
en CSS : aucun calcul dans le navigateur.
→ [`components/architecture/`](#composants)

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### 🪟 La modale des projets
Son état vit **dans l'adresse** (`#projet-…`) : un projet se partage par un lien, le bouton
« retour » la referme, et les huit dossiers sont dans le HTML — **indexables et lisibles sans
JavaScript**.

</td>
<td width="50%" valign="top">

#### 📅 Le rendez-vous
Lit les créneaux occupés dans **Google Agenda** et y inscrit l'événement retenu. Sans
configuration, il continue de fonctionner en mode « demande », et l'e-mail part quand même.
→ [Les API](#api)

</td>
</tr>
</table>

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="demarrer"></a>

## 🚀 2 · Démarrer en 2 minutes

> [!IMPORTANT]
> **Prérequis : Node.js 24** (le `Dockerfile` en fait foi) et **npm**.

```bash
# 1. Installer les dépendances
npm install

# 2. Créer votre fichier de configuration (toutes les variables sont facultatives)
cp .env.example .env

# 3. Lancer le serveur de développement
npm run dev          # → http://localhost:3000
```

### Les commandes du projet

| Commande | Ce qu'elle fait |
| --- | --- |
| `npm run dev` | Serveur de développement sur le port **3000** |
| `npm run typecheck` | TypeScript strict — **aucune erreur tolérée** |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run build` | Build de production : pages statiques + serveur autonome (*standalone*) |
| `npm run start` | Sert le build — préférer `node .next/standalone/server.js` |

<details>
<summary><b>▶ Lancer le serveur autonome après un build</b></summary>

<br />

Le serveur autonome attend ses fichiers statiques à côté de lui :

```bash
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
PORT=3000 node .next/standalone/server.js
```

</details>

<details>
<summary><b>▶ Lancer avec Docker</b></summary>

<br />

```bash
docker compose up --build
```

Image `node:24-alpine`, utilisateur non root, port **3000**, variables lues dans `.env`.
Détails dans [Déploiement → Docker](#docker).

</details>

<details>
<summary><b>▶ Ouvrir la régie en local</b></summary>

<br />

1. Renseigner `VISUAL_ADMIN_PASSWORD` dans `.env`.
2. Relancer le serveur.
3. Aller sur `http://localhost:3000/regie` — **ou cliquer dix fois d'affilée sur le logotype du pied de page**.

Ce que vous y publiez est enregistré dans `.data/visual-config.json` (ignoré par Git).
**Supprimer ce fichier ramène le site à son fond d'origine.**

</details>

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="variables"></a>

## 🔐 3 · Variables d'environnement

Toutes les variables sont déclarées et documentées dans **deux fichiers jumeaux** :

| Fichier | Versionné ? | Rôle |
| --- | :---: | --- |
| `.env.example` | ✅ oui | **Le modèle** : chaque variable, son rôle, où la trouver — et **aucune valeur** |
| `.env` | ❌ non (`.gitignore`) | **Vos valeurs réelles**, sur votre machine uniquement |

En production, les mêmes variables se saisissent dans les réglages de l'hébergeur
(Vercel : *Settings → Environment Variables*). Un fichier `.env` n'est **jamais** déployé.

> [!WARNING]
> **Les variables sont lues au moment du build** pour les pages statiques : une valeur modifiée
> sur l'hébergeur n'a d'effet qu'après un nouveau déploiement.

> [!CAUTION]
> Une variable préfixée `NEXT_PUBLIC_` part **en clair** dans le JavaScript du navigateur.
> **Aucun secret ne doit porter ce préfixe.**

### Le tableau complet

> [!TIP]
> **Aucune variable n'est obligatoire pour que le site s'affiche** : chacune débloque une fonction.

| Groupe | Variable | Sans elle… | Où la trouver |
| :---: | --- | --- | --- |
| 🌐 | `NEXT_PUBLIC_SITE_URL` | Canoniques, sitemap, JSON-LD et aperçus de partage reprennent le domaine de repli de `lib/site.ts`. **Le build l'annonce en clair.** | Votre domaine, sans `/` final. Aujourd'hui `https://kalvin.dealandconsulting.com` |
| ✉️ | `EMAIL_HOST_USER` | Les deux formulaires répondent « service momentanément indisponible » (**503**) | **Toujours requise** : c'est l'adresse qui reçoit, et celle qui expédie |
| ✉️ | `BREVO_API_KEY` | Le site retombe sur le SMTP | Clé d'API v3 de Brevo. **Recommandée sur Vercel** |
| ✉️ | `EMAIL_HOST_PASSWORD` | Aucun envoi possible si `BREVO_API_KEY` est absente aussi | Mot de passe d'**application** Google (jamais celui du compte) |
| 📅 | `GOOGLE_CALENDAR_ID` | Le calendrier propose les créneaux des règles, sans confronter l'agenda réel | Agenda Google → Paramètres → Identifiant de l'agenda |
| 📅 | `GOOGLE_SERVICE_ACCOUNT_EMAIL` | *idem* | Champ `client_email` de la clé JSON du compte de service |
| 📅 | `GOOGLE_PRIVATE_KEY` | *idem* | Champ `private_key` de la même clé (les `\n` littéraux sont convertis) |
| 🎛️ | `VISUAL_ADMIN_PASSWORD` | **La régie reste fermée** : sa page s'affiche, mais aucun mot de passe n'est accepté. Le site fonctionne normalement | Un mot de passe de votre choix. Vérifié par le serveur, jamais envoyé au navigateur. **Aucune valeur de repli dans le code** |
| 🎛️ | `UPSTASH_REDIS_REST_URL` | Hors Vercel : la régie enregistre dans un fichier local. **Sur Vercel : « Publier » est refusé** (pas de disque durable) | Console Upstash → base Redis → *REST API* |
| 🎛️ | `UPSTASH_REDIS_REST_TOKEN` | *idem* | Même écran. **Secret** : il donne le droit de lire et d'écrire dans la base |

> [!NOTE]
> **Agenda** — il doit être **partagé** avec l'adresse du compte de service, avec le droit
> « Apporter des modifications aux événements ».
>
> **Régie** — ses trois variables sont lues **à l'exécution**. Pour changer le mot de passe :
> modifier la valeur, puis relancer le serveur (ou redéployer). Toutes les sessions ouvertes sont
> fermées d'office, car la clé qui les signe est dérivée du mot de passe.

Trois autres variables sont posées **par Vercel, jamais par vous** :

| Variable | Effet |
| --- | --- |
| `VERCEL` | Bascule la forme du build et active l'encodage AVIF |
| `VERCEL_ENV` | `production` / `preview` / `development` — c'est elle qui fait passer une **préversion** en `noindex` |
| `NODE_ENV` | Mode d'exécution standard de Node |

<a id="transport-email"></a>

### ✉️ Quel transport d'e-mail choisir ?

`lib/mailer.ts` prend **le premier transport configuré**, dans cet ordre :

```mermaid
flowchart LR
    A([Envoi d'un e-mail]) --> B{BREVO_API_KEY ?}
    B -- oui --> C[🟢 API HTTP Brevo]
    B -- non --> D{EMAIL_HOST_PASSWORD ?}
    D -- oui --> E[🔵 SMTP Gmail]
    D -- non --> F[🔴 503 · formulaires indisponibles]
```

| Transport | Idéal pour | Ce qu'il faut |
| --- | --- | --- |
| **API HTTP (Brevo)** | Plateforme sans serveur — **Vercel** | `BREVO_API_KEY` + `EMAIL_HOST_USER` validée comme expéditeur chez Brevo |
| **SMTP (Gmail)** | Serveur qui tourne en continu — Docker, VPS | `EMAIL_HOST_USER` + `EMAIL_HOST_PASSWORD` |
| *aucun* | — | Les formulaires répondent 503, le reste du site fonctionne |

**Pourquoi Brevo sur Vercel ?** Le SMTP excelle sur un serveur permanent : la connexion se
réutilise, la latence disparaît. Sur une fonction sans serveur il est fragile — poignée de main
TLS et authentification à chaque démarrage à froid, refus fréquents de Google depuis les adresses
de centres de données (`535-5.7.8`), quota lié au compte personnel. L'API HTTP n'a aucun de ces
trois problèmes : une requête, une réponse.

> [!TIP]
> **Mettre Brevo en place** : compte gratuit (300 e-mails / jour) → validation de l'adresse
> d'expédition dans *Expéditeurs et adresses IP* → création d'une clé d'API v3.

<a id="stockage-regie"></a>

### 💾 Où la régie enregistre ses réglages

Le site n'a pas de base de données. Pour qu'un réglage publié s'applique à **tous** les visiteurs,
il faut pourtant l'écrire quelque part de durable. `lib/visual/store.ts` choisit seul :

| Stockage | Quand | Où |
| --- | --- | --- |
| 🟢 **Upstash Redis** | `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN` définies | Une clé Redis, lue et écrite par HTTPS. **Requis sur Vercel** |
| 🔵 **Fichier local** | Sinon, hors Vercel — poste de développement, Docker | `.data/visual-config.json`, ignoré par Git |
| 🔴 *aucun* | Sur Vercel sans Upstash | La régie s'ouvre et l'aperçu fonctionne, mais « Publier » répond **503** |

Upstash se pilote par de simples requêtes HTTPS : **aucune dépendance à installer**, aucune
connexion à maintenir, et une offre gratuite très au-delà du besoin (une clé, lue quelques fois
par jour). L'intégration Upstash du tableau de bord Vercel pose `KV_REST_API_URL` et
`KV_REST_API_TOKEN` à la place : **ces deux noms sont acceptés aussi**.

> [!TIP]
> **Mise en place** : compte gratuit sur upstash.com → créer une base Redis → section *REST API*
> → copier l'URL et le jeton dans les variables de l'hébergeur → redéployer.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<!--                             II · COMPRENDRE                              -->
<!-- ═══════════════════════════════════════════════════════════════════════ -->

<a id="architecture"></a>

## 🏗️ 4 · Architecture

### Le principe : tout au serveur, sauf ce qui doit bouger

Les quatre pages sont **pré-rendues au build** — 8 documents : 4 pages × 2 langues.
Le JavaScript envoyé au navigateur se limite à des **îlots** : des composants isolés qui ont
besoin d'un état, d'un événement ou d'une mesure. **Tout le reste est du HTML.**

La **régie** est la seule page rendue à la demande : à chaque visite, c'est le serveur qui décide
d'envoyer l'écran de mot de passe ou le panneau, d'après le cookie de session.

<details>
<summary><b>▶ La liste exhaustive des îlots client</b></summary>

<br />

| Îlot | Rôle |
| --- | --- |
| `components/layout/Navbar` | Menu mobile, verrouillage du défilement |
| `components/visual/LightField` | Halo du curseur, traîne, lueur des motifs autour d'un bouton survolé. Lumières éteintes : ne rend rien, n'installe aucun écouteur |
| `components/visual/SecretTrigger` | Compte les clics sur le logotype du pied de page : dix d'affilée ouvrent la régie |
| `app/regie/components/*` | La régie entière : connexion, panneau, aperçu en direct, import et export |
| `components/layout/ThemeToggle`, `ThemeInitializer`, `lib/useTheme` | Préférence de thème |
| `components/ui/LocalTime` | Heure de Lomé, calculée chez le visiteur |
| `components/architecture/ArchitectureFigure` | Apparition et pause des flux d'un schéma |
| `components/project/TicketGallery`, `LightboxLayer`, `ImageLightbox` | Visionneuse plein écran (framer-motion, chargée au premier clic) |
| `components/project/ProjectCard`, `ProjectScene`, `ProjectCarousel`, `RainColumn` | Désintégration, scène de la modale, carrousel, pluies |
| `app/[locale]/projets/components/ProjectShowcase` | Filtre, sommaire, modale |
| `app/[locale]/propos/components/PortraitViewer` | Portrait en plein écran |
| `app/[locale]/contact/components/BookingCalendar`, `ContactForm` | Rendez-vous et message |
| `app/[locale]/error.tsx`, `not-found.tsx`, `global-error.tsx`, `components/layout/pageErreur` | Écrans d'erreur |

</details>

### Le trajet d'une requête

```mermaid
flowchart TD
    R([🌍 Requête du visiteur]) --> P["<b>proxy.ts</b><br/>next-intl détecte la langue<br/>/ → /fr ou /en · préfixe les adresses<br/><i>ignore /api, /regie et les fichiers statiques</i>"]
    P --> L["<b>app/layout.tsx</b><br/>enveloppe vide<br/>ne rend ni &lt;html&gt; ni &lt;body&gt;"]
    L --> LL["<b>app/[locale]/layout.tsx</b><br/>&lt;html lang&gt; · script anti-flash du thème<br/>métadonnées · configuration visuelle publiée<br/>Navbar · &lt;main&gt; · Footer"]
    L --> RL["<b>app/regie/layout.tsx</b><br/>son propre &lt;html lang=&quot;fr&quot;&gt;<br/>marqué noindex"]
    LL --> PG["<b>app/[locale]/&lt;page&gt;/page.tsx</b><br/>composant serveur : lit les données,<br/>traduit, compose les sections"]
    RL --> RP["<b>app/regie/page.tsx</b><br/>vérifie le cookie de session<br/>→ écran de mot de passe ou panneau"]

    classDef site fill:#eef6ff,stroke:#3178c6,color:#0b2545;
    classDef regie fill:#fff4e6,stroke:#d9480f,color:#5c2400;
    class LL,PG site;
    class RL,RP regie;
```

Le site et la régie sont **deux documents distincts** posés sous la même enveloppe. On passe de
l'un à l'autre par un **vrai chargement de page**, jamais par une navigation côté client : la
régie arrive ainsi sans les feuilles ni l'état du site, et le site est toujours relu avec les
derniers réglages publiés.

### Les données

**Aucune base, aucun CMS.** Les données vivent dans des fichiers TypeScript typés (`lib/data/`)
et les textes dans deux catalogues JSON (`messages/`). Les types des projets sont **dérivés du
catalogue de traductions** : déclarer un projet avec une clé inexistante est une **erreur de
compilation**.

Une seule donnée vit hors du code : la **configuration visuelle** publiée depuis la régie
(voir [Où la régie enregistre ses réglages](#stockage-regie)). Elle est lue par
`app/[locale]/layout.tsx` au moment où une page est générée, puis **figée dans le HTML** :
aucune requête ne part vers le stockage pendant une visite.

### Les langues

`next-intl` 4, messages **typés** : `types/i18n.types.ts` déclare `Messages` à partir de
`messages/fr.json` et vérifie **dans les deux sens** que `en.json` a exactement les mêmes clés.
Une clé oubliée casse la compilation, avec son nom dans le message d'erreur.
Le cheminement complet est décrit dans [`i18n_walkthrough.md`](./i18n_walkthrough.md).

### Le thème

Un script synchrone injecté dans le `<head>` pose la classe `dark` **avant le premier rendu
visuel** — c'est lui, et lui seul, qui empêche le flash blanc. Le store zustand
(`lib/useTheme.ts`) ne fait que suivre, une fois l'hydratation terminée.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="structure"></a>

## 🗂️ 5 · Structure des dossiers

> [!NOTE]
> Ordre de grandeur : **≈ 22 900 lignes** de TypeScript, TSX et CSS, dont **≈ 4 800** pour le
> moteur visuel et la régie (`lib/visual`, `components/visual`, `app/regie`, `app/api/regie`).

```text
📦 portofolio_kalvin_2026
│
├── 📁 app/
│   ├── layout.tsx                  enveloppe racine vide (voir Architecture)
│   ├── globals.css                 base : police, défilement, sélection, guillemets, MOTIF DE FOND
│   ├── design-system.css           valeurs clair/sombre + rôles Tailwind (@theme)
│   ├── brand.css                   éléments de la charte : monogramme, sceau, pictogrammes (kt-)
│   ├── not-found.tsx               404 hors contexte de langue (document complet)
│   ├── global-error.tsx            panne totale (document complet)
│   ├── robots.ts · sitemap.ts      fichiers d'indexation, construits depuis lib/site.ts
│   │
│   ├── 📁 [locale]/                ─── LE SITE PUBLIC, dans chaque langue ───
│   │   ├── layout.tsx              <html>, métadonnées, navigation, pied de page,
│   │   │                           configuration visuelle publiée (VisualStyle, LightField)
│   │   ├── page.tsx                🏠 ACCUEIL
│   │   ├── components/
│   │   │   ├── HomeSections.tsx    hero, projets, compétences, parcours (serveur)
│   │   │   ├── ProfileReceipt.tsx  le reçu du profil
│   │   │   └── home.css
│   │   ├── 📁 projets/
│   │   │   ├── page.tsx            💼 PROJETS : prépare les entrées, rend le décor
│   │   │   └── components/ProjectShowcase.tsx   filtre, sommaire, grille, modale (client)
│   │   ├── 📁 propos/
│   │   │   ├── page.tsx            👤 À PROPOS
│   │   │   └── components/
│   │   │       ├── AboutSections.tsx    fiche, registre, méthode, profil, recommandations
│   │   │       ├── PortraitViewer.tsx   portrait plein écran (client)
│   │   │       └── about.css
│   │   ├── 📁 contact/
│   │   │   ├── page.tsx            ✉️ CONTACT
│   │   │   └── components/
│   │   │       ├── BookingCalendar.tsx  prise de rendez-vous (client)
│   │   │       ├── ContactForm.tsx      formulaire de message (client)
│   │   │       ├── ContactDetails.tsx   coordonnées (serveur)
│   │   │       └── booking.css
│   │   └── error.tsx · not-found.tsx    écrans d'erreur localisés
│   │
│   ├── 📁 regie/                   ─── 🎛️ LA RÉGIE — hors [locale], donc hors langues ───
│   │   ├── layout.tsx              son propre document : <html lang="fr">, noindex, thème
│   │   ├── page.tsx                serveur : cookie de session → connexion ou panneau
│   │   ├── regie.css               toute l'interface de la régie (classes rg-)
│   │   └── components/
│   │       ├── LoginForm.tsx       écran de mot de passe
│   │       ├── RegiePanel.tsx      sections, brouillon, publication, déconnexion, diagnostic
│   │       ├── controls.tsx        un contrôle par nature de réglage, construit depuis le schéma
│   │       ├── Preview.tsx         aperçu en direct, avec le vrai moteur
│   │       └── Transfer.tsx        exporter, importer, réinitialiser
│   │
│   └── 📁 api/                     ─── 🔌 LES QUATRE ROUTES ───
│       ├── sendEmail/route.ts      formulaire de message
│       ├── rendezvous/route.ts     créneaux libres (GET) et réservation (POST)
│       ├── regie/session/route.ts  ouverture (POST) et fermeture (DELETE) de session
│       └── regie/config/route.ts   lecture (GET) et publication (PUT) de la configuration
│
├── 📁 components/
│   ├── architecture/               schéma d'architecture : SVG serveur + animation CSS
│   ├── layout/                     navigation, pied de page, logotype, thème, erreurs
│   ├── project/                    billets, cartes, modale, scène, carrousel, galerie, visionneuse
│   ├── ui/                         primitives : en-têtes, flèche, heure locale, logos, pictogrammes
│   └── visual/                     moteur visuel côté page : feuille injectée, lumières,
│                                   éclairage des boutons, porte d'entrée de la régie
│
├── 📁 lib/
│   ├── architecture/layout.ts      géométrie des schémas (fonction pure)
│   ├── booking/                    disponibilités, contrat, Google Agenda, fichier .ics
│   ├── data/                       projets, schémas, compétences — la matière du site
│   ├── visual/                     moteur visuel : schéma des réglages, motifs, tuiles SVG,
│   │                               variables CSS, préréglages, session, stockage
│   ├── contact.ts                  contrat du formulaire de message
│   ├── rate-limit.ts               quota par adresse IP, partagé par les quatre API
│   ├── seo.ts · site.ts            métadonnées et constantes d'identité
│   └── fonts.ts · format.ts · html-escape.ts · theme-preference.ts · useTheme.ts
│
├── 📁 hooks/useClientSnapshot.ts   lecture sans écart d'hydratation
├── 📁 i18n/                        routing, navigation, requête, résolution des paramètres
├── 📁 messages/                    fr.json · en.json — ≈ 420 textes par langue, 17 espaces de noms
├── 📁 types/i18n.types.ts          typage des traductions + garde de parité
├── 📁 public/                      images des projets, portrait, logo, CV, icônes de la charte,
│                                   brand/ (monogramme, sceau, filigrane, sprite de pictogrammes)
├── 📁 charte_graphique/            🎨 LA CHARTE : livret HTML + PDF, logos, motifs, polices, jetons
├── 📁 .github/readme/              bannière, séparateur et nuancier de ce README
├── proxy.ts                        détection de langue (ex-middleware) ; ignore /api et /regie
├── next.config.ts                  en-têtes, cache, moteur d'images, forme du build
└── .data/visual-config.json        réglages publiés par la régie sans stockage distant —
                                    créé à la première publication, ignoré par Git
```

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="pages"></a>

## 📄 6 · Les pages, une par une

### 🏠 Accueil — `app/[locale]/page.tsx`

Composant serveur. Compose **quatre sections** de `components/HomeSections.tsx` :

| # | Section | Contenu |
| :---: | --- | --- |
| 1 | **Hero** | Titre, chapeau, deux actions, et le **reçu du profil** (`ProfileReceipt`) : un ticket de caisse qui récapitule statut, poste, formation et nombre de projets par catégorie, avec l'heure locale de Lomé |
| 2 | **Projets** | Les projets phares en `ProjectTicket` (variante `summary`), puis les autres en lignes de reçu dépliables (`<details>`), chacune avec son billet complet et son schéma |
| 3 | **Relevé de compétences** | Les 23 technologies groupées par usage, chacune avec son logo et le **nombre de projets qui l'emploient** — compté, pas écrit (`TECH_USAGE`) |
| 4 | **Parcours** | Expérience et formation, en deux colonnes |

### 💼 Projets — `app/[locale]/projets/page.tsx`

Le composant serveur prépare pour chaque projet une **entrée** (numéro, titre, catégorie traduite,
année, capture, résumé, description longue, captures, stack, liens) et un **dossier complet**
(`ProjectDetail`, rendu serveur). Il confie le tout à `ProjectShowcase` (client), qui gère :

- 🎚️ le **filtre par catégorie**, avec désintégration des cartes écartées ;
- 🧭 le **sommaire** à micro-aperçus, qui suit la lecture (`IntersectionObserver`) ;
- 🪟 la **modale plein écran** : barre d'identité collante, scène à trois colonnes (`ProjectScene`), puis le dossier ;
- ↔️ la navigation **d'un projet à l'autre** sans refermer.

> [!NOTE]
> **Points structurants**
> - L'état ouvert est lu dans l'adresse par `useSyncExternalStore` — aucun écart d'hydratation, aucun `setState` dans un effet.
> - Les huit dossiers sont **dans le HTML**, masqués par une classe (jamais par l'attribut `hidden`, voir [Pièges connus](#pieges)). Sans JavaScript, l'ancre d'une carte les révèle en pleine page (`:target`).
> - La scène n'est montée que pour le projet ouvert : **aucune capture d'un projet fermé n'est téléchargée**.

### 👤 À propos — `app/[locale]/propos/page.tsx`

Cinq sections de `components/AboutSections.tsx`, **toutes rendues par le serveur** :

| Section | Ce qu'elle montre |
| --- | --- |
| `ProfileCard` | Un badge de papier tenu par une attache, avec le portrait (îlot `PortraitViewer`) et le tampon « Disponible » |
| `CareerLedger` | Un registre : la période reste en marge pendant la lecture (`position: sticky`) |
| `MethodSection` | Quatre principes, numérotés en chiffres évidés |
| `ProfileSection` | Langues (avec conduites de points), atouts, centres d'intérêt |
| `RecommendationsSection` | Trois papiers inclinés et agrafés, qui se redressent au survol |

Les apparitions au défilement sont écrites en CSS (`animation-timeline: view()`), doublement
gardées par `@supports` et `prefers-reduced-motion` : **la page ne contient aucun observateur
JavaScript**.

### ✉️ Contact — `app/[locale]/contact/page.tsx`

| Composant | Type | Rôle |
| --- | :---: | --- |
| `ContactDetails` | serveur | Les coordonnées en lignes de reçu, colonne collante : e-mail, deux lignes téléphoniques, profils publics, lieu, heure locale, disponibilité. Chaque ligne s'ouvre sur son pictogramme, tous alignés sur la même verticale |
| `BookingCalendar` | client | Trois étapes : **une date, une heure, ses coordonnées**. Le navigateur **ne connaît aucune règle de disponibilité** : il affiche les créneaux libres que l'API lui donne |
| `ContactForm` | client | Le formulaire de message, replié sous le rendez-vous |

### 🎛️ Régie — `app/regie/page.tsx`

La page d'administration du fond et des lumières. Elle n'apparaît dans **aucun menu, aucun plan
de site, aucun `robots.txt`** ; on y entre par son adresse, ou par **dix clics d'affilée sur le
logotype du pied de page**.

`page.tsx` est un composant **serveur**, rendu à chaque visite (`dynamic = 'force-dynamic'`).
Il lit le cookie de session et rend l'un **ou** l'autre :

- 🔒 **`LoginForm`** — un champ, un bouton. Le formulaire ne sait pas si le mot de passe est bon :
  il l'envoie à `/api/regie/session`, puis recharge la page. Tant que la session n'est pas valide,
  **ni le panneau ni la configuration ne sont envoyés au navigateur** : il n'y a rien à débloquer
  en trafiquant l'état d'une page.
- 🎛️ **`RegiePanel`** — le panneau. Deux configurations y cohabitent : `published` (ce que le site
  affiche réellement) et `draft` (ce que les contrôles modifient). L'aperçu rend le brouillon ; le
  site ne change que lorsque « Publier » a réussi.

**Les dix sections du panneau**

| Section | Contenu |
| --- | --- |
| **Vue générale** | L'interrupteur général des lumières, un résumé cliquable de chaque famille de réglages, le stockage en service |
| **Motif · Lumières · Curseur · Ambiance · Boutons · Confort** | Les 32 réglages du schéma, répartis par famille |
| **Préréglages** | Six configurations complètes à charger dans le brouillon |
| **Configuration** | Exporter (copier ou télécharger le JSON), importer (coller ou choisir un fichier), réinitialiser avec confirmation |
| **Diagnostic** | Ce que le moteur fait réellement : tuile en service, nombre de motifs à l'écran, poids du CSS ajouté, cadence du halo, préférences du système |

> [!TIP]
> Les sections de réglages **ne sont pas écrites à la main** : chacune affiche les champs du
> schéma (`VISUAL_FIELDS`) dont le chemin commence par son nom. **Un réglage ajouté au schéma
> trouve sa place dans le panneau sans qu'on touche à la régie.**

La régie est en français et hors du routage par langue : ses textes sont dans ses composants,
pas dans `messages/`. C'est un outil réservé au propriétaire du site.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="moteur-visuel"></a>

## 🎛️ 7 · Le moteur visuel et la régie

Le fond du site — son motif, ses lumières, l'éclairage de ses boutons — n'est plus écrit en dur.
Il est **calculé à partir d'une configuration** que le propriétaire du site règle et publie
depuis la régie.

> [!IMPORTANT]
> ### La règle qui prime : éteint, il n'existe pas
> La configuration par défaut **est** le site d'origine : fond de points, lumières éteintes. Avec
> elle, le moteur n'émet **rien** — aucune feuille de style, aucun attribut, aucun élément, aucun
> écouteur. `<main>` est rendu sans classe, comme avant. Tout ce qui suit ne s'applique qu'à
> partir du moment où un réglage est publié.

### De la configuration à l'écran

```mermaid
flowchart TD
    C["<b>lib/visual/config.ts</b><br/>VisualConfig + VISUAL_FIELDS<br/>forme · valeurs par défaut · bornes · libellés"]
    C -- "sanitizeVisualConfig() — toute valeur entrante passe par là" --> T
    C --> S
    T["<b>lib/visual/tile.ts</b><br/>le motif → une tuile SVG<br/>éteinte · allumée · masque de scintillement"]
    S["<b>lib/visual/css.ts</b><br/>la configuration → variables CSS (--vx-*, --ds-grain)<br/>et attributs (data-vx, data-vx-ambient, data-vx-buttons)"]
    T --> S
    S --> L["<b>app/[locale]/layout.tsx</b><br/>lit la configuration publiée"]
    L --> V1["&lt;VisualStyle&gt;<br/>feuille de variables dans le &lt;head&gt;"]
    L --> V2["data-vx-*<br/>sur &lt;html&gt;"]
    L --> V3["&lt;LightField&gt;<br/>dans &lt;main&gt;"]
    V1 & V2 & V3 --> CSS["<b>components/visual/visual.css</b><br/>les règles qui lisent ces variables et ces attributs"]
```

### Trois choix portent tout le reste

| | Choix | Pourquoi |
| :---: | --- | --- |
| 🧱 | **Le fond reste une image CSS répétée** | Une petite tuile SVG, dessinée une fois, que le navigateur recopie sur toute la page. Aucun motif n'est un élément de la page, aucun n'est animé individuellement : **mille points à l'écran coûtent autant qu'un seul** |
| 💡 | **Les lumières sont la même tuile, en couleur** | Le halo du curseur est un carré qui porte la tuile *allumée*, percé d'un masque rond et posé sur le fond. Les deux tuiles sortent de la même fonction : elles se superposent **au pixel près** — y compris pendant le défilement |
| 🎲 | **Le hasard est déterministe** | Dispersion, profondeur et seconde couleur tirent leurs écarts d'un générateur semé par la position du motif : serveur et navigateur produisent **le même fond**. `Math.random()` provoquerait un écart d'hydratation |

### Les 33 réglages

Tous décrits dans `VISUAL_FIELDS` : **c'est ce tableau qui fournit à la fois la valeur par défaut,
les bornes de la validation et le libellé affiché dans la régie.**

| Famille | Réglages |
| --- | --- |
| ⚙️ **Général** | Lumières du site (interrupteur) |
| 🔷 **Motif** | Forme (14 au choix), taille (1 à 14 px), espacement (16 à 96 px), rotation, présence, disposition (grille ou quinconce), dispersion, profondeur, encre du motif éteint |
| 💡 **Lumières** | Couleur en thème clair, couleur en thème sombre, seconde couleur et sa part, éclat, halo autour de chaque motif |
| 🖱️ **Curseur** | Halo du curseur (oui / non), rayon (80 à 420 px), force, inertie, traîne, atténuation (diffuse, régulière, nette) |
| 🌙 **Ambiance** | Mode (éteinte, fixe, respiration, scintillement), niveau, durée d'un cycle |
| 🔘 **Boutons** | Éclairage (oui / non), effet (halo, bordure, reflet, suivi du curseur), force, portée, durée de l'allumage, allumer aussi les motifs autour |
| 🤲 **Confort** | Lumière au toucher sur écran tactile, ambiance animée sur téléphone |

**Les 14 motifs** — carré · point · anneau · croix droite · croix oblique · losange · triangle ·
hexagone · étoile · étincelle · tiret · chevron · perforation · tampon.

**Les 6 préréglages** — *Origine* (le site tel qu'il était) · *Discret* · *Élégant* · *Luxe* ·
*Interactif* · *Nuit*. Chacun charge une configuration complète dans le brouillon, à retoucher
avant de publier.

### Ce que le visiteur voit

- 🖱️ **Le halo du curseur** — les motifs proches de la souris s'allument, avec une inertie et une
  traîne réglables. Sur écran tactile il n'y a pas de curseur, donc pas de halo ; l'option
  « lumière au toucher » allume un instant les motifs sous le doigt.
- 🌙 **L'ambiance** — tous les motifs sont éclairés faiblement, à niveau fixe, en respiration lente
  ou en scintillement. C'est une animation CSS : **aucun JavaScript**.
- 🔘 **Les boutons** — les boutons principaux et secondaires, ainsi que les boutons de contact de la
  barre de navigation, s'éclairent au survol **et au focus clavier**. Quatre effets : un halo
  diffus, un point de lumière qui fait le tour de la bordure, un reflet qui traverse le bouton, ou
  une lumière qui suit le curseur à l'intérieur. En option, les motifs du fond s'allument aussi
  autour du bouton.
- 🧾 **Les surfaces opaques recouvrent les lumières** comme elles recouvrent le motif : billets,
  panneaux et sections pleines passent devant. Les lumières ne se voient que dans les respirations
  de la page.

### La régie, pas à pas

```mermaid
flowchart LR
    A["1 · Entrer<br/><i>10 clics sur le logotype<br/>ou /regie</i>"] --> B["2 · S'identifier<br/><i>VISUAL_ADMIN_PASSWORD<br/>session de 8 h</i>"]
    B --> C["3 · Régler<br/><i>aperçu en direct<br/>sur un brouillon</i>"]
    C --> D["4 · Publier<br/><i>validé · enregistré<br/>pages périmées</i>"]
    D --> E["5 · Sortir<br/><i>Voir le site<br/>ou se déconnecter</i>"]
```

1. **Entrer** — dix clics d'affilée sur le logotype du pied de page (moins de 0,9 s entre deux clics), ou l'adresse `/regie`.
2. **S'identifier** — le mot de passe de `VISUAL_ADMIN_PASSWORD`. La session dure **8 heures**.
3. **Régler** — chaque modification s'applique aussitôt à l'**aperçu**, qui utilise le vrai moteur. Le site, lui, ne bouge pas : on travaille sur un brouillon.
4. **Publier** — le serveur valide, enregistre, et périme les pages. **La visite suivante affiche les nouveaux réglages.** « Annuler » ramène le brouillon à ce qui est publié.
5. **Sortir** — « Voir le site » recharge le site ; l'icône de sortie ferme la session.

> [!WARNING]
> **Les dix clics ne sont pas une protection.** C'est une façon de ne pas afficher de lien
> « Administration » sur un portfolio. Une adresse finit toujours par se savoir : **la protection
> réelle est le mot de passe, vérifié par le serveur.** Connaître `/regie` ne donne accès à rien.

<a id="publication-immediate"></a>

### Pourquoi une publication s'applique tout de suite

Les pages du site sont pré-rendues : la configuration est figée dans leur HTML. Pour qu'une
publication prenne effet sans redéploiement, chaque page est inscrite sous une **étiquette de
cache** (`visual-config`). Publier invalide cette étiquette ; la visite suivante régénère la page.
**Le visiteur ne paie jamais ce calcul** : il reçoit toujours une page déjà prête.

> [!NOTE]
> **Hors Vercel, un filet de sécurité.** Sur Vercel, le build lit le même stockage que le site en
> service : les pages sont justes dès le déploiement. Une image Docker, elle, est construite sans
> les variables de production ni le disque du serveur — ses pages partent avec la configuration par
> défaut. Elles reçoivent donc une durée de vie de **cinq minutes** : après un redéploiement, la
> configuration publiée réapparaît d'elle-même, sans qu'il faille republier.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<!--                             III · RÉFÉRENCE                              -->
<!-- ═══════════════════════════════════════════════════════════════════════ -->

<a id="composants"></a>

## 🧩 8 · Les composants

> **Légende** — 🖥️ composant **serveur** (zéro JavaScript envoyé) · 🌐 composant **client** (îlot interactif)

### `components/architecture/`

| Fichier | | Rôle |
| --- | :---: | --- |
| `ArchitectureDiagram.tsx` | 🖥️ | Appelle `layoutArchitecture`, produit le SVG complet, et restitue le schéma **en texte** pour les lecteurs d'écran |
| `ArchitectureFigure.tsx` | 🌐 | Ne pilote que des attributs `data-*` : apparition au défilement, pause des flux hors écran, mise en évidence au survol. Aucun rendu React |
| `architecture.css` | | Tracé, apparition, flux, survol |

### `components/project/`

| Fichier | Rôle |
| --- | --- |
| `ProjectTicket.tsx` | Le billet d'un projet (variantes `summary` / `full`), suivi de son schéma |
| `ProjectCard.tsx` | La carte de la page Projets et sa **désintégration** : 24 fragments portant la capture, en CSS pur, pilotés par `data-phase` |
| `ProjectDetail.tsx` | Le dossier complet : identité, galerie, réalisations, technologies, schéma |
| `ProjectScene.tsx` | Le premier écran de la modale : deux pluies et le carrousel |
| `RainColumn.tsx` | La mécanique des pluies : deux moitiés identiques translatées de 50 %, raccord invisible par construction |
| `ProjectCarousel.tsx` | Carrousel natif (`scroll-snap`), vignettes, clavier, agrandissement |
| `TicketGallery.tsx` | Couverture + rail de vignettes, ouvre la visionneuse |
| `LightboxLayer.tsx` · `ImageLightbox.tsx` | Visionneuse plein écran — **seul endroit où framer-motion est chargé** |
| `showcase.css` · `scene.css` · `project.css` | Styles correspondants |

### `components/layout/`

| Fichier | Rôle |
| --- | --- |
| `Navbar.tsx` | Barre fixe, menu mobile en lignes de reçu |
| `Footer.tsx` | Pied de page — **reste serveur**, avec un seul îlot de quelques lignes : `SecretTrigger`, autour du logotype |
| `Logotype.tsx` | Monogramme TK de la charte, bord perforé d'un ticket et nom en en-tête de journal |
| `ThemeToggle.tsx` · `ThemeInitializer.tsx` | Préférence de thème |
| `StructuredData.tsx` | Données structurées JSON-LD |
| `pageErreur.tsx` | Le billet refusé des écrans 404 et d'erreur |

### `components/ui/`

| Fichier | Rôle |
| --- | --- |
| `PageHeader.tsx` · `SectionHead.tsx` | En-têtes de page et de section |
| `Arrow.tsx` · `LocalTime.tsx` | Flèche · heure de Lomé |
| `TechIcon.tsx` · `TechIconSprite.tsx` | Logos des technologies (symboles SVG réutilisés) |
| `ContactIcon.tsx` | Pictogrammes des coordonnées |
| `Picto.tsx` | Les 16 pictogrammes de la charte, appelés depuis le sprite `public/brand/pictogrammes.svg` |
| `styles.ts` | Recettes de classes partagées : `BUTTON_PRIMARY`, `CONTAINER`, `FOCUS_RING`… |
| `receipt.css` | La ligne de reçu, primitive partagée par quatre pages |

> [!TIP]
> `BUTTON_PRIMARY` et `BUTTON_SECONDARY` portent la classe `vx-glow` : c'est elle qui désigne un
> bouton au moteur visuel. Elle ne fait rien tant que l'éclairage des boutons est éteint.

### `components/visual/`

La partie du moteur visuel qui vit dans la page. **Tout le calcul est dans `lib/visual/`.**

| Fichier | | Rôle |
| --- | :---: | --- |
| `VisualStyle.tsx` | 🖥️ | Injecte dans le `<head>` la feuille des variables CSS de la configuration publiée (tuiles du fond, couleur des lumières). Ne rend rien avec les réglages par défaut |
| `LightField.tsx` | 🌐 | Le halo qui suit le curseur, sa traîne, et la lueur des motifs autour d'un bouton survolé. Aucun état React : trois éléments déplacés par `transform`, dans une boucle qui **ne tourne que pendant le mouvement** |
| `SecretTrigger.tsx` | 🌐 | Enveloppe invisible autour du logotype : dix clics à moins de 0,9 s d'écart ouvrent `/regie`. Ni rôle, ni arrêt de tabulation, ni curseur particulier |
| `visual.css` | | Calque des lumières, ambiances (fixe, respiration, scintillement), quatre effets de bouton, et les blocs mouvement réduit, contrastes forcés et impression |

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="modules"></a>

## 📦 9 · Les modules

### Identité, SEO et données

| Module | Exports principaux | Rôle |
| --- | --- | --- |
| `lib/site.ts` | `SITE_URL`, `SITE_NAME`, `SITE_LOCALES`, `SITE_ROUTES`, `CONTACT`, `CV_PATH`, `SOCIAL_LINKS`, `CONTENT_LAST_MODIFIED` | **Source unique** de l'identité du site. L'URL était autrefois redéclarée dans trois fichiers, avec trois replis différents |
| `lib/seo.ts` | `pageMetadata`, `SHARE_IMAGE`, `TITLE_TEMPLATE`, `OPEN_GRAPH_LOCALES` | Métadonnées complètes d'une page : canonique, `hreflang`, OpenGraph, carte X |
| `lib/data/projects.ts` | `PROJECTS`, `FEATURED_PROJECTS`, `PROJECT_CATEGORIES`, `TECH_USAGE`, `projectAnchor`, `repositoryUrl` | Les huit projets. `repositoryUrl` n'affiche un lien « Code source » que s'il désigne un vrai dépôt |
| `lib/data/architectures.ts` | `ARCHITECTURES` | Un schéma par projet : composants, liaisons, zones |
| `lib/data/skills.ts` | `SKILLS` | 23 technologies en 5 groupes d'usage |
| `lib/architecture/layout.ts` | `layoutArchitecture`, `VIEW_WIDTH` | Géométrie pure : place les boîtes, trace les liaisons orthogonales, calcule les zones |

### Rendez-vous, contact et e-mail

| Module | Exports principaux | Rôle |
| --- | --- | --- |
| `lib/booking/availability.ts` | `BOOKING_RULES`, `freeSlots`, `isSlotBookable`, `bookingWindow`, `slotInstant`… | **Les règles de disponibilité, en un seul endroit** |
| `lib/booking/google-calendar.ts` | `isCalendarConfigured`, `fetchBusy`, `createEvent` | Google Agenda **sans dépendance** : JWT signé en RS256, deux appels REST |
| `lib/booking/ics.ts` | `buildInvite` | Fichier `.ics` conforme (CRLF, repli à 75 octets, échappements) |
| `lib/booking/contract.ts` | `BOOKING_LIMITS`, `MEETING_CHANNELS`, `BookingRequest` | Contrat partagé formulaire ↔ API |
| `lib/contact.ts` | `CONTACT_LIMITS`, `EMAIL_PATTERN`, `HONEYPOT_FIELD`, `CONTACT_MAX_BODY_BYTES` | Contrat partagé du message |
| `lib/mailer.ts` | `sendMail`, `mailTransport`, `MailerNotConfiguredError` | **Envoi des e-mails**, indépendant du transport : API HTTP (Brevo) ou SMTP (Gmail) |
| `lib/rate-limit.ts` | `createRateLimiter`, `clientIdentifier` | Quota par adresse IP, une seule implémentation pour les quatre API |

### Moteur visuel

| Module | Exports principaux | Rôle |
| --- | --- | --- |
| `lib/visual/config.ts` | `VisualConfig`, `VISUAL_FIELDS`, `DEFAULT_VISUAL_CONFIG`, `sanitizeVisualConfig`, `readField`, `writeField`, `sameVisualConfig`, `unwrapVisualConfig`… | **Source unique des réglages** : forme, valeurs par défaut, bornes, libellés. Sans dépendance : importé à l'identique par le serveur et par le navigateur |
| `lib/visual/motifs.ts` | `MOTIFS`, `MOTIF_IDS`, `motifShape` | Les 14 formes du fond, chacune décrite par un tracé SVG à la taille demandée |
| `lib/visual/tile.ts` | `buildTile`, `buildTwinkleMask`, `tileSize`, `twinkleSize` | Fabrique la tuile SVG du fond — éteinte, allumée, masque de scintillement — toutes de mêmes dimensions |
| `lib/visual/css.ts` | `resolveVisual`, `visualStyleSheet`, `visualInlineStyle`, `visualAttributes`, `lightFieldSettings` | Traduit une configuration en variables CSS et attributs `data-vx-*`. **Unique passerelle** entre les réglages et l'affichage |
| `lib/visual/presets.ts` | `VISUAL_PRESETS` | Les six préréglages : chacun ne décrit que ce qui le distingue des valeurs par défaut |
| `lib/visual/session.ts` 🔒 | `verifyPassword`, `createSessionToken`, `isValidSessionToken`, `sessionCookieOptions`, `isSameOrigin`, `readBoundedBody`… | **Serveur uniquement.** Comparaison du mot de passe à temps constant, jeton de session signé, garde-fous des requêtes |
| `lib/visual/store.ts` 🔒 | `readPublishedVisualConfig`, `writePublishedVisualConfig`, `visualStorageKind`, `VISUAL_CONFIG_TAG` | **Serveur uniquement.** Enregistrement de la configuration publiée (Upstash ou fichier) et son étiquette de cache |

### Thème, polices, utilitaires

| Module | Exports principaux | Rôle |
| --- | --- | --- |
| `lib/useTheme.ts` | `useThemeStore`, `useTheme`, `useThemeInit`, `useLanguage` | Préférence clair / sombre / système |
| `lib/fonts.ts` | `poppins`, `poppinsItalic`, `bodoniModa`, `fontVariables` | **Poppins** partout, **Bodoni Moda** en accent (citations), auto-hébergées |
| `lib/format.ts` · `lib/html-escape.ts` · `lib/theme-preference.ts` | `padNumber`, `escapeHtml`, `readPrefersDarkTheme` | Utilitaires |
| `hooks/useClientSnapshot.ts` | `useClientSnapshot`, `useIsClient` | Lire une valeur du navigateur **sans écart d'hydratation ni rendu supplémentaire** |
| `i18n/` | `routing`, `navigation`, `request`, `resolveLocale` | Configuration next-intl |

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="api"></a>

## 🔌 10 · Les API

> [!NOTE]
> Les quatre routes tournent sur le **runtime Node** (`export const runtime = 'nodejs'`) :
> nodemailer ouvre des connexions réseau, et `node:crypto` — qui signe les jetons de Google Agenda
> comme les sessions de la régie — n'existe pas sur le runtime Edge.

| Méthode | Route | Rôle | Quota |
| :---: | --- | --- | --- |
| ![POST](https://img.shields.io/badge/POST-49cc90?style=flat-square) | `/api/sendEmail` | Message de contact | 5 / h / IP |
| ![GET](https://img.shields.io/badge/GET-61affe?style=flat-square) | `/api/rendezvous` | Créneaux libres | — |
| ![POST](https://img.shields.io/badge/POST-49cc90?style=flat-square) | `/api/rendezvous` | Réservation | 3 / h / IP |
| ![POST](https://img.shields.io/badge/POST-49cc90?style=flat-square) | `/api/regie/session` | Ouvrir une session | 8 / 15 min / IP |
| ![DELETE](https://img.shields.io/badge/DELETE-f93e3e?style=flat-square) | `/api/regie/session` | Fermer la session | — |
| ![GET](https://img.shields.io/badge/GET-61affe?style=flat-square) | `/api/regie/config` | Lire la configuration publiée | session |
| ![PUT](https://img.shields.io/badge/PUT-fca130?style=flat-square) | `/api/regie/config` | Publier une configuration | 30 / min |

### `POST /api/sendEmail` — message de contact

| Étape | Comportement |
| --- | --- |
| 1 · Quota | 5 messages / heure / adresse IP → `429` avec `Retry-After` |
| 2 · Taille | Corps > 16 Kio → `413` |
| 3 · JSON | Illisible → `400` |
| 4 · Validation | Zod, mêmes limites que le formulaire → `400` |
| 5 · Pot de miel | Champ `website` rempli → `200` **sans rien envoyer** (le robot n'apprend pas qu'il a été vu) |
| 6 · Envoi | `lib/mailer.ts` (Brevo ou SMTP), `replyTo` = le visiteur, corps HTML en tableaux (pour Outlook) |
| ✖ Panne | Transport non configuré → `503` ; autre → `500` |

### `GET /api/rendezvous` — créneaux libres

Renvoie `{ timeZone, slotMinutes, noticeHours, synced, days }`, où `days` associe à chaque journée
ouverte la liste de ses heures libres. `synced` vaut `false` quand l'agenda n'est pas joignable :
les créneaux sont alors ceux des règles seules. Les plages occupées sont mises en cache
**60 secondes** pour absorber les rafales de visites.

### `POST /api/rendezvous` — réservation

```mermaid
sequenceDiagram
    autonumber
    participant V as 🧑 Visiteur
    participant A as 🔌 /api/rendezvous
    participant G as 📅 Google Agenda
    participant M as ✉️ Mailer
    V->>A: Créneau choisi + coordonnées
    A->>A: Quota · taille · JSON · Zod · pot de miel
    A->>G: Le créneau est-il toujours libre ? (sans cache)
    alt Créneau déjà pris
        G-->>A: Occupé
        A-->>V: 409 Conflict
    else Créneau libre
        A->>G: Création de l'événement
        A->>M: E-mail + invitation .ics
        A-->>V: 200 + fichier .ics
    end
```

1. Quota (3 / heure / adresse), taille, JSON, Zod, pot de miel — mêmes garanties que ci-dessus.
2. **Le créneau est revérifié contre l'agenda, sans cache** : une page laissée ouverte une heure propose des créneaux qui ne sont peut-être plus libres. Créneau pris → `409`.
3. L'événement est créé dans l'agenda — c'est lui qui rend le créneau occupé pour le visiteur suivant, **sans base de données**.
4. L'e-mail part avec le fichier `.ics` en pièce jointe ; le même `.ics` est renvoyé au visiteur.

> [!NOTE]
> **Limite connue de Google.** Un compte de service ne peut pas inviter de participants sans
> délégation à l'échelle du domaine (réservée à Workspace). Le demandeur n'est donc pas « invité »
> dans l'événement : ses coordonnées figurent dans la description, et il reçoit le `.ics`.

### `POST /api/regie/session` — ouvrir une session

| Étape | Comportement |
| --- | --- |
| 1 · Origine | En-tête `Origin` d'un autre site → `403` |
| 2 · Configuration | `VISUAL_ADMIN_PASSWORD` absente → `503` : la régie est fermée |
| 3 · Quota | 8 tentatives / quart d'heure / adresse IP → `429` avec `Retry-After` |
| 4 · Taille | Corps > 2 Kio → `413` ; JSON illisible → `400` |
| 5 · Vérification | Comparaison **à temps constant** des empreintes SHA-256. Mot de passe faux **ou champ absent** → `401`, avec le même message : rien ne distingue les deux cas |
| ✔ Succès | `200` et cookie `regie_session` : `HttpOnly`, `SameSite=Strict`, `Secure` en production, valable **8 heures** |

`DELETE /api/regie/session` efface le cookie : c'est la déconnexion.

### `GET /api/regie/config` — lire la configuration publiée

Exige une session valide (`401` sinon). Renvoie `{ config, storage }` : la configuration en
vigueur, relue sans cache, et le stockage en service (`upstash`, `file` ou `none`).

### `PUT /api/regie/config` — publier une configuration

1. **Contrôles**, dans cet ordre : origine, session, quota (30 / minute), taille (8 Kio), JSON.
2. **La configuration reçue n'est jamais enregistrée telle quelle.** Elle passe par
   `sanitizeVisualConfig` : chaque nombre est ramené dans ses bornes, chaque couleur vérifiée
   (`#rrggbb`), chaque choix pris dans sa liste, tout champ inconnu écarté. Ce qui est écrit —
   puis injecté dans une feuille de style — est une configuration **reconstruite par le serveur**.
3. **Écriture** dans le stockage. Aucun stockage disponible → `503`, avec la marche à suivre.
4. **Péremption** : `revalidateTag('visual-config')` et `revalidatePath('/', 'layout')`.
   La visite suivante régénère la page avec les nouveaux réglages — **sans redéploiement**.
5. **Réponse** : la configuration réellement enregistrée, que la régie affiche à la place du brouillon.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="design-system"></a>

## 🎨 11 · Identité visuelle et système de design

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="charte_graphique/Logos/svg/kalvin_horizontal_negatif.svg" />
  <img src="charte_graphique/Logos/svg/kalvin_horizontal_encre.svg" alt="Logo de Kalvin Takoudjou : monogramme TK, filet et logotype" width="420" />
</picture>

</div>

### La charte graphique

Le monogramme **TK** lie les deux initiales : le bras du K naît du fût du T — une seule main, du
besoin métier au logiciel en production. Autour de lui, le vocabulaire du **reçu** que produisent
les logiciels de Kalvin : perforation, tampon, dents de scie, conduite de points, grain.

Tout vit dans [`charte_graphique/`](./charte_graphique) : le livret de **13 planches A4**
([PDF](./charte_graphique/Charte%20graphique%20Kalvin%20Takoudjou.pdf) ·
[HTML](./charte_graphique/Charte%20graphique%20Kalvin%20Takoudjou.html)), les logos en SVG et PNG,
les favicons, les motifs, les 16 pictogrammes, les polices et les jetons CSS. Son
[README](./charte_graphique/README.md) dit quel fichier employer pour quel usage.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/palette-dark.svg" />
  <img src=".github/readme/palette-light.svg" alt="Palette : Encre #11161D, Papier #FBFBF8, Toile #EEF0EF, Bleu tampon #1F3BCC, Souche #F0D861, Ardoise #3A424D, Graphite #5A636E, Filet #C9CED4" width="100%" />
</picture>

<table>
<tr>
<td width="50%" valign="top">

**Typographie**

| Police | Usage |
| --- | --- |
| **Poppins** 300 → 800 | Titres, textes, chiffres, interfaces |
| *Bodoni Moda* | Accroches et citations, **24 px au moins**, jamais en texte courant |

</td>
<td width="50%" valign="top">

**Règles de couleur**

| Proportion | Contraste |
| --- | --- |
| Papier et toile 65 % · encre 25 % | Encre sur papier **17,5:1** |
| Neutres 6 % · bleu 3 % · souche 1 % | Blanc sur bleu **8,2:1** · bleu sur encre **interdit** (2,2:1) |

</td>
</tr>
</table>

#### Ce que la charte apporte au site

| Élément | Où | Comment |
| --- | --- | --- |
| **Monogramme TK** | Logotype de la barre et du pied de page | `.lg-mono` : monogramme, perforation et nom, comme le logo horizontal officiel |
| **Monogramme monumental** | Derrière le reçu de l'accueil et l'en-tête des pages intérieures | `.kt-watermark`, 3,5 à 4,5 % d'opacité, coupé par le bord |
| **Carré bleu des titres** | Devant chaque surtitre | `kt-mark`, inclus dans la recette `OVERLINE` |
| **Sceau** | Pied de page | `.kt-seal`, qui pivote d'un cran au survol |
| **Pictogrammes** | Familles de compétences, principes de méthode | `<Picto name="…" />` |
| **Bodoni Moda** | Citations des recommandations | `font-accent` |
| **Icônes** | Onglet, écran d'accueil, application installée | `favicon.ico`, `icon.svg`, `icons/`, `apple-icon.png` |

> [!IMPORTANT]
> **Les dessins sont des fichiers de `public/brand/`, appliqués en masques CSS** (`app/brand.css`).
> Leur couleur vient d'un rôle du système de design : le monogramme suit le thème sans exister en
> deux versions, et ses 30 Ko de tracé sont téléchargés une fois, puis gardés en cache — au lieu
> d'être recopiés dans le HTML de chaque page.

### Le système de design

`app/design-system.css` déclare deux choses, **dans cet ordre** :

| Couche | Exemples | Qui l'utilise |
| --- | --- | --- |
| **1 · Les valeurs** (clair puis sombre) | `--ds-canvas`, `--ds-surface`, `--ds-ink`, `--ds-line`, `--ds-brand`, `--ds-paper`, `--ds-stamp`, `--ds-focus`, `--ds-grain`… | Les rôles, uniquement |
| **2 · Les rôles** (`@theme`) | `bg-canvas`, `text-ink-soft`, `border-line`, `shadow-e2`, `rounded-card`, `text-heading`, `py-section`, `ease-emphasized`… | Les composants |

> [!IMPORTANT]
> **Aucune couleur n'est jamais écrite en dur dans un composant.** Changer une valeur ici la
> change partout, dans les deux thèmes.

Autres jetons : `--radius-control|card|panel` · `--shadow-e1|e2|e3` · `--motion-fast|base|slow` · `--ease-emphasized`.

**Le fond porte un grain** (`--ds-grain`) : un carré de 2 px tous les 40 px, à 10,5 % d'encre en
clair et 7 % en sombre. Il défile avec la page, et les surfaces opaques le recouvrent. C'est le
fond **d'origine** : la régie peut le remplacer par un autre motif, sans toucher à ce fichier
(voir [Le moteur visuel](#moteur-visuel)).

### Conventions CSS

- Les feuilles de composant (`showcase.css`, `about.css`, `booking.css`, `scene.css`, `visual.css`…)
  sont **hors couche Tailwind** : importées par leur composant, elles l'emportent sur les
  utilitaires **sans aucun `!important`**.
- Chaque feuille se termine par un bloc `@media (prefers-reduced-motion: reduce)` qui neutralise
  ses animations.
- Les noms de classe sont **préfixés par famille** :

| Préfixe | Famille | Préfixe | Famille |
| :---: | --- | :---: | --- |
| `pj-` | projets | `rc-` | ligne de reçu |
| `ab-` | à propos | `lg-` | logotype |
| `bk-` | rendez-vous | `ft-` | pied de page |
| `idc-` | fiche d'identité | `err-` | écrans d'erreur |
| `tk-` | billet | `vx-` | moteur visuel |
| `kt-` | charte graphique | `rg-` | régie |

### Adaptation aux écrans

Le site est vérifié **de 320 à 1280 px** de large : **aucune page ne déborde horizontalement**.
Les seuils sont ceux de Tailwind (`sm` 640 px, `lg` 1024 px), complétés par des requêtes de
conteneur là où c'est la place disponible, et non l'écran, qui compte.

<details>
<summary><b>▶ Le comportement de chaque élément, petit écran ↔ grand écran</b></summary>

<br />

| Élément | 📱 Petit écran | 🖥️ À partir du seuil |
| --- | --- | --- |
| **Pied de page** | Une seule colonne, **entièrement centrée sur l'axe de l'écran** : logotype, texte, intitulés, liens, coordonnées, mentions | `sm` : deux colonnes puis quatre (`lg`), alignées à gauche — des colonnes côte à côte se lisent par leur bord commun |
| **Reçu du profil** (accueil) | Libellé et valeur passent à la ligne au lieu de se chevaucher (`rc-lines--wrap`) | Sur une ligne, reliés par leur conduite de points |
| **Modale d'un projet** | Identité empilée sous 480 px ; pastille d'accès au dossier centrée sous 1024 px | Identité sur une ligne ; pastille dans sa colonne |
| **Carrousel d'un projet** | Téléphone en paysage : la hauteur du cadre suit celle de l'écran (`100svh`), les vignettes restent visibles | Cadre au format des captures |
| **Portrait** (À propos, plein écran) | Largeur de l'écran, hauteur déduite du format 2 : 3 — l'image n'est plus étirée | Hauteur plafonnée à 88 % de l'écran |
| **Bande de faits** (À propos) | Chaque séparateur appartient à son élément : aucun trait orphelin en fin de ligne | Une ligne, éléments séparés par un trait |
| **Créneaux de rendez-vous** | Deux colonnes sans défilement interne sous 544 px de calendrier | Grille défilante |
| **Écrans d'erreur** | Le code et le tampon passent sur deux lignes quand la largeur manque (320 px) | Côte à côte |
| **Régie** | L'aperçu d'abord, puis les sections en pastilles qui défilent, puis les réglages | 768 px : deux colonnes ; 1152 px : trois colonnes, l'aperçu restant à l'écran pendant le défilement |

</details>

**Deux règles tenues partout :**

- **le centrage du pied de page tient en peu de lignes**, parce que `text-align` s'hérite : posé une
  fois sur la grille, il centre tout ce qui est du texte. Seuls les blocs en grille ou en `flex`
  demandent une règle de plus (`justify-*`), commentée sur place ;
- **le logotype ne se recentre jamais** : `.lg` fixe `text-align: start`, pour que le nom reste
  calé sur son bord perforé quel que soit l'alignement du conteneur.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="donnees"></a>

## 🗃️ 12 · Les données

| Fichier | Contenu | Ce qu'une modification change |
| --- | --- | --- |
| `lib/data/projects.ts` | 8 projets : slug, clé de traduction, catégorie, captures, stack, liens, année | L'accueil, la page Projets, le reçu du profil, le compteur d'usage des technologies |
| `lib/data/architectures.ts` | 8 schémas | Le schéma sous chaque projet |
| `lib/data/skills.ts` | 23 technologies, 5 groupes | Le relevé de compétences |
| `components/ui/tech-icons.ts` | 31 tracés d'icônes (**fichier généré**) | Les logos, partout |
| `components/ui/contact-icons.ts` | 8 tracés : e-mail, téléphone, WhatsApp, LinkedIn, GitHub, épingle, horloge, disponibilité | Les pictogrammes du pied de page, de la fiche de contact, du menu mobile et de la bande de faits |
| `messages/fr.json` · `en.json` | ≈ 420 textes × 2 langues, 17 espaces de noms | Tous les textes |
| `lib/visual/config.ts` | 33 réglages : valeur par défaut, bornes, libellé | La validation, la régie et le rendu en découlent ensemble |
| `lib/visual/motifs.ts` | 14 formes du fond | Le sélecteur de motif de la régie, et le fond du site |
| `lib/visual/presets.ts` | 6 préréglages | La section « Préréglages » de la régie |
| **Configuration publiée** — Upstash ou `.data/visual-config.json` | Les réglages en vigueur, avec la version du schéma et la date d'enregistrement | **La seule donnée hors du code.** Se modifie depuis la régie, jamais à la main en production |

> [!NOTE]
> Les textes des projets (`projects_data.<clé>.short`, `.full`, `.domain`, `.points`) vivent dans
> les **catalogues de traductions**, pas dans `projects.ts` : un projet a une description par langue.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<!--                              IV · MAINTENIR                              -->
<!-- ═══════════════════════════════════════════════════════════════════════ -->

<a id="recettes"></a>

## 🛠️ 13 · Recettes de maintenance

Chaque recette est autonome : ouvrez celle dont vous avez besoin.

| Je veux… | Recette |
| --- | --- |
| Ajouter du contenu | [un projet](#r-projet) · [une technologie](#r-techno) · [une page](#r-page) · [une langue](#r-langue) |
| Changer une information | [une coordonnée ou un réseau](#r-coordonnee) · [les disponibilités](#r-dispo) · [le domaine](#r-domaine) · [une image en ligne](#r-image) |
| Piloter le moteur visuel | [changer le fond](#r-fond) · [le mot de passe](#r-mdp) · [le stockage Vercel](#r-stockage) · [un réglage](#r-reglage) · [un motif](#r-motif) · [un préréglage](#r-preset) · [un bouton](#r-bouton) |

<a id="r-projet"></a>

### ➕ Ajouter un projet

1. Ajouter ses textes dans `messages/fr.json` **et** `messages/en.json`, sous `projects_data.<clé>` (`short`, `full`, et si besoin `domain`, `points`).
2. Ajouter l'entrée dans `PROJECTS` (`lib/data/projects.ts`) avec `i18nKey: '<clé>'`. Le type l'exige : une clé inconnue ne compile pas.
3. Déposer les captures dans `public/images_projets/` (format **WebP**, ≤ 1600 px de large).
4. Ajouter son schéma dans `ARCHITECTURES` (`lib/data/architectures.ts`), sous la même clé.
5. Vérifier : `npm run typecheck && npm run build`.

> [!TIP]
> Le projet apparaît alors sur l'accueil, dans la grille, le sommaire, le filtre, le sitemap et
> le compteur de technologies — **rien d'autre à toucher**.

<a id="r-techno"></a>

### ➕ Ajouter une technologie et son logo

1. Ajouter son nom exact dans `lib/data/skills.ts` et/ou dans le `techStack` d'un projet.
2. Ajouter son tracé dans `components/ui/tech-icons.ts` (fichier généré : voir son en-tête pour la provenance de chaque icône et les règles de mise à l'échelle).
3. Sans tracé, les composants affichent une pastille portant l'initiale — **aucune marque n'est jamais inventée**.

<a id="r-coordonnee"></a>

### ✏️ Changer une coordonnée, ajouter un réseau

Tout est dans `lib/site.ts` — **et nulle part ailleurs**. Le pied de page, la fiche de la page
Contact, le menu mobile et la bande de faits de la page À propos s'y alimentent.

| Pour changer… | Où | À savoir |
| --- | --- | --- |
| **Un numéro** | `CONTACT.phones` (ordre d'affichage) | `display` porte les espaces lisibles, `href` la forme composée (`tel:` n'accepte pas d'espace). Les deux numéros s'affichent partout, le premier en tête |
| **WhatsApp** | `CONTACT.whatsappHref` | C'est lui qui décide à quelle ligne arrivent les messages, indépendamment de l'ordre de `phones` |
| **Un réseau** | une entrée dans `PROFILES` | `label` (nom de la marque, jamais traduit), `href`, `icon` (un nom de `contact-icons.ts` — le type refuse une faute de frappe) et `handle`. **Une entrée dont `href` est vide est écartée** |

> [!WARNING]
> **Instagram n'est pas publié** tant que son adresse n'est pas renseignée. Coller l'adresse exacte
> du profil dans l'entrée prévue suffit : pictogramme, pied de page et fiche de contact suivent.

<a id="r-dispo"></a>

### 📅 Changer les disponibilités de rendez-vous

Tout est dans `BOOKING_RULES` (`lib/booking/availability.ts`) : jours ouverts, heures, durée d'un
créneau, préavis, horizon. Rien d'autre à modifier — **le navigateur ne connaît pas ces règles**.

<a id="r-page"></a>

### ➕ Ajouter une page

1. Créer `app/[locale]/<segment>/page.tsx` (composant serveur) avec son `generateMetadata` appuyé sur `pageMetadata`.
2. Ajouter le chemin dans `SITE_ROUTES` (`lib/site.ts`) : le sitemap et les `hreflang` suivent.
3. Ajouter le lien dans `components/layout/Navbar.tsx` et les textes dans les deux catalogues.

<a id="r-langue"></a>

### 🌍 Ajouter une langue

1. Copier `messages/fr.json` vers `messages/<code>.json` et traduire.
2. Ajouter le code dans `i18n/routing.ts` et dans `SITE_LOCALES` (`lib/site.ts`).
3. Ajouter sa correspondance OpenGraph dans `OPEN_GRAPH_LOCALES` (`lib/seo.ts`).
4. La garde de parité (`types/i18n.types.ts`) ne vérifie aujourd'hui que fr ↔ en : l'étendre si besoin.

<a id="r-domaine"></a>

### 🌐 Changer le domaine

Définir `NEXT_PUBLIC_SITE_URL` sur la plateforme, puis redéployer. Le repli en dur est dans `lib/site.ts`.

<a id="r-image"></a>

### 🖼️ Remplacer une image déjà en ligne

Changer son **nom de fichier**. Les images optimisées sont gardées 30 jours (`minimumCacheTTL`) :
sous le même nom, l'ancienne version peut rester affichée jusqu'à un mois chez un visiteur déjà venu.

<a id="r-fond"></a>

### 🎛️ Changer le fond, les lumières ou l'éclairage des boutons

**Rien à modifier dans le code.** Ouvrir la régie (dix clics sur le logotype du pied de page, ou
`/regie`), régler en regardant l'aperçu, puis **Publier**. Pour revenir au site d'origine :
préréglage « Origine », puis Publier.

<a id="r-mdp"></a>

### 🔑 Changer le mot de passe de la régie

Modifier `VISUAL_ADMIN_PASSWORD` — dans `.env` en local, dans les réglages de l'hébergeur en
production — puis relancer le serveur ou redéployer. **Les sessions ouvertes sont fermées d'office.**

<a id="r-stockage"></a>

### 💾 Brancher le stockage de la régie sur Vercel

Créer une base Redis gratuite sur upstash.com, copier l'URL et le jeton de sa section *REST API*
dans `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN`, redéployer. La section
« Vue générale » de la régie indique le stockage en service.

<a id="r-reglage"></a>

### ➕ Ajouter un réglage au moteur visuel

1. Déclarer le champ dans l'interface `VisualConfig` (`lib/visual/config.ts`).
2. Lui donner un descripteur dans `VISUAL_FIELDS` : nature, valeur par défaut, bornes, libellé. **TypeScript refuse de compiler tant qu'il manque.**
3. Le lire là où il agit : `tile.ts` (dessin du motif), `css.ts` (variables) ou `LightField.tsx`.

La validation, la valeur par défaut, l'import, l'export et le contrôle de la régie en découlent
**sans une ligne de plus**.

<a id="r-motif"></a>

### ➕ Ajouter un motif

Une entrée dans `MOTIFS` (`lib/visual/motifs.ts`) : un libellé, et une fonction qui rend le tracé
SVG du motif centré sur l'origine, à la taille demandée. Il apparaît aussitôt dans le sélecteur de
la régie, avec sa vignette.

<a id="r-preset"></a>

### ➕ Ajouter un préréglage

Une entrée dans `PRESET_SOURCES` (`lib/visual/presets.ts`), qui ne décrit que **ce qui le
distingue** des valeurs par défaut. Un réglage ajouté plus tard au schéma y prendra donc sa valeur
par défaut tout seul.

<a id="r-bouton"></a>

### 🔘 Faire éclairer un nouveau bouton

Lui donner la recette `BUTTON_PRIMARY` ou `BUTTON_SECONDARY` (`components/ui/styles.ts`), ou
ajouter la classe `vx-glow` à un bouton écrit à la main. Rien d'autre : la classe ne fait rien
tant que l'éclairage des boutons est éteint.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="conventions"></a>

## 📐 14 · Conventions de code

| | Règle |
| :---: | --- |
| 💬 | **Tout est commenté en français**, avec un en-tête `@file` / `@description` / `@architecture` par fichier, et des `@remarks` pour les décisions non évidentes — en expliquant **pourquoi**, pas ce que le code fait déjà lire |
| 🖥️ | Les composants sont **serveur par défaut** ; `'use client'` est une exception qui se justifie en commentaire |
| 🧷 | Les constantes partagées (limites, contrats, règles) vivent dans `lib/`, **jamais en double** |
| 🌍 | Les textes affichés passent toujours par les catalogues de traductions. **Seule exception : la régie**, outil interne en français, hors du routage par langue |
| 🎯 | **Aucune donnée inventée** : un chiffre affiché est un chiffre compté, un lien affiché est un lien qui existe |
| 🔒 | Un module qui lit un secret (`lib/visual/session.ts`, `lib/visual/store.ts`) est marqué **serveur** dans son en-tête et n'est jamais importé par un composant client |
| 🚦 | Une règle ESLint n'est levée que **pour une ligne**, avec la raison écrite juste au-dessus |

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="pieges"></a>

## 🪤 15 · Pièges connus

Chacun a coûté du temps ; **ils sont tous documentés à l'endroit du code concerné.**

<details open>
<summary><b>🎨 CSS et rendu</b></summary>

<br />

| Piège | Ce qu'il faut savoir |
| --- | --- |
| **L'attribut `hidden` est intouchable** | Chrome l'applique avec une priorité qu'aucune règle d'auteur ne peut lever, pas même en `!important`. Les dossiers de projet sont donc masqués par une **classe** : sinon le repli `:target` (sans JavaScript) ne pouvait jamais s'appliquer |
| **Un ancêtre transformé casse `position: fixed`** | La fiche d'identité est inclinée : la vue plein écran du portrait est rendue dans un **portail** sur le corps de page. Même raison pour la visionneuse d'images |
| **`text-transform: capitalize` en français** | Il met une majuscule à chaque mot (« Lundi 28 Septembre »). Utiliser `::first-letter` |
| **Les rangées d'une grille s'étirent** | Deux éléments côte à côte ont la même hauteur ; le plus court étirait ses propres rangées et son texte décrochait du titre. `align-content: start` |
| **`html` ne doit jamais recevoir de fond** | Le calque des lumières (`.vx-field`) est en `z-index: -1` : au-dessus du fond, sous le contenu. Cela tient à ce que le fond de `body` est **reporté sur la fenêtre** — ce que le navigateur ne fait que si `html` n'a pas de fond. Donner un fond à `html` ferait peindre celui de `body` par-dessus les lumières : elles disparaîtraient |
| **Une tuile en `rem` et une tuile en pixels ne se superposent pas** | Le fond d'origine dimensionne sa tuile en `rem` (2,5 rem), les lumières en pixels. Chez un visiteur qui grossit le texte, 2,5 rem ne valent plus 40 px. Dès que les lumières sont allumées, le moteur fabrique donc **les deux** tuiles, aux mêmes dimensions |
| **`scroll-behavior: smooth` sur `html` casse le retour en haut** | À chaque changement de route, Next.js remet la page en haut par des `scrollIntoView()` qui héritent du `scroll-behavior` : en `smooth`, ils s'animent. Dès la **deuxième** visite d'une route, la dernière animation se conclut sur une position périmée — la page s'ouvrait à 800 px du haut. Le défilement doux est réservé aux ancres visées : `html:has(:target)` |

</details>

<details>
<summary><b>🖼️ Images, SVG et transitions</b></summary>

<br />

| Piège | Ce qu'il faut savoir |
| --- | --- |
| **`loading="lazy"` dans un défilement horizontal** | Chrome ne déclenche pas le chargement d'une image placée dans un conteneur à défilement horizontal, même amenée au centre. Le carrousel charge donc la capture affichée et ses deux voisines en `eager` |
| **Arrondir les coordonnées d'un tracé SVG** | En notation compacte, les indicateurs d'un arc sont collés au nombre suivant (`a.186.186 0 00.186-.185`). Un remplacement naïf en absorbe un : Docker avait disparu, PostgreSQL et Linux s'étaient tronqués |
| **Les transitions de vue photographient trop tôt** | L'image d'arrivée doit être **décodée avant** `startViewTransition`, sinon le mouvement agrandit un cadre vide |
| **Un nom de transition ne doit jamais être porté deux fois** | La vignette rend son `view-transition-name` à l'ouverture et le reprend à la fermeture |
| **`innerText` est vide dans un `<details>` fermé** | Utiliser `textContent` pour inspecter du contenu replié |

</details>

<details>
<summary><b>⚙️ Next.js, cache et build</b></summary>

<br />

| Piège | Ce qu'il faut savoir |
| --- | --- |
| **Le cache de build de Turbopack peut servir du CSS périmé** | En cas de doute : `rm -rf .next` avant `npm run build` |
| **Le site et la régie partagent l'enveloppe racine** | `app/layout.tsx` ne rend rien, et les deux produisent leur propre `<html>` dessous. `<Link>` ou `router.push` de l'un vers l'autre ferait une navigation **côté client** — sans rechargement, en gardant les feuilles de la page quittée. Les trois passages utilisent un vrai chargement de document ; la règle ESLint qui s'y oppose est levée sur place, avec la raison |
| **Un chemin de fichier calculé fait embarquer tout le projet** | `fs.readFile` avec un chemin que le build ne peut pas deviner lui fait recopier **tout le projet** dans le paquet serveur. La lecture du fichier de la régie porte la consigne `/*turbopackIgnore: true*/` |
| **Une page statique ne relit rien** | Un réglage enregistré n'apparaît pas tout seul sur une page pré-rendue. Il faut l'**invalider** : la publication périme l'étiquette `visual-config`. Hors Vercel, une durée de vie de cinq minutes fait le reste |
| **Lire un fichier n'inscrit pas la page au cache** | `fetch` donne de lui-même à la page son étiquette et sa durée de vie ; une lecture de fichier, non. Celle de la régie est donc accompagnée d'un **marqueur** (`unstable_cache`) qui porte l'étiquette et la durée de vie. Le fichier lui-même est relu à chaque génération |
| **L'heure d'un clic n'est pas celle où le code s'exécute** | Sur une page occupée, les clics attendent leur tour : mesurés à l'exécution, dix clics rapides paraissent espacés. La porte de la régie lit `event.timeStamp`, l'heure du clic lui-même |

</details>

<details>
<summary><b>🔐 Sécurité et déploiement</b></summary>

<br />

| Piège | Ce qu'il faut savoir |
| --- | --- |
| **Le paquet autonome construit en local embarque `.env`** | `next build` recopie les fichiers `.env` dans `.next/standalone/`. Sans conséquence dans l'image Docker (`.dockerignore` écarte `.env*`), mais un dossier `standalone` construit sur votre machine contient **tous vos secrets** : ne jamais le copier tel quel sur un serveur, ni le partager |
| **Un cookie `Secure` ne voyage pas en HTTP** | En production, la session de la régie n'est jamais renvoyée sur une liaison en clair : la connexion semble réussir, puis l'écran de mot de passe revient. Ce n'est pas une panne — servir le site en HTTPS |

</details>

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<!--                        V · QUALITÉ & EXPLOITATION                        -->
<!-- ═══════════════════════════════════════════════════════════════════════ -->

<a id="securite"></a>

## 🛡️ 16 · Sécurité

| Domaine | Mesures |
| --- | --- |
| **Politique de sécurité du contenu** | (`next.config.ts`) Tout limité à l'origine ; `object-src`, `frame-src`, `worker-src` et `frame-ancestors` à `'none'`. `'unsafe-inline'` reste nécessaire (données de rendu React, script anti-flash) ; le compromis est documenté dans le fichier |
| **En-têtes** | `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, HSTS deux ans. `X-Powered-By` retiré |
| **Moteur d'images bridé** | Seuls `/images_projets/**` et `/images/**` peuvent être retaillés, une seule qualité, largeurs plafonnées. Sans cela, n'importe qui pouvait faire retailler n'importe quel fichier public à volonté |
| **Formulaires** | Pot de miel, quota par IP, corps borné, validation Zod côté serveur, échappement HTML, protection contre l'injection d'en-têtes SMTP |
| **Secrets** | Jamais dans l'image Docker (`.dockerignore` exclut `.env*`), injectés à l'exécution |

### 🔒 La régie — tout se joue sur le serveur

Sa seule protection réelle est le mot de passe :

- 🔑 **Le mot de passe** vit dans `VISUAL_ADMIN_PASSWORD`, sans préfixe `NEXT_PUBLIC_` : il ne figure dans aucun fichier envoyé au navigateur. **Aucune valeur de repli** ; variable absente, la régie reste fermée.
- ⏱️ **La comparaison** se fait **à temps constant** (empreintes SHA-256 puis `timingSafeEqual`), et les essais sont plafonnés à **8 par quart d'heure** et par adresse.
- 🍪 **La session** est un **jeton signé** (HMAC-SHA256) porté par un cookie `HttpOnly`, `SameSite=Strict`, `Secure` en production, valable 8 heures. Le serveur le vérifie sans rien stocker ; changer le mot de passe invalide tous les jetons.
- 🙈 **Sans session valide, le panneau et la configuration ne sont pas envoyés** : la page ne contient que l'écran de mot de passe.
- 🧱 **Les routes d'écriture** refusent une requête d'une autre origine, bornent la taille du corps, et **reconstruisent** la configuration reçue (bornes, couleurs, listes fermées) avant de l'enregistrer — rien de ce qu'envoie le navigateur n'est injecté tel quel dans une feuille de style.
- 🕶️ **La page est `noindex`**, absente du plan du site, et volontairement **non citée dans `robots.txt`** : ce fichier est public, y écrire `/regie` reviendrait à afficher l'adresse.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="performance"></a>

## ⚡ 17 · Performance

Mesures sur le build de production, en kilo-octets **compressés** (gzip, niveau 9) : le HTML de la
page, et l'ensemble des fichiers JavaScript et CSS que ce HTML référence.

| Page | JavaScript | CSS | HTML |
| --- | ---: | ---: | ---: |
| `/fr` | 213 Ko | 18 Ko | 76 Ko |
| `/fr/projets` | 234 Ko | 21 Ko | 79 Ko |
| `/fr/propos` | 212 Ko | 17 Ko | 28 Ko |
| `/fr/contact` | 221 Ko | 16 Ko | 25 Ko |
| `/regie` (écran de mot de passe) | 191 Ko | 15 Ko | 3 Ko |

Le moteur visuel y compte pour environ **3 Ko de JavaScript et 1,3 Ko de CSS**, présents sur chaque
page même lumières éteintes. **La régie n'est téléchargée que par qui l'ouvre** : aucun de ses
fichiers n'est chargé par une page publique.

### Les décisions derrière ces chiffres

| | Décision | Effet |
| :---: | --- | --- |
| 🎞️ | **framer-motion n'est chargé que par la visionneuse plein écran**, au premier clic | Chargée sur les quatre pages, la bibliothèque pesait une grande partie de leur JavaScript (voir l'en-tête de `components/layout/Navbar.tsx`) |
| 🔣 | **Les logos sont des symboles réutilisés** (`TechIconSprite`), déclarés **au niveau de la page** | Sur la page Projets, où ils reviennent 90 fois, le HTML est passé de **93 à 68 Ko**. Sur l'accueil, billets et relevé de compétences y puisent tous les deux (Traefik, Celery, PayDunya n'apparaissent que dans les projets) |
| 🎬 | **Les animations sont en CSS** | Y compris les apparitions au défilement (`animation-timeline: view()`) et la désintégration des cartes |
| 🎠 | **Le carrousel utilise le défilement natif** (`scroll-snap`) | Aucune bibliothèque |
| 🖼️ | **Le portrait plein écran** utilise les transitions de vue du navigateur | Aucun calcul, aucune mesure |

**Le moteur visuel ne coûte que ce qu'on allume.** Éteint, il ne rend rien. Allumé :

- le fond reste une image CSS répétée — **le nombre de motifs à l'écran ne coûte rien** ;
- les lumières sont trois éléments déplacés par `transform` et fondus par `opacity`, deux propriétés que le navigateur compose sans recalculer la mise en page ;
- la boucle d'animation **ne tourne que pendant le mouvement** : souris immobile, aucun appel à `requestAnimationFrame` (mesuré) ;
- l'ambiance est une animation CSS, et reste fixe sur téléphone sauf réglage contraire ;
- la feuille injectée pèse **2,7 à 2,8 Ko** avec un motif régulier. Un motif dispersé ou à deux couleurs demande une tuile de 25 mailles : jusqu'à 36 Ko avant compression. La section « Diagnostic » de la régie affiche ce poids pour le brouillon en cours.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="accessibilite"></a>

## ♿ 18 · Accessibilité

| Domaine | Ce qui est garanti |
| --- | --- |
| **Structure** | Un seul `<h1>` par page, hiérarchie de titres respectée, sections étiquetées (`aria-labelledby`) |
| **Navigation** | Lien d'évitement, `<main id="main">`, ancres décalées sous la barre fixe (`scroll-padding-top`) |
| **Mouvement** | Toute animation perpétuelle est neutralisée par `prefers-reduced-motion` |
| **Modales** | `role="dialog"`, `aria-modal`, focus déplacé puis **rendu**, `Tab` confiné, `Échap`, défilement verrouillé |
| **Décor** | Pluies, schémas, fragments, conduites de points sont `aria-hidden` ; leur contenu est restitué en texte ailleurs |
| **Contrastes** | Les rôles d'encre du système de design restent lisibles dans les deux thèmes |
| **Moteur visuel** | Respecte les préférences du système sans réglage : « moins d'animations » → ambiance fixe, halo sans inertie ; contrastes forcés et impression → lumières masquées. Calque `aria-hidden`, `pointer-events: none` |
| **Boutons éclairés** | L'éclairage se déclenche **au focus clavier comme au survol** ; l'anneau de focus n'est pas modifié |
| **Régie** | Entièrement utilisable au clavier : contrôles natifs (`input`, `button`, boutons radio), interrupteurs en `role="switch"`, curseurs qui annoncent leur valeur lisible (« 220 px », « 35 % »), messages annoncés (`aria-live`) |

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="referencement"></a>

## 🔎 19 · Référencement

### Le domaine, déclaré une seule fois

`NEXT_PUBLIC_SITE_URL` est la **seule** déclaration du domaine. Tout le reste en découle :

| Ce qui en dépend | Construit par |
| --- | --- |
| `metadataBase`, balises canoniques | `app/[locale]/layout.tsx`, `lib/seo.ts` |
| `hreflang` des deux langues + `x-default` | `lib/seo.ts` |
| `sitemap.xml` (8 entrées : 4 pages × 2 langues) | `app/sitemap.ts` |
| `robots.txt` (`Host` et `Sitemap`) | `app/robots.ts` |
| Données structurées JSON-LD | `lib/seo.ts` → `components/layout/StructuredData.tsx` |
| Aperçus de partage OpenGraph et X | `lib/seo.ts` |
| Liens absolus des e-mails transactionnels | `app/api/*/route.ts` |

Changer de domaine : modifier la variable chez l'hébergeur, redéployer. **Aucun fichier à toucher.**
Le domaine écrit dans `lib/site.ts` n'est qu'un filet de sécurité si la variable manque — et le
build le signale alors dans les journaux.

> [!NOTE]
> L'URL fournie par Vercel (`VERCEL_PROJECT_PRODUCTION_URL`) **ne participe plus** au calcul. Elle
> vaut toujours `portofolio-kalvin-2.vercel.app` : intercalée avant le domaine de repli, elle aurait
> fait déclarer à Google le sous-domaine Vercel le jour où la variable serait oubliée — silencieusement.

### Le sous-domaine Vercel redirige vers le domaine

`proxy.ts` renvoie en **308** toute requête dont l'hôte finit par `.vercel.app` vers le même chemin
sur le domaine canonique. C'est ce qui transmet l'antériorité de référencement déjà acquise, au
lieu de laisser deux sites identiques se concurrencer.

La redirection ne vise **que** ce suffixe : comparer l'hôte au domaine canonique aurait cassé
`localhost`, `127.0.0.1` et toute adresse interne derrière un répartiteur de charge. `robots.txt`
et `sitemap.xml` restent servis par les deux adresses — sans conséquence, leur contenu annonçant
déjà le domaine canonique.

### Les préversions ne sont pas indexées

Un déploiement de branche sert le site entier sur une autre adresse. Laissé ouvert, il devient un
doublon complet. Quand `VERCEL_ENV` vaut `preview` :

| Protection | Lue |
| --- | --- |
| `robots.txt` interdit tout (`Disallow: /`) | **avant** l'exploration |
| chaque page porte `noindex` | **pendant**, pour une page déjà connue |

Les deux, parce qu'aucun des deux ne couvre seul les deux cas.

### La régie n'est jamais indexée

`/regie` porte `noindex` et `nofollow`, ne figure pas dans `sitemap.xml`, et aucune page du site
ne pointe vers elle. Elle n'est **pas** citée dans `robots.txt`, à dessein : ce fichier est public,
et une ligne `Disallow: /regie` indiquerait l'adresse à qui la cherche.

### Les données structurées (JSON-LD)

Les balises `<meta>` disent comment afficher une page ; le JSON-LD dit **de qui elle parle**.
Le graphe (`lib/seo.ts`) déclare deux nœuds qui se citent par `@id` :

```mermaid
flowchart LR
    W["<b>WebSite</b><br/>adresse · nom · langue"] -- author --> P["<b>Person</b><br/>nom · poste · image · e-mail<br/>téléphone · ville · langues<br/>employeur · knowsAbout"]
    P -- sameAs --> LI([LinkedIn])
    P -- sameAs --> GH([GitHub])
```

C'est ce qui permet à Google de relier le site, le profil LinkedIn et le compte GitHub à **une
seule et même entité**, au lieu de trois pages sans rapport.

> [!IMPORTANT]
> **Deux règles tenues**
> 1. **Aucun fait inventé** — tout vient de `lib/site.ts`, des projets réels (`knowsAbout` est calculé depuis les technologies effectivement employées) ou des catalogues de traduction déjà affichés.
> 2. **`sameAs` ne contient que des profils** — le lien WhatsApp en est exclu : c'est un moyen de contact, pas une identité.

### Ce qui reste perfectible

L'image de partage est la pastille de la charte (**carré 512 × 512**), d'où une carte X au format `summary`.
Une image **1200 × 630** permettrait la grande carte (`summary_large_image`), plus visible sur
LinkedIn et X. Elle demande un visuel dédié : la générer avec `next/og` exigerait un fichier
Poppins au format TTF ou WOFF, que `next/font/google` ne laisse pas à disposition (il produit du
WOFF2, que le moteur de rendu de `next/og` ne lit pas).

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="deploiement"></a>

## 🚢 20 · Déploiement

<table>
<tr>
<th width="50%">▲ Vercel</th>
<th width="50%">🐳 Docker</th>
</tr>
<tr>
<td valign="top">

Le build détecte la plateforme (`VERCEL`) et **n'émet pas** le paquet autonome, inutile là-bas.
AVIF est activé côté Vercel uniquement (l'encodage y est amorti par leur réseau).

**Stockage de la régie** : Upstash, obligatoire.

</td>
<td valign="top">

Image multi-étapes : dépendances, build, puis une image d'exécution qui ne contient que le paquet
autonome et tourne sous un **utilisateur non root**. Port interne 3000, `HOSTNAME=0.0.0.0`.

**Stockage de la régie** : Upstash ou fichier (avec volume).

</td>
</tr>
</table>

### ▲ Vercel — checklist avant le premier déploiement

- [ ] **Variables d'environnement** (voir [plus haut](#variables)). **Sans `EMAIL_HOST_USER`, les deux formulaires répondent 503** — c'est la cause la plus fréquente d'un « service momentanément indisponible » en production.
- [ ] `public/projets/` pèse **~137 Mo** d'anciennes captures **qu'aucune page n'utilise** : les écarter du déploiement (`.vercelignore`) évite de les téléverser à chaque fois.
- [ ] Vérifier que l'avertissement `NEXT_PUBLIC_SITE_URL` n'apparaît pas dans le journal de build.
- [ ] Pour la régie : `VISUAL_ADMIN_PASSWORD`, puis `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN`. **Sans Upstash, la régie s'ouvre mais refuse de publier** : une fonction sans serveur n'a pas de disque où écrire.

> [!NOTE]
> Une variable ajoutée ou modifiée ne prend effet qu'au déploiement suivant. En revanche, **rien
> à faire après une publication depuis la régie** : les pages se régénèrent seules, à la visite suivante.

<a id="docker"></a>

### 🐳 Docker

```bash
docker compose up --build
```

Pour la régie, deux possibilités :

| Option | Fonctionnement |
| --- | --- |
| **Upstash** | Les deux variables suffisent, comme sur Vercel. Rien à conserver sur le disque |
| **Fichier** | Sans Upstash, la configuration est écrite dans `/app/.data`. Le `Dockerfile` crée ce dossier avec les droits de l'utilisateur `nextjs` (qui ne peut rien créer dans `/app`), et `.dockerignore` écarte le `.data` de votre machine pour qu'il ne serve pas à pré-rendre l'image |

> [!CAUTION]
> **Le disque d'un conteneur est effacé à chaque redéploiement** : montez un volume sur
> `/app/.data` pour garder vos réglages.

L'image étant construite sans les réglages publiés, ses pages partent avec le fond d'origine ;
elles se remettent d'elles-mêmes à jour à la première visite qui suit leurs cinq minutes de durée
de vie, sans qu'il faille republier (voir
[Pourquoi une publication s'applique tout de suite](#publication-immediate)).

> [!WARNING]
> En production, **la régie exige HTTPS** : son cookie de session est marqué `Secure`, et un
> navigateur ne le renvoie pas sur une liaison en clair (`localhost` excepté).

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<a id="verification"></a>

## ✅ 21 · Vérification

```bash
npm run typecheck   # TypeScript strict
npm run lint        # ESLint
npm run build       # doit finir sans avertissement
```

Le projet est également couvert par **283 vérifications de bout en bout** exécutées dans un vrai
Chrome (pages et référencement, sécurité, hydratation React, langues, fonctionnement sans
JavaScript, configuration de déploiement), plus une validation géométrique de chaque schéma.

Le moteur visuel et la régie y ajoutent **73 vérifications**, exécutées contre le build de production :

| Suite | Nombre | Ce qu'elle établit |
| --- | :---: | --- |
| 🧮 **Logique pure** | 17 | Validation et bornes des réglages, tuile par défaut identique au fond d'origine, hasard déterministe, motifs, préréglages. **Configuration par défaut : aucune règle, aucun attribut, aucune lumière** |
| 🌐 **HTTP** | 23 | La régie sans session ne montre que l'écran de mot de passe ; le mot de passe n'est dans aucun fichier servi ; origine étrangère, quota, corps démesuré et jeton falsifié sont refusés ; une publication borne les valeurs et s'applique sans redéploiement |
| 🖥️ **Navigateur** | 33 | **Chaque pixel allumé recouvre un pixel du motif éteint**, au repos comme après défilement ; aucune boucle souris immobile ; éclairage des boutons au survol et au clavier ; dix clics ; connexion ; les dix sections ; publication ; import et export ; téléphone et tablette sans débordement ; déconnexion ; retour à l'état d'origine ; aucune erreur en console |

**Trois observations complètent ces suites :**

- 💾 **Le stockage Upstash** — la suite HTTP rejouée avec ce stockage, contre un serveur qui imite son API REST : mêmes résultats, rien d'écrit sur le disque, et seulement 5 lectures et 2 écritures pour tout le parcours. Stockage en panne : le site reste servi avec son fond d'origine, et « Publier » répond 503 — jamais un faux succès. **L'adaptateur n'a pas été exercé contre le service Upstash réel** : c'est la première chose à contrôler après avoir renseigné les deux variables sur Vercel.
- 🛟 **Le filet de sécurité hors Vercel** — une configuration déposée dans le stockage *sans publication* (la situation d'une image Docker redéployée) est apparue sur le site après 337 secondes : la durée de vie de 300 s, plus une visite.
- 📱 **Le responsive** — 8 pages mesurées à 9 largeurs, de 320 à 1280 px, avec la police réelle : aucun débordement horizontal, et dans le pied de page aucune rangée hors de l'axe de l'écran sous 640 px.

> [!WARNING]
> **Ces suites vivent aujourd'hui hors du dépôt**, dans le dossier de travail de l'outil qui les a
> écrites. Elles ne sont donc ni versionnées ni exécutables par `npm test`. **Les rapatrier dans un
> dossier `tests/` est le premier chantier recommandé** pour qui reprend le projet.

<p align="right"><a href="#top">↑ Retour en haut</a></p>

<p align="center"><img src=".github/readme/separateur.svg" alt="" width="100%" /></p>

<div align="center">

<img src="charte_graphique/Logos/svg/kalvin_pastille_encre.svg" alt="" width="56" height="56" />

**Kalvin Takoudjou** — Ingénieur logiciel full-stack, backend et mobile

[🌐 Site](https://kalvin.dealandconsulting.com) &nbsp;·&nbsp;
[💼 LinkedIn](https://www.linkedin.com/in/kalvin-takoudjou-6683a140a) &nbsp;·&nbsp;
[🐙 GitHub](https://github.com/J-kalvin007) &nbsp;·&nbsp;
[🎨 Charte graphique](./charte_graphique)

<sub>Conçu, développé et documenté à Lomé · Next.js 16 · React 19 · TypeScript · Tailwind CSS 4</sub>

</div>
