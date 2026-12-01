import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { materials } from '@/materials/library'
import { palette } from '@/theme/palette'

/**
 * Petits objets du quotidien qui donnent vie à la chambre : mug, guirlande,
 * horloge, platine vinyle, appareil photo, lampe à lave, skateboard…
 */

interface DecorProps {
  position?: Vec3
  rotationY?: number
  scale?: number
}

/** Mug en céramique avec anse. */
export function Mug({ position, rotationY = 0, color = 'ceramicCream' }: DecorProps & { color?: 'ceramicCream' | 'ceramicGreen' | 'ceramicBlue' }) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.045, 0]} material={M[color]} castShadow>
        <cylinderGeometry args={[0.035, 0.032, 0.09, 24]} />
      </mesh>
      <mesh position={[0.04, 0.047, 0]} material={M[color]}>
        <torusGeometry args={[0.022, 0.007, 8, 16]} />
      </mesh>
      {/* Café */}
      <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.woodDeep}>
        <circleGeometry args={[0.031, 20]} />
      </mesh>
    </group>
  )
}

/**
 * Guirlande lumineuse suspendue entre deux points : le fil suit une chaînette
 * (courbe qui pend) et les ampoules sont instanciées le long de la courbe.
 */
export function FairyLights({
  from,
  to,
  sag = 0.18,
  count = 24,
  lightOffset = [0, 0, 0],
}: {
  from: Vec3
  to: Vec3
  sag?: number
  count?: number
  /** Décalage de la lumière d'ambiance (pour l'éloigner du mur et éviter un point chaud). */
  lightOffset?: Vec3
}) {
  const M = materials()
  const bulbs = useRef<THREE.InstancedMesh>(null)

  const { curve, tube } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const mid = a.clone().lerp(b, 0.5)
    mid.y -= sag
    const c = new THREE.QuadraticBezierCurve3(a, mid, b)
    return { curve: c, tube: new THREE.TubeGeometry(c, 48, 0.003, 4) }
  }, [from, to, sag])

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    const tints = ['#ffd08a', '#ffb36b', '#fff0c0']
    for (let i = 0; i < count; i++) {
      dummy.position.copy(curve.getPoint((i + 0.5) / count))
      dummy.position.y -= 0.018
      dummy.updateMatrix()
      bulbs.current!.setMatrixAt(i, dummy.matrix)
      // Couleurs > 1 : les ampoules « brûlent » et déclenchent le bloom.
      bulbs.current!.setColorAt(i, color.set(tints[i % tints.length]).multiplyScalar(4))
    }
    bulbs.current!.instanceMatrix.needsUpdate = true
    if (bulbs.current!.instanceColor) bulbs.current!.instanceColor.needsUpdate = true
  }, [curve, count])

  const mid = curve.getPoint(0.5)
  return (
    <group>
      <mesh geometry={tube} material={M.ink} />
      <instancedMesh ref={bulbs} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.016, 10, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* Une lumière douce au centre suffit à suggérer l'éclairage de la guirlande */}
      <pointLight position={[mid.x + lightOffset[0], mid.y - 0.15, mid.z + lightOffset[2]]} color="#ffbe7a" intensity={0.5} distance={2.5} decay={2} />
    </group>
  )
}

/** Horloge murale ; les aiguilles indiquent l'heure réelle du visiteur. */
export function WallClock({ position, rotationY = 0, scale = 1 }: DecorProps) {
  const M = materials()
  const hour = useRef<THREE.Mesh>(null)
  const minute = useRef<THREE.Mesh>(null)

  useFrame(() => {
    const now = new Date()
    const m = now.getMinutes() + now.getSeconds() / 60
    const h = (now.getHours() % 12) + m / 60
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2
  })

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]} material={M.plasticMustard} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.04, 40]} />
      </mesh>
      <mesh position={[0, 0, 0.041]} material={M.paintWhite}>
        <circleGeometry args={[0.145, 40]} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(a) * 0.12, Math.cos(a) * 0.12, 0.043]} material={M.ink}>
            <circleGeometry args={[i % 3 === 0 ? 0.009 : 0.005, 10]} />
          </mesh>
        )
      })}
      <mesh ref={hour} position={[0, 0, 0.046]} material={M.ink}>
        <planeGeometry args={[0.012, 0.16]} />
      </mesh>
      <mesh ref={minute} position={[0, 0, 0.048]} material={M.plasticRed}>
        <planeGeometry args={[0.008, 0.23]} />
      </mesh>
    </group>
  )
}

