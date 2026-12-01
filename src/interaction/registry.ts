import type * as THREE from 'three'

/**
 * Registre des objets interactifs de la scène.
 *
 * Chaque `<Interactable>` y inscrit son groupe 3D et son action. Le
 * raycaster ne teste que ces objets (et non toute la scène) : c'est bien
 * plus rapide, et la portée courte (≈ 2,6 m) suffit à éviter d'interagir
 * « à travers » un mur.
 */
export interface InteractableEntry {
  id: string
  label: string
  object: THREE.Object3D
  onInteract: () => void
}

export const interactables = new Map<string, InteractableEntry>()
