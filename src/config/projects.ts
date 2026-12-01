/**
 * Projets exposés sur le mur des projets — visuels ET contenu des fiches.
 *
 * Pour ajouter / modifier un projet, tout se passe ici :
 *  - `size` et `wallPosition` placent le cadre sur le mur ;
 *  - `description`, `technologies`, `demoUrl`, `githubUrl` remplissent la
 *    fiche qui s'ouvre quand on interagit avec le cadre (touche E) ;
 *  - `accent` colore la fiche aux couleurs de l'affiche.
 *
 * ⚠️ CONTENU PROVISOIRE : les descriptions ci-dessous ne décrivent que
 * l'affiche, en attendant les vrais textes. Tant que `draft` vaut `true`,
 * la fiche affiche un badge « Contenu provisoire ». Les boutons Démo et
 * GitHub n'apparaissent que si le lien est renseigné.
 */

export type ProjectId = 'summit' | 'automata' | 'void' | 'orbital' | 'nexus'

export interface Project {
  id: ProjectId
  title: string
  tagline: string
  /** Taille de l'œuvre (hors cadre) en mètres : [largeur, hauteur]. */
  size: [number, number]
  /**
   * Position du centre du cadre sur le mur ouest :
   * [z le long du mur, y hauteur].
   */
  wallPosition: [number, number]
  /** Couleur d'accent de la fiche (reprise de l'affiche). */
  accent: string
  description: string
  technologies: string[]
  demoUrl?: string
  githubUrl?: string
  /** Contenu pas encore définitif : affiche un badge dans la fiche. */
  draft?: boolean
}

export const PROJECTS: Project[] = [
  {
    id: 'summit',
    title: 'SUMMIT',
    tagline: 'Reach higher',
    size: [1.34, 0.95],
    wallPosition: [0.35, 1.68],
    accent: '#d9703a',
    description:
      'Texte à venir. L’affiche montre des chaînes de montagnes en strates au coucher du soleil et un drapeau planté au sommet : l’idée de se dépasser, étape après étape.',
    technologies: [],
    draft: true,
  },
  {
    id: 'automata',
    title: 'AUTOMATA',
    tagline: 'Rule 30 · cellular life',
    size: [0.6, 0.84],
    wallPosition: [-0.88, 1.9],
    accent: '#d4524a',
    description:
      'Texte à venir. L’affiche est dessinée par un automate cellulaire (la règle 30 de Wolfram) : quelques règles simples qui produisent un motif d’une complexité étonnante.',
    technologies: [],
    draft: true,
  },
  {
    id: 'void',
    title: 'VOID',
    tagline: 'Into the dark',
    size: [0.56, 0.56],
    wallPosition: [-0.88, 1.02],
    accent: '#7b5ea7',
    description:
      'Texte à venir. L’affiche représente un trou noir et son disque d’accrétion, du violet au cyan, sur un champ d’étoiles.',
    technologies: [],
    draft: true,
  },
  {
    id: 'orbital',
    title: 'ORBITAL',
    tagline: 'Gravity playground',
    size: [0.58, 0.8],
    wallPosition: [1.62, 1.9],
    accent: '#4f7cac',
    description:
      'Texte à venir. L’affiche montre une planète orange, ses orbites elliptiques et trois satellites : un terrain de jeu autour de la gravité.',
    technologies: [],
    draft: true,
  },
  {
    id: 'nexus',
    title: 'NEXUS',
    tagline: 'Everything is connected',
    size: [0.74, 0.5],
    wallPosition: [1.7, 1.06],
    accent: '#5f9e6e',
    description:
      'Texte à venir. L’affiche est un graphe de nœuds reliés entre eux autour d’un nœud central : tout est connecté.',
    technologies: [],
    draft: true,
  },
]

export const projectById = (id: ProjectId) => PROJECTS.find((p) => p.id === id)!
