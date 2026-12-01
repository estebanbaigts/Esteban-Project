import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { PROJECTS } from '@/config/projects'
import { LAYOUT, ROOM } from '@/config/room'
import { materials } from '@/materials/library'
import { Prop } from '@/physics/Prop'
import { projectArtTexture } from '@/textures/artworks'
import { BookStack } from '../props/Books'
import { FairyLights, LavaLamp, RecordPlayer } from '../props/Decor'
import { MushroomFigurine, RobotFigurine } from '../props/Figurines'
import { Frame } from '../props/Frame'
import { Cactus } from '../props/Plants'

/**
 * Mur des projets (mur ouest) : composition « gallery wall » de cinq cadres
 * de tailles différentes, un buffet bas et une guirlande lumineuse.
 *
 * Chaque cadre est identifié par l'id de son projet (`userData.projectId`) :
 * la future mission « interactions » s'appuiera dessus pour le raycast.
 */

/** Baguette de cadre par projet : on varie bois et couleurs pour éviter l'effet catalogue. */
const FRAME_MATERIAL = {
  summit: 'woodDark',
  automata: 'plasticCream',
  void: 'plasticBlack',
  orbital: 'woodLight',
  nexus: 'plasticNavy',
} as const

function ProjectFrames() {
  const M = materials()
  const frames = useMemo(
    () => PROJECTS.map((p) => ({ project: p, texture: projectArtTexture(p.id, p.size) })),
    [],
  )

  return (
    // Le groupe est tourné de +90° : son x local suit le mur (vers z-), son z local entre dans la pièce.
    <group position={[LAYOUT.projectWall.x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      {frames.map(({ project, texture }) => (
        <group key={project.id} userData={{ projectId: project.id }}>
          <Frame
            // wallPosition[0] est un z monde ; dans ce repère tourné, x local = -z monde.
            position={[-project.wallPosition[0], project.wallPosition[1], 0]}
            size={project.size}
            texture={texture}
            border={project.id === 'summit' ? 0.045 : 0.03}
            mat={project.id === 'summit' || project.id === 'orbital' ? 0.05 : 0.03}
            frameMaterial={M[FRAME_MATERIAL[project.id]]}
          />
        </group>
      ))}
    </group>
  )
}

/** Buffet bas en bois sous les cadres, avec portes cannées et pieds fuselés. */
function Credenza() {
  const M = materials()
  const length = 1.9
  const depth = 0.42
  const height = 0.56

  return (
    // Repère local : x le long du mur, z vers la pièce (rotation +90° comme les cadres).
    <Prop
      position={LAYOUT.credenza.position}
      rotationY={Math.PI / 2}
      colliders={[{ size: [length, height + 0.1, depth], position: [0, (height + 0.1) / 2, 0] }]}
    >
      {/* Caisson */}
      <RoundedBox args={[length, height - 0.12, depth]} radius={0.015} position={[0, 0.12 + (height - 0.12) / 2, 0]} material={M.woodMid} castShadow receiveShadow />
      {/* Plateau débordant */}
      <RoundedBox args={[length + 0.04, 0.03, depth + 0.02]} radius={0.008} position={[0, height + 0.015, 0]} material={M.woodLight} castShadow receiveShadow />
      {/* Portes : trois panneaux */}
      {[-1, 0, 1].map((i) => (
        <group key={i} position={[(i * length) / 3, 0.12 + (height - 0.12) / 2, depth / 2 + 0.006]}>
          <RoundedBox args={[length / 3 - 0.03, height - 0.18, 0.012]} radius={0.004} material={i === 0 ? M.fabricBeige : M.woodLight} />
          <mesh position={[i === 1 ? -0.24 : 0.24, 0, 0.014]} material={M.brass}>
            <sphereGeometry args={[0.012, 10, 10]} />
          </mesh>
        </group>
      ))}
      {/* Pieds fuselés légèrement évasés */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * (length / 2 - 0.08), 0.06, sz * (depth / 2 - 0.06)]} rotation={[sz * 0.12, 0, -sx * 0.12]} material={M.woodDark} castShadow>
            <cylinderGeometry args={[0.022, 0.012, 0.13, 10]} />
          </mesh>
        )),
      )}

      {/* Objets posés sur le buffet */}
      <group position={[0, height + 0.03, 0]}>
        <RecordPlayer position={[-0.55, 0, 0.02]} rotationY={0.1} />
        <BookStack position={[-0.12, 0, 0.04]} count={4} seed={31} />
        <RobotFigurine position={[-0.12, 0.15, 0.04]} rotationY={0.3} scale={1.1} />
        <LavaLamp position={[0.22, 0, -0.06]} />
        <MushroomFigurine position={[0.42, 0, 0.08]} rotationY={-0.4} />
        <Cactus position={[0.72, 0, 0]} rotationY={0.4} />
      </group>
    </Prop>
  )
}

export function ProjectWall() {
  const x = LAYOUT.projectWall.x + 0.06
  return (
    <>
      <ProjectFrames />
      <Credenza />
      {/* Guirlande accrochée en deux festons au-dessus de la galerie */}
      <FairyLights from={[x, ROOM.height - 0.27, -1.45]} to={[x, ROOM.height - 0.25, 0.35]} sag={0.12} count={16} lightOffset={[0.5, 0, 0]} />
      <FairyLights from={[x, ROOM.height - 0.25, 0.35]} to={[x, ROOM.height - 0.28, 2.2]} sag={0.13} count={16} lightOffset={[0.5, 0, 0]} />
    </>
  )
}