/** Platine vinyle avec disque qui tourne. */
export function RecordPlayer({ position, rotationY = 0 }: DecorProps) {
  const M = materials()
  const disc = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (disc.current) disc.current.rotation.y -= dt * 3.5 // ~33 tours/min
  })
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.42, 0.09, 0.34]} radius={0.015} position={[0, 0.045, 0]} material={M.woodLight} castShadow receiveShadow />
      <group ref={disc} position={[-0.04, 0.095, 0]}>
        <mesh material={M.plasticBlack}>
          <cylinderGeometry args={[0.15, 0.15, 0.006, 40]} />
        </mesh>
        <mesh position={[0, 0.004, 0]} material={M.plasticOrange}>
          <cylinderGeometry args={[0.05, 0.05, 0.002, 24]} />
        </mesh>
        <mesh position={[0.03, 0.006, 0]} material={M.paintWhite}>
          <boxGeometry args={[0.02, 0.001, 0.008]} />
        </mesh>
      </group>
      {/* Bras de lecture */}
      <mesh position={[0.16, 0.11, -0.1]} material={M.metal}>
        <cylinderGeometry args={[0.015, 0.015, 0.03, 12]} />
      </mesh>
      <mesh position={[0.1, 0.12, -0.02]} rotation={[0, 0.6, Math.PI / 2]} material={M.metal}>
        <cylinderGeometry args={[0.004, 0.004, 0.2, 6]} />
      </mesh>
    </group>
  )
}

/** Appareil photo argentique (clin d'œil à l'espace photographie). */
export function VintageCamera({ position, rotationY = 0, scale = 1 }: DecorProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <RoundedBox args={[0.14, 0.085, 0.05]} radius={0.01} position={[0, 0.0425, 0]} material={M.plasticBlack} castShadow />
      <RoundedBox args={[0.142, 0.03, 0.052]} radius={0.008} position={[0, 0.075, 0]} material={M.metal} />
      <mesh position={[0, 0.04, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={M.metalDark}>
        <cylinderGeometry args={[0.026, 0.028, 0.04, 24]} />
      </mesh>
      <mesh position={[0, 0.04, 0.061]} material={M.glass}>
        <circleGeometry args={[0.02, 20]} />
      </mesh>
      <mesh position={[0.045, 0.095, 0]} material={M.metal}>
        <cylinderGeometry args={[0.01, 0.01, 0.012, 12]} />
      </mesh>
    </group>
  )
}

/** Réveil rond à deux cloches. */
export function AlarmClock({ position, rotationY = 0 }: DecorProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.plasticRed} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.035, 24]} />
      </mesh>
      <mesh position={[0, 0.055, 0.0185]} material={M.paintWhite}>
        <circleGeometry args={[0.036, 24]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.028, 0.1, 0]} material={M.brass}>
          <sphereGeometry args={[0.014, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`f${s}`} position={[s * 0.025, 0.008, 0]} material={M.brass}>
          <sphereGeometry args={[0.008, 8, 8]} />
        </mesh>
      ))}
    </group>
  )
}

