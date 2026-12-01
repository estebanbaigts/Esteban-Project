import type * as THREE from 'three'
import type { ProjectId } from '@/config/projects'
import { gameStore } from '@/state/gameStore'

/**
 * Registre des cadres de projets : pour chaque projet, le groupe 3D placé au
 * centre de son œuvre. ProjectViewer s'en sert pour calculer où amener la
 * caméra (centre du cadre + normale du mur).
 */
export const projectFrames = new Map<ProjectId, THREE.Object3D>()

/** Ouvre la fiche d'un projet : la souris est libérée pour cliquer dans la fiche. */
export function openProject(id: ProjectId) {
  gameStore.set({ viewingProject: id, cameraLocked: true, focused: null })
  document.exitPointerLock()
}

export function closeProject() {
  gameStore.set({ viewingProject: null })
}
