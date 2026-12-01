import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type * as THREE from 'three'
import type { Project } from '@/config/projects'
import { Interactable } from '@/interaction/Interactable'
import { gameStore } from '@/state/gameStore'
import { Frame } from '../props/Frame'
import { DYNAMIC } from '../StaticBatcher'
import { openProject, projectFrames } from './projectFrames'

/** Baguette et passe-partout un peu plus généreux pour les grands formats. */
const FRAME_STYLE: Partial<Record<Project['id'], { border: number; mat: number }>> = {
  summit: { border: 0.045, mat: 0.05 },
  orbital: { border: 0.03, mat: 0.05 },
  ilanvaro: { border: 0.04, mat: 0.045 },
}

interface ProjectFrameProps {
  project: Project
  texture: THREE.Texture
  frameMaterial: THREE.Material
  /** Position du centre de l'œuvre dans le repère du mur. */
  position: [number, number, number]
}

/**
 * Cadre de projet interactif.
 *
 *  - visé  → il s'avance très légèrement (indicateur discret) ;
 *  - ouvert → il s'agrandit et se détache du mur pendant que la caméra
 *            s'approche (animations GSAP) ;
 *  - E     → ouvre la fiche du projet.
 *
 * Il est marqué DYNAMIC : animé, il ne doit pas être fusionné par StaticBatcher.
 */
export function ProjectFrame({ project, texture, frameMaterial, position }: ProjectFrameProps) {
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
    const lift = isOpen ? 0.06 : isAimed ? 0.015 : 0
    const tweens = [
      gsap.to(body.current!.scale, { x: scale, y: scale, z: scale, duration: 0.6, ease: 'power3.out' }),
      gsap.to(body.current!.position, { z: lift, duration: 0.6, ease: 'power3.out' }),
    ]
    return () => tweens.forEach((t) => t.kill())
  }, [isOpen, isAimed])

  return (
    <group ref={anchor} position={position}>
      <group ref={body} userData={DYNAMIC}>
        <Interactable
          id={`project-${project.id}`}
          actions={[{ code: 'KeyE', keyLabel: 'E', label: `Voir le projet ${project.title}`, run: () => openProject(project.id) }]}
        >
          <Frame
            size={project.size}
            texture={texture}
            border={FRAME_STYLE[project.id]?.border ?? 0.03}
            mat={FRAME_STYLE[project.id]?.mat ?? 0.03}
            frameMaterial={frameMaterial}
          />
        </Interactable>
      </group>
    </group>
  )
}
