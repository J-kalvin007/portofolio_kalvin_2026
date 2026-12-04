/**
 * @file projets/page.tsx
 * @description Page Projets.
 *
 * @architecture
 * Composant **serveur**. Il prépare, pour chaque projet, les données de sa
 * carte et sa fiche complète (`ProjectDetail`), puis confie l'affichage à
 * `ProjectShowcase` : filtre, sommaire, grille de cartes et modale de détail.
 *
 * Les fiches partent donc dans le HTML de la page : leur texte est indexable,
 * et l'ouverture d'une fiche ne déclenche aucun chargement. Seuls le filtre,
 * les galeries et l'animation des schémas s'exécutent dans le navigateur.
 */

import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { PROJECTS, PROJECT_CATEGORIES, projectAnchor, repositoryUrl } from '@/lib/data/projects';
import { padNumber } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import ProjectDetail from '@/components/project/ProjectDetail';
import PageHeader from '@/components/ui/PageHeader';
import TechIconSprite from '@/components/ui/TechIconSprite';
import { CONTAINER } from '@/components/ui/styles';
import ProjectShowcase, { type ShowcaseEntry } from './components/ProjectShowcase';

/**
 * Métadonnées `<head>` de la page Projets, générées au build pour chaque langue.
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
    path: '/projets',
    title: t('projects.title'),
    description: t('projects.description'),
    imageAlt: t('site.imageAlt'),
  });
}

/**
 * Page Projets (`/fr/projets` ou `/en/projets`).
 *
 * Le travail se fait en deux temps :
 * 1. **ici, au serveur** — chaque projet de `lib/data/projects.ts` est
 *    transformé en `ShowcaseEntry` : textes traduits, numéro, liens, et fiche
 *    détaillée déjà rendue en JSX ;
 * 2. **dans le navigateur** — `ProjectShowcase` reçoit ce tableau prêt à
 *    l'emploi et ne fait plus que filtrer, afficher et ouvrir les fiches.
 *
 * Ainsi, aucun fichier de traduction ni aucune donnée brute n'est envoyé au
 * client : seulement le résultat final.
 *
 * @param params - Promesse contenant la langue issue de l'URL.
 */
export default async function ProjectsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  // Rendu statique : la langue est fixée ici plutôt que lue dans la requête.
  setRequestLocale(locale);

  // Trois espaces de noms de traduction :
  // - `projects_page` : textes de la page (titre, accroche…) ;
  // - `project`       : libellés génériques (noms des catégories…) ;
  // - `projects_data` : descriptions courte et longue de chaque projet.
  const t = await getTranslations({ locale, namespace: 'projects_page' });
  const tProject = await getTranslations({ locale, namespace: 'project' });
  const tData = await getTranslations({ locale, namespace: 'projects_data' });

  // Conversion des données brutes en entrées d'affichage. L'ordre du tableau
  // PROJECTS fait foi : c'est lui qui donne le numéro de chaque projet.
  const entries: ShowcaseEntry[] = PROJECTS.map((project, position) => {
    // Numéro affiché sur deux chiffres : 1 → « 01 », 9 → « 09 ».
    const number = padNumber(position + 1);

    return {
      // Identifiant d'ancre (#…) : permet de lier directement un projet.
      anchor: projectAnchor(project),
      number,
      title: project.title,
      // Libellé traduit, pour l'affichage…
      category: tProject(`categories.${project.category}`),
      // …et clé brute, stable dans toutes les langues, pour le filtre.
      categoryKey: project.category,
      year: project.year,
      cover: project.coverImage,
      // Résumé court affiché sur la carte.
      summary: tData(`${project.i18nKey}.short`),
      /* La description longue et les captures partent aussi en données : la
         scène de la modale les met en mouvement côté navigateur, sans rien
         avoir à recharger à l'ouverture. */
      description: tData(`${project.i18nKey}.full`),
      // Couverture en tête, puis les captures. Le `Set` retire les doublons
      // si la couverture figure aussi dans la liste des captures.
      images: [...new Set([project.coverImage, ...project.images])],
      techStack: project.techStack,
      // Vrai si le projet est en ligne : affiche le badge « en ligne ».
      isLive: Boolean(project.liveUrl),
      liveUrl: project.liveUrl,
      // URL du dépôt de code, ou `undefined` si le dépôt est privé.
      repository: repositoryUrl(project),
      // Fiche complète, rendue ici au serveur puis transmise telle quelle :
      // un composant serveur peut être passé en prop à un composant client.
      detail: <ProjectDetail project={project} />,
    };
  });

  // Liste des filtres : clé stable + libellé traduit, dans l'ordre déclaré
  // dans lib/data/projects.ts.
  const categories = PROJECT_CATEGORIES.map((key) => ({ key, label: tProject(`categories.${key}`) }));

  return (
    <>
      {/* `count` : l'accroche annonce le nombre réel de projets, avec la bonne
          forme du pluriel (règle ICU dans messages/*.json). */}
      <PageHeader overline={t('overline')} title={t('title')} lead={t('lead', { count: PROJECTS.length })} />
      <div className={`${CONTAINER} pb-section pt-block`}>
        {/* Réserve des logos : les cartes et les neuf fiches y puisent. */}
        <TechIconSprite />
        {/* Îlot client : filtre, sommaire, grille et modale de détail. */}
        <ProjectShowcase entries={entries} categories={categories} />
      </div>
    </>
  );
}
