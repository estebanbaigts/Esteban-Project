import { useMemo } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { materials } from '@/materials/library'
import { palette } from '@/theme/palette'

/**
 * Lampes de la chambre. Chacune embarque sa propre PointLight (sans ombres
 * pour garder de bonnes performances) : déplacer une lampe déplace sa lumière.
 */

interface LampProps {
  position?: Vec3
  rotationY?: number
  /** Intensité de la lumière émise (candela). */
  intensity?: number
  /**
   * Émet une vraie lumière (PointLight). Chaque lumière coûte à chaque pixel
   * de la scène : on en garde peu, les autres lampes brillent grâce à leur
   * matériau émissif et au bloom.
   */
  emitLight?: boolean
}

/** Abat-jour conique ouvert (tronc de cône creux). */
function Shade({ top, bottom, height, material }: { top: number; bottom: number; height: number; material: THREE.Material }) {
  return (
    <mesh material={material} castShadow>
      <cylinderGeometry args={[top, bottom, height, 28, 1, true]} />
    </mesh>
  )
}

/** Tige cylindrique tendue entre deux points (bras de lampe). */
function Rod({ from, to, radius, material }: { from: THREE.Vector3; to: THREE.Vector3; radius: number; material: THREE.Material }) {
  const { position, quaternion, length } = useMemo(() => {
    const dir = to.clone().sub(from)
    return {
      position: from.clone().lerp(to, 0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [from, to])
  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow>
      <cylinderGeometry args={[radius, radius, length, 8]} />
    </mesh>
  )
}

/**
 * Lampe d'architecte, décrite par ses articulations : socle → coude → tête.
 * La tête est orientée vers le point du bureau qu'elle éclaire (+x local).
 */
const DESK_LAMP = {
  base: new THREE.Vector3(0, 0.03, 0),
  elbow: new THREE.Vector3(-0.06, 0.4, -0.04),
  head: new THREE.Vector3(0.26, 0.5, 0.02),
  target: new THREE.Vector3(0.42, 0, 0.12),
}

export function DeskLamp({ position, rotationY = 0, intensity = 2.2 }: LampProps) {
  const M = materials()
  const { base, elbow, head, target } = DESK_LAMP
  // Orientation de la tête : son axe -y pointe vers la cible.
  const headQuat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), target.clone().sub(head).normalize()),
    [head, target],
  )
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.012, 0]} material={M.plasticOrange} castShadow>
        <cylinderGeometry args={[0.075, 0.085, 0.024, 24]} />
      </mesh>
      <Rod from={base} to={elbow} radius={0.011} material={M.plasticOrange} />
      <Rod from={elbow} to={head} radius={0.01} material={M.plasticOrange} />
      {[base, elbow].map((p, i) => (
        <mesh key={i} position={p} material={M.metalDark}>
          <sphereGeometry args={[0.018, 12, 12]} />
        </mesh>
      ))}
      <group position={head} quaternion={headQuat}>
        <mesh position={[0, -0.04, 0]} material={M.plasticOrange} castShadow>
          <cylinderGeometry args={[0.03, 0.075, 0.1, 24, 1, true]} />
        </mesh>
        <mesh position={[0, -0.065, 0]} material={M.bulb}>
          <sphereGeometry args={[0.025, 12, 12]} />
        </mesh>
      </group>
      <pointLight position={head.clone().lerp(target, 0.15).toArray()} color={palette.lampGlow} intensity={intensity} distance={2.5} decay={2} />
    </group>
  )
}

/** Lampe de chevet : pied en céramique, abat-jour en tissu lumineux. */
export function BedsideLamp({ position, rotationY = 0, intensity = 1.6, emitLight = true }: LampProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.1, 0]} material={M.ceramicGreen} castShadow>
        <sphereGeometry args={[0.09, 24, 18]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={M.brass}>
        <cylinderGeometry args={[0.008, 0.008, 0.12, 8]} />
      </mesh>
      <group position={[0, 0.34, 0]}>
        <Shade top={0.09} bottom={0.14} height={0.17} material={M.lampShade} />
      </group>
      {emitLight && <pointLight position={[0, 0.3, 0]} color={palette.lampGlow} intensity={intensity} distance={3.2} decay={2} />}
    </group>
  )
}

/** Lampadaire trépied en bois avec grand abat-jour. */
export function FloorLamp({ position, rotationY = 0, intensity = 2.2 }: LampProps) {
  const M = materials()
  const legHeight = 1.25
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0, legHeight / 2, 0.11]} rotation={[-0.18, 0, 0]} material={M.woodMid} castShadow>
              <cylinderGeometry args={[0.014, 0.018, legHeight, 8]} />
            </mesh>
          </group>
        )
      })}
      <mesh position={[0, legHeight + 0.15, 0]} material={M.brass}>
        <cylinderGeometry args={[0.01, 0.01, 0.3, 8]} />
      </mesh>
      <group position={[0, legHeight + 0.32, 0]}>
        <Shade top={0.16} bottom={0.24} height={0.28} material={M.lampShade} />
      </group>
      <pointLight position={[0, legHeight + 0.25, 0]} color={palette.lampGlow} intensity={intensity} distance={4.5} decay={2} />
    </group>
  )
}

const LANTERN_RADIUS = 0.2

/** Suspension « lanterne en papier » au plafond. */
export function PaperLantern({ position, intensity = 2.5, cord = 0.55 }: LampProps & { cord?: number }) {
  const M = materials()
  // Sphère légèrement aplatie avec nervures horizontales (anneaux).
  return (
    <group position={position}>
      <mesh position={[0, cord / 2, 0]} material={M.ink}>
        <cylinderGeometry args={[0.004, 0.004, cord, 6]} />
      </mesh>
      <mesh scale={[1, 0.92, 1]} material={M.lampShade}>
        <sphereGeometry args={[LANTERN_RADIUS, 32, 24]} />
      </mesh>
      {[-0.12, -0.06, 0, 0.06, 0.12].map((y) => (
        <mesh key={y} position={[0, y * 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.woodLight}>
          <torusGeometry args={[Math.sqrt(LANTERN_RADIUS ** 2 - y ** 2) + 0.002, 0.003, 4, 40]} />
        </mesh>
      ))}
      <pointLight color={palette.lampGlow} intensity={intensity} distance={5} decay={2} />
    </group>
  )
}
