import type * as THREE from 'three'
import type { Project } from '@/config/projects'
import { Frame } from '../props/Frame'
import { ProjectHotspot } from './ProjectHotspot'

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

/** Cadre de projet accroché au mur (interactif via ProjectHotspot). */
export function ProjectFrame({ project, texture, frameMaterial, position }: ProjectFrameProps) {
  return (
    <ProjectHotspot project={project} position={position}>
      <Frame
        size={project.size}
        texture={texture}
        border={FRAME_STYLE[project.id]?.border ?? 0.03}
        mat={FRAME_STYLE[project.id]?.mat ?? 0.03}
        frameMaterial={frameMaterial}
      />
    </ProjectHotspot>
  )
}
