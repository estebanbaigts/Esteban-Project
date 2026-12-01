import { useMemo } from 'react'
import { BOUNDS, DOOR, ROOM, WINDOW } from '@/config/room'
import { materials } from '@/materials/library'
import { moldingSegments, wallBandGeometry, type Opening } from './wallBuilder'

/**
 * Coque de la chambre : sol, plafond et poutres, quatre murs bicolores
 * (soubassement sauge + partie haute crème), plinthes et cimaise.
 */

interface WallSpec {
  name: string
  position: [number, number, number]
  rotationY: number
  /** Longueur du mur (déborde dans les angles pour les murs nord/sud). */
  length: number
  /** Longueur intérieure visible (utilisée par les moulures). */
  interiorLength: number
  openings: Opening[]
}

const T = ROOM.wallThickness

/**
 * Description des murs dans leur repère local (voir wallBuilder.ts).
 * Chaque rotation est choisie pour que le z local pointe vers l'intérieur.
 */
const WALLS: WallSpec[] = [
  {
    name: 'north',
    position: [0, 0, BOUNDS.minZ],
    rotationY: 0,
    length: ROOM.width + T * 2,
    interiorLength: ROOM.width,
    openings: [
      { x0: WINDOW.centerX - WINDOW.width / 2, x1: WINDOW.centerX + WINDOW.width / 2, y0: WINDOW.sillY, y1: WINDOW.topY },
    ],
  },
  {
    name: 'south',
    position: [0, 0, BOUNDS.maxZ],
    rotationY: Math.PI,
    length: ROOM.width + T * 2,
    interiorLength: ROOM.width,
    // Rotation de 180° : le x local est l'opposé du x monde.
    openings: [{ x0: -DOOR.centerX - DOOR.width / 2, x1: -DOOR.centerX + DOOR.width / 2, y0: -0.01, y1: DOOR.height }],
  },
  { name: 'west', position: [BOUNDS.minX, 0, 0], rotationY: Math.PI / 2, length: ROOM.depth, interiorLength: ROOM.depth, openings: [] },
  { name: 'east', position: [BOUNDS.maxX, 0, 0], rotationY: -Math.PI / 2, length: ROOM.depth, interiorLength: ROOM.depth, openings: [] },
]

function Wall({ spec }: { spec: WallSpec }) {
  const M = materials()
  const { length, interiorLength, openings } = spec

  const { lower, upper } = useMemo(
    () => ({
      lower: wallBandGeometry(length, [0, ROOM.wainscotHeight], openings, T),
      upper: wallBandGeometry(length, [ROOM.wainscotHeight, ROOM.height], openings, T),
    }),
    [length, openings],
  )

  const baseboards = moldingSegments(interiorLength, 0.05, openings)
  const rails = moldingSegments(interiorLength, ROOM.wainscotHeight, openings)

  return (
    <group position={spec.position} rotation={[0, spec.rotationY, 0]}>
      <mesh geometry={lower} material={M.wallSage} receiveShadow castShadow />
      <mesh geometry={upper} material={M.wallCream} receiveShadow castShadow />

      {/* Plinthes */}
      {baseboards.map(([x0, x1]) => (
        <mesh key={`b${x0}`} position={[(x0 + x1) / 2, 0.055, 0.012]} material={M.trim} receiveShadow>
          <boxGeometry args={[x1 - x0, 0.11, 0.024]} />
        </mesh>
      ))}

      {/* Cimaise : fine moulure entre soubassement et partie haute */}
      {rails.map(([x0, x1]) => (
        <mesh key={`r${x0}`} position={[(x0 + x1) / 2, ROOM.wainscotHeight, 0.016]} material={M.trim} castShadow receiveShadow>
          <boxGeometry args={[x1 - x0, 0.045, 0.032]} />
        </mesh>
      ))}
    </group>
  )
}

/** Poutres apparentes : rythment le plafond et réchauffent la pièce. */
function CeilingBeams() {
  const M = materials()
  const beamsX = [-2.25, 0.0, 1.95]
  return (
    <group>
      {beamsX.map((x) => (
        <mesh key={x} position={[x, ROOM.height - 0.11, 0]} material={M.woodMid}>
          <boxGeometry args={[0.18, 0.22, ROOM.depth]} />
        </mesh>
      ))}
    </group>
  )
}

export function Architecture() {
  const M = materials()
  return (
    <group>
      {/* Sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
      </mesh>

      {/* Plafond (face tournée vers le bas). Le soleil ne l'atteint jamais :
          inutile qu'il reçoive des ombres (évite de l'aliasing). */}
      <mesh position={[0, ROOM.height, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.ceiling}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
      </mesh>
      {/* Dalle extérieure du toit : bloque la lumière du soleil au-dessus de la pièce */}
      <mesh position={[0, ROOM.height + 0.13, 0]} material={M.exterior} castShadow>
        <boxGeometry args={[ROOM.width + T * 2, 0.2, ROOM.depth + T * 2]} />
      </mesh>

      <CeilingBeams />
      {WALLS.map((spec) => (
        <Wall key={spec.name} spec={spec} />
      ))}
    </group>
  )
}
