import { RoundedBox } from '@react-three/drei'
import { BOUNDS, DOOR } from '@/config/room'
import { materials } from '@/materials/library'

/**
 * Porte d'entrée (mur sud) : vantail à quatre panneaux moulurés,
 * chambranle, poignée en laiton. Le repère est retourné (rotation 180°)
 * pour que z+ pointe vers l'intérieur de la pièce.
 */
export function Door() {
  const M = materials()
  const w = DOOR.width - 0.04
  const h = DOOR.height - 0.02
  const panels: [number, number, number, number][] = [
    // [x, y, largeur, hauteur] des panneaux en relief
    [-0.2, 1.48, 0.34, 0.86], [0.2, 1.48, 0.34, 0.86],
    [-0.2, 0.5, 0.34, 0.68], [0.2, 0.5, 0.34, 0.68],
  ]

  return (
    <group position={[DOOR.centerX, 0, BOUNDS.maxZ]} rotation={[0, Math.PI, 0]}>
      {/* Vantail, en retrait dans l'épaisseur du mur */}
      <group position={[0, 0, -0.06]}>
        <mesh position={[0, h / 2 + 0.01, 0]} material={M.woodMid} castShadow receiveShadow>
          <boxGeometry args={[w, h, 0.045]} />
        </mesh>
        {panels.map(([x, y, pw, ph]) => (
          <RoundedBox key={`${x}${y}`} args={[pw, ph, 0.02]} radius={0.008} position={[x, y, 0.025]} material={M.woodDark} castShadow />
        ))}
        {/* Poignée : rosace + béquille */}
        <mesh position={[-0.36, 1.02, 0.035]} rotation={[Math.PI / 2, 0, 0]} material={M.brass}>
          <cylinderGeometry args={[0.03, 0.03, 0.012, 20]} />
        </mesh>
        <mesh position={[-0.3, 1.02, 0.07]} rotation={[0, 0, Math.PI / 2]} material={M.brass} castShadow>
          <capsuleGeometry args={[0.012, 0.1, 4, 8]} />
        </mesh>
      </group>

      {/* Ébrasement + chambranle */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * (DOOR.width + 0.1)) / 2, DOOR.height / 2, 0.012]} material={M.trim} castShadow>
          <boxGeometry args={[0.1, DOOR.height, 0.03]} />
        </mesh>
      ))}
      <mesh position={[0, DOOR.height + 0.05, 0.012]} material={M.trim} castShadow>
        <boxGeometry args={[DOOR.width + 0.2, 0.1, 0.03]} />
      </mesh>
      <mesh position={[0, DOOR.height - 0.005, -0.1]} material={M.woodDark}>
        <boxGeometry args={[DOOR.width, 0.01, 0.2]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`j${s}`} position={[(s * (DOOR.width - 0.01)) / 2, DOOR.height / 2, -0.1]} material={M.woodDark}>
          <boxGeometry args={[0.01, DOOR.height, 0.2]} />
        </mesh>
      ))}

      {/* Interrupteur à côté de la porte */}
      <RoundedBox args={[0.08, 0.08, 0.015]} radius={0.01} position={[DOOR.width / 2 + 0.2, 1.1, 0.01]} material={M.plasticCream} />
    </group>
  )
}
