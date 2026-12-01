import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { materials } from '@/materials/library'
import { DYNAMIC } from '../StaticBatcher'

/**
 * Figurines de collection. Elles sont construites à partir de primitives
 * arrondies (capsules, sphères, cônes) : silhouettes simples et lisibles,
 * comme des jouets en vinyle.
 */

interface FigurineProps {
  position?: Vec3
  rotationY?: number
  scale?: number
}

/** Yeux : deux petites billes noires avec un reflet. */
function Eyes({ y, z, spacing, size = 0.009 }: { y: number; z: number; spacing: number; size?: number }) {
  const M = materials()
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * spacing, y, z]}>
          <mesh material={M.ink}>
            <sphereGeometry args={[size, 10, 10]} />
          </mesh>
          <mesh position={[size * 0.35, size * 0.35, size * 0.7]} material={M.paintWhite}>
            <sphereGeometry args={[size * 0.3, 6, 6]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

/**
 * Yumi — mascotte du logiciel du même nom : petit esprit renard-chat crème
 * aux oreilles orangées, écharpe rouge et queue en flamme. Elle se dandine
 * doucement pour attirer l'œil sur le bureau.
 */
export function YumiFigurine({ position, rotationY = 0, scale = 1 }: FigurineProps) {
  const M = materials()
  const body = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (body.current) body.current.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.06
  })

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Socle */}
      <mesh position={[0, 0.006, 0]} material={M.plasticOrange} castShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.012, 28]} />
      </mesh>
      <group ref={body} position={[0, 0.012, 0]} userData={DYNAMIC}>
        {/* Corps */}
        <mesh position={[0, 0.045, 0]} scale={[1, 0.95, 0.9]} material={M.plasticCream} castShadow>
          <sphereGeometry args={[0.042, 24, 18]} />
        </mesh>
        {/* Écharpe */}
        <mesh position={[0, 0.078, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.plasticRed}>
          <torusGeometry args={[0.03, 0.01, 8, 24]} />
        </mesh>
        <mesh position={[0.02, 0.06, 0.03]} rotation={[0.3, 0, -0.4]} material={M.plasticRed}>
          <boxGeometry args={[0.016, 0.03, 0.008]} />
        </mesh>
        {/* Tête */}
        <mesh position={[0, 0.12, 0]} scale={[1.1, 0.95, 1]} material={M.plasticCream} castShadow>
          <sphereGeometry args={[0.045, 28, 20]} />
        </mesh>
        {/* Oreilles */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.03, 0.16, 0]} rotation={[0, 0, -s * 0.35]}>
            <mesh material={M.plasticCream}>
              <coneGeometry args={[0.018, 0.04, 12]} />
            </mesh>
            <mesh position={[0, 0.008, 0.006]} material={M.plasticOrange}>
              <coneGeometry args={[0.011, 0.026, 12]} />
            </mesh>
          </group>
        ))}
        <Eyes y={0.122} z={0.04} spacing={0.017} />
        {/* Joues */}
        {[-1, 1].map((s) => (
          <mesh key={`c${s}`} position={[s * 0.03, 0.108, 0.036]} material={M.plasticPink}>
            <sphereGeometry args={[0.007, 8, 8]} />
          </mesh>
        ))}
        {/* Queue en flamme */}
        <mesh position={[-0.04, 0.05, -0.03]} rotation={[0.4, 0, 0.9]} material={M.plasticOrange} castShadow>
          <coneGeometry args={[0.018, 0.06, 12]} />
        </mesh>
      </group>
    </group>
  )
}

/** Petit robot rétro bleu avec antenne lumineuse. */
export function RobotFigurine({ position, rotationY = 0, scale = 1 }: FigurineProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.016, 0.018, 0]} material={M.metalDark}>
          <boxGeometry args={[0.018, 0.036, 0.024]} />
        </mesh>
      ))}
      <RoundedBox args={[0.07, 0.06, 0.05]} radius={0.01} position={[0, 0.066, 0]} material={M.plasticBlue} castShadow />
      <RoundedBox args={[0.06, 0.05, 0.05]} radius={0.012} position={[0, 0.124, 0]} material={M.plasticCream} castShadow />
      <mesh position={[0, 0.124, 0.026]} material={M.plasticNavy}>
        <boxGeometry args={[0.044, 0.026, 0.002]} />
      </mesh>
      <Eyes y={0.124} z={0.028} spacing={0.012} size={0.006} />
      <mesh position={[0, 0.162, 0]} material={M.metal}>
        <cylinderGeometry args={[0.002, 0.002, 0.03, 6]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={M.bulb}>
        <sphereGeometry args={[0.007, 8, 8]} />
      </mesh>
    </group>
  )
}

/** Champignon rouge à pois blancs (clin d'œil aux jeux de plateforme). */
export function MushroomFigurine({ position, rotationY = 0, scale = 1 }: FigurineProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.03, 0]} material={M.plasticCream} castShadow>
        <cylinderGeometry args={[0.022, 0.028, 0.06, 16]} />
      </mesh>
      <Eyes y={0.04} z={0.024} spacing={0.009} size={0.005} />
      <mesh position={[0, 0.06, 0]} scale={[1, 0.7, 1]} material={M.plasticRed} castShadow>
        <sphereGeometry args={[0.05, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {[0, 1.3, 2.6, 3.9, 5.2].map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.033, 0.085, Math.sin(a) * 0.033]} material={M.paintWhite}>
          <sphereGeometry args={[0.009, 8, 8]} />
        </mesh>
      ))}
    </group>
  )
}

/** Astronaute miniature avec visière dorée. */
export function AstronautFigurine({ position, rotationY = 0, scale = 1 }: FigurineProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.045, 0]} material={M.paintWhite} castShadow>
        <capsuleGeometry args={[0.026, 0.04, 6, 14]} />
      </mesh>
      <mesh position={[0, 0.112, 0]} material={M.paintWhite} castShadow>
        <sphereGeometry args={[0.03, 20, 16]} />
      </mesh>
      <mesh position={[0, 0.112, 0.016]} scale={[1, 0.75, 0.6]} material={M.brass}>
        <sphereGeometry args={[0.022, 16, 12]} />
      </mesh>
      <RoundedBox args={[0.04, 0.045, 0.02]} radius={0.006} position={[0, 0.055, -0.03]} material={M.plasticOrange} />
    </group>
  )
}

/** Canard en caoutchouc (l'indispensable du « rubber duck debugging »). */
export function RubberDuck({ position, rotationY = 0, scale = 1 }: FigurineProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.025, 0]} scale={[1.2, 0.8, 1]} material={M.plasticMustard} castShadow>
        <sphereGeometry args={[0.032, 20, 14]} />
      </mesh>
      <mesh position={[0.018, 0.058, 0]} material={M.plasticMustard} castShadow>
        <sphereGeometry args={[0.02, 16, 12]} />
      </mesh>
      <mesh position={[0.04, 0.054, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.5]} material={M.plasticOrange}>
        <coneGeometry args={[0.01, 0.02, 10]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.03, 0.064, s * 0.01]} material={M.ink}>
          <sphereGeometry args={[0.003, 6, 6]} />
        </mesh>
      ))}
    </group>
  )
}
