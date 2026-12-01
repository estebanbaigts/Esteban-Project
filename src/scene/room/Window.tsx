import { useMemo } from 'react'
import * as THREE from 'three'
import { BOUNDS, ROOM, WINDOW } from '@/config/room'
import { materials } from '@/materials/library'

/**
 * Fenêtre du mur nord : ébrasement en bois, croisillons, vitrage, large
 * rebord intérieur (où l'on pose des plantes), tringle et rideaux ondulés.
 */

const W = WINDOW.width
const H = WINDOW.topY - WINDOW.sillY
const CY = WINDOW.sillY + H / 2
const DEPTH = ROOM.wallThickness
/** Hauteur de la tringle et longueur des rideaux (qui effleurent le sol). */
const ROD_Y = ROOM.height - 0.32
const CURTAIN_H = ROD_Y - 0.03

/** Rideau : un plan dont les sommets ondulent pour simuler les plis. */
function useCurtainGeometry(width: number, height: number) {
  return useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 36, 8)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      // Plis réguliers + léger évasement vers le bas (rideau resserré en haut).
      const flare = 0.6 + 0.4 * (1 - (y + height / 2) / height)
      pos.setZ(i, Math.sin((x / width) * Math.PI * 9) * 0.035 * flare)
    }
    g.computeVertexNormals()
    return g
  }, [width, height])
}

export function Window() {
  const M = materials()
  const curtain = useCurtainGeometry(0.5, CURTAIN_H)
  const frame = 0.07 // largeur des montants

  return (
    <group position={[WINDOW.centerX, 0, BOUNDS.minZ]}>
      {/* --- Ébrasement (habillage bois de l'épaisseur du mur) --- */}
      <mesh position={[0, WINDOW.topY - 0.02, -DEPTH / 2]} material={M.woodLight} castShadow>
        <boxGeometry args={[W, 0.04, DEPTH]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[(side * (W - 0.04)) / 2, CY, -DEPTH / 2]} material={M.woodLight} castShadow>
          <boxGeometry args={[0.04, H, DEPTH]} />
        </mesh>
      ))}

      {/* --- Châssis : cadre + croisillons, au milieu de l'épaisseur --- */}
      <group position={[0, CY, -DEPTH * 0.6]}>
        {[-1, 1].map((s) => (
          <mesh key={`v${s}`} position={[(s * (W - frame)) / 2, 0, 0]} material={M.paintWhite} castShadow>
            <boxGeometry args={[frame, H, 0.05]} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={`h${s}`} position={[0, (s * (H - frame)) / 2, 0]} material={M.paintWhite} castShadow>
            <boxGeometry args={[W, frame, 0.05]} />
          </mesh>
        ))}
        {/* Croisillons : 1 montant central + 1 traverse au tiers haut */}
        <mesh material={M.paintWhite} castShadow>
          <boxGeometry args={[0.045, H, 0.04]} />
        </mesh>
        <mesh position={[0, H * 0.18, 0]} material={M.paintWhite} castShadow>
          <boxGeometry args={[W, 0.045, 0.04]} />
        </mesh>
        <mesh material={M.glass}>
          <planeGeometry args={[W - frame, H - frame]} />
        </mesh>
      </group>

      {/* --- Rebord intérieur (tablette) --- */}
      <mesh position={[0, WINDOW.sillY - 0.02, 0.06]} material={M.woodMid} castShadow receiveShadow>
        <boxGeometry args={[W + 0.24, 0.045, DEPTH + 0.14]} />
      </mesh>

      {/* --- Encadrement intérieur (chambranle) --- */}
      <mesh position={[0, WINDOW.topY + 0.045, 0.01]} material={M.trim} castShadow>
        <boxGeometry args={[W + 0.2, 0.09, 0.025]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`c${s}`} position={[(s * (W + 0.11)) / 2, CY, 0.01]} material={M.trim} castShadow>
          <boxGeometry args={[0.09, H, 0.025]} />
        </mesh>
      ))}

      {/* --- Tringle + rideaux --- */}
      <mesh position={[0, ROD_Y, 0.12]} rotation={[0, 0, Math.PI / 2]} material={M.brass}>
        <cylinderGeometry args={[0.014, 0.014, W + 0.9, 10]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`k${s}`} position={[(s * (W + 0.9)) / 2, ROD_Y, 0.12]} material={M.brass}>
          <sphereGeometry args={[0.03, 12, 12]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh
          key={`curtain${s}`}
          geometry={curtain}
          position={[s * (W / 2 + 0.2), 0.02 + CURTAIN_H / 2, 0.13]}
          material={M.fabricBurnt}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  )
}
