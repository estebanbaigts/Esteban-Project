import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import type * as THREE from 'three'
import type { Project } from '@/config/projects'
import type { Vec3 } from '@/config/room'
import { Interactable } from '@/interaction/Interactable'
import { gameStore } from '@/state/gameStore'
import { DYNAMIC } from '../StaticBatcher'
import { openProject, projectFrames } from './projectFrames'

interface ProjectHotspotProps {
  project: Project
  /** Centre de la surface présentée (œuvre, écran) dans le repère parent. */
  position: Vec3
  /** Orientation : le +z local doit pointer hors de la surface (vers le visiteur). */
  rotation?: Vec3
  children: ReactNode
}

/**
 * Objet 3D qui représente un projet : cadre sur un mur, écran d'un appareil…
 *
 *  - visé   → il s'avance très légèrement (indicateur discret) ;
 *  - ouvert → il s'agrandit et se détache pendant que la caméra s'approche ;
 *  - E      → ouvre la fiche du projet.
 *
 * Son groupe d'ancrage est enregistré pour ProjectViewer, qui en déduit où
 * placer la caméra (centre de la surface + normale +z). Il est marqué
 * DYNAMIC : animé, il ne doit pas être fusionné par StaticBatcher.
 */
export function ProjectHotspot({ project, position, rotation = [0, 0, 0], children }: ProjectHotspotProps) {
  const anchor = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const isOpen = gameStore.use((s) => s.viewingProject === project.id)
  const isAimed = gameStore.use((s) => s.focused?.id === `project-${project.id}`)

  useLayoutEffect(() => {
    projectFrames.set(project.id, anchor.current!)
    return () => {
      projectFrames.delete(project.id)
    }
  }, [project.id])

  useEffect(() => {
    const scale = isOpen ? 1.07 : isAimed ? 1.025 : 1
    const lift = isOpen ? 0.05 : isAimed ? 0.012 : 0
    const tweens = [
      gsap.to(body.current!.scale, { x: scale, y: scale, z: scale, duration: 0.6, ease: 'power3.out' }),
      gsap.to(body.current!.position, { z: lift, duration: 0.6, ease: 'power3.out' }),
    ]
    return () => tweens.forEach((t) => t.kill())
  }, [isOpen, isAimed])

  return (
    <group ref={anchor} position={position} rotation={rotation}>
      <group ref={body} userData={DYNAMIC}>
        <Interactable
          id={`project-${project.id}`}
          actions={[{ code: 'KeyE', keyLabel: 'E', label: `Voir le projet ${project.title}`, run: () => openProject(project.id) }]}
        >
          {children}
        </Interactable>
      </group>
    </group>
  )
}
