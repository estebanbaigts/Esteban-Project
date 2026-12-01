import { useMemo } from 'react'
import { BOUNDS, DOOR, type Vec3 } from '@/config/room'
import { materials } from '@/materials/library'
import { moviePosterTexture, type MovieId } from '@/textures/moviePosters'
import { Frame } from '../props/Frame'

/**
 * Affiches des films préférés, réparties sur les murs encore libres :
 *  - coin horreur (mur ouest, au-dessus du bureau) : The Shining, Paranormal Activity ;
 *  - Rubber entre le bureau et la fenêtre ;
 *  - Las Vegas Parano sur le mur est, près de la porte ;
 *  - Le Daim dans l'espace software ;
 *  - Cars en format paysage au-dessus de la porte.
 */

interface Placement {
  id: MovieId
  position: Vec3
  rotationY: number
  size: [number, number]
  tilt?: number
}

const PORTRAIT: [number, number] = [0.44, 0.62]

const PLACEMENTS: Placement[] = [
  { id: 'shining', position: [BOUNDS.minX, 1.62, -2.55], rotationY: Math.PI / 2, size: PORTRAIT, tilt: 0.015 },
  { id: 'paranormal', position: [BOUNDS.minX, 1.62, -1.85], rotationY: Math.PI / 2, size: PORTRAIT, tilt: -0.01 },
  { id: 'rubber', position: [-0.55, 1.78, BOUNDS.minZ], rotationY: 0, size: PORTRAIT },
  { id: 'vegas', position: [BOUNDS.maxX, 1.62, 1.62], rotationY: -Math.PI / 2, size: PORTRAIT, tilt: 0.012 },
  { id: 'daim', position: [-3.08, 1.62, BOUNDS.maxZ], rotationY: Math.PI, size: PORTRAIT, tilt: -0.015 },
  { id: 'cars', position: [DOOR.centerX, DOOR.height + 0.4, BOUNDS.maxZ], rotationY: Math.PI, size: [0.92, 0.46] },
]

export function MoviePosters() {
  const M = materials()
  const textures = useMemo(() => Object.fromEntries(PLACEMENTS.map((p) => [p.id, moviePosterTexture(p.id)])), [])

  return (
    <>
      {PLACEMENTS.map(({ id, position, rotationY, size, tilt }) => (
        <Frame key={id} position={position} rotationY={rotationY} size={size} texture={textures[id]} border={0.02} tilt={tilt} frameMaterial={M.plasticBlack} />
      ))}
    </>
  )
}
