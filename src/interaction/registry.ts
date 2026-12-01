import type * as THREE from 'three'

/**
 * Registre des objets interactifs de la scène.
 *
 * Chaque `<Interactable>` y inscrit son groupe 3D et ses actions. Le
 * raycaster ne teste que ces objets (et non toute la scène) : c'est bien
 * plus rapide, et la portée courte (≈ 2,6 m) suffit à éviter d'interagir
 * « à travers » un mur.
 */

/** Une action déclenchée par une touche quand l'objet est visé. */
export interface InteractAction {
  /** Code physique de la touche (`KeyE`, `KeyR`…). */
  code: string
  /** Libellé de la touche affiché dans le HUD (`E`, `R`…). */
  keyLabel: string
  /** Ce que fait l'action (« Allumer la radio »…). */
  label: string
  run: () => void
}

export interface InteractableEntry {
  id: string
  object: THREE.Object3D
  actions: InteractAction[]
}

export const interactables = new Map<string, InteractableEntry>()
