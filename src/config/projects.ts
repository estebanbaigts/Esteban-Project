/**
 * Projets exposés sur le mur des projets.
 *
 * Pour la mission 1, seules les infos visuelles sont utilisées (titre,
 * sous-titre, format du cadre, position sur le mur). Les champs de contenu
 * (description, technologies, liens) sont déjà prévus pour la mission
 * « interactions » : il suffira de les remplir.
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
  // --- Contenu prévu pour la mission « interactions » ---
  description?: string
  technologies?: string[]
  demoUrl?: string
  githubUrl?: string
}

export const PROJECTS: Project[] = [
  { id: 'summit', title: 'SUMMIT', tagline: 'Reach higher', size: [1.34, 0.95], wallPosition: [0.35, 1.68] },
  { id: 'automata', title: 'AUTOMATA', tagline: 'Rule 30 · cellular life', size: [0.6, 0.84], wallPosition: [-0.88, 1.9] },
  { id: 'void', title: 'VOID', tagline: 'Into the dark', size: [0.56, 0.56], wallPosition: [-0.88, 1.02] },
  { id: 'orbital', title: 'ORBITAL', tagline: 'Gravity playground', size: [0.58, 0.8], wallPosition: [1.62, 1.9] },
  { id: 'nexus', title: 'NEXUS', tagline: 'Everything is connected', size: [0.74, 0.5], wallPosition: [1.7, 1.06] },
]