/** Lampe à lave : bulles de cire qui montent et descendent lentement. */
export function LavaLamp({ position, rotationY = 0 }: DecorProps) {
  const M = materials()
  const blobs = useRef<THREE.Group>(null)
  const wax = useMemo(
    () => new THREE.MeshStandardMaterial({ color: palette.orange, emissive: palette.burnt, emissiveIntensity: 1.6, roughness: 0.4 }),
    [],
  )
  const glassBody = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ff8fb0', transparent: true, opacity: 0.35, roughness: 0.1, emissive: '#ff6a7a', emissiveIntensity: 0.4 }),
    [],
  )

  useFrame(({ clock }) => {
    blobs.current?.children.forEach((blob, i) => {
      const t = clock.elapsedTime * 0.35 + i * 2.1
      blob.position.y = 0.1 + (Math.sin(t) * 0.5 + 0.5) * 0.14
      blob.scale.setScalar(0.8 + Math.sin(t * 1.7) * 0.2)
    })
  })

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.04, 0]} material={M.metal} castShadow>
        <cylinderGeometry args={[0.035, 0.055, 0.08, 20]} />
      </mesh>
      <mesh position={[0, 0.17, 0]} material={glassBody}>
        <cylinderGeometry args={[0.025, 0.042, 0.18, 20]} />
      </mesh>
      <group ref={blobs}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.006 - 0.006, 0.1, 0]} material={wax}>
            <sphereGeometry args={[0.014, 12, 10]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0.28, 0]} material={M.metal}>
        <cylinderGeometry args={[0.012, 0.025, 0.04, 20]} />
      </mesh>
      <pointLight position={[0, 0.18, 0.05]} color="#ff7a6a" intensity={0.35} distance={1} decay={2} />
    </group>
  )
}

/** Skateboard accroché au mur (plateau, trucks, roues). */
export function WallSkateboard({ position, rotationY = 0, scale = 1 }: DecorProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Plateau : capsule aplatie pour obtenir les deux bouts arrondis */}
      <mesh position={[0, 0, 0.03]} scale={[1, 1, 0.14]} material={M.plasticNavy} castShadow>
        <capsuleGeometry args={[0.1, 0.6, 6, 16]} />
      </mesh>
      <mesh position={[0, 0, 0.046]} material={M.plasticMustard}>
        <planeGeometry args={[0.12, 0.42]} />
      </mesh>
      {[-0.26, 0.26].map((y) => (
        <group key={y} position={[0, y, 0.01]}>
          <mesh material={M.metal}>
            <boxGeometry args={[0.16, 0.025, 0.02]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.085, 0, -0.005]} rotation={[0, 0, Math.PI / 2]} material={M.plasticCream}>
              <cylinderGeometry args={[0.028, 0.028, 0.03, 16]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Supports muraux */}
      {[-0.15, 0.15].map((y) => (
        <mesh key={`h${y}`} position={[0.115, y, 0.02]} material={M.metalDark}>
          <boxGeometry args={[0.02, 0.03, 0.05]} />
        </mesh>
      ))}
    </group>
  )
}

/** Mappemonde sur pied. */
export function Globe({ position, rotationY = 0, scale = 1 }: DecorProps) {
  const M = materials()
  const globe = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (globe.current) globe.current.rotation.y += dt * 0.15
  })
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.01, 0]} material={M.woodDark}>
        <cylinderGeometry args={[0.05, 0.06, 0.02, 20]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} material={M.brass}>
        <cylinderGeometry args={[0.006, 0.006, 0.07, 8]} />
      </mesh>
      <group position={[0, 0.15, 0]} rotation={[0, 0, 0.41]}>
        <mesh ref={globe} material={M.ceramicBlue} castShadow>
          <icosahedronGeometry args={[0.085, 2]} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} material={M.brass}>
          <torusGeometry args={[0.095, 0.004, 6, 32, Math.PI]} />
        </mesh>
      </group>
    </group>
  )
}

/** Manette de jeu posée sur la table basse. */
export function GameController({ position, rotationY = 0 }: DecorProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.14, 0.03, 0.065]} radius={0.014} position={[0, 0.015, 0]} material={M.plasticCream} castShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.06, 0.013, 0.025]} material={M.plasticCream} castShadow>
          <sphereGeometry args={[0.03, 14, 10]} />
        </mesh>
      ))}
      {[palette.red, palette.blue, palette.green, palette.mustard].map((c, i) => (
        <mesh key={c} position={[0.045 + (i % 2) * 0.014, 0.032, -0.006 + Math.floor(i / 2) * 0.014]}>
          <cylinderGeometry args={[0.005, 0.005, 0.006, 10]} />
          <meshStandardMaterial color={c} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[-0.045, 0.031, 0]} material={M.plasticDark}>
        <boxGeometry args={[0.03, 0.004, 0.01]} />
      </mesh>
      <mesh position={[-0.045, 0.031, 0]} material={M.plasticDark}>
        <boxGeometry args={[0.01, 0.004, 0.03]} />
      </mesh>
    </group>
  )
}
