import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { materials } from '@/materials/library'
import { displayFont, paintTexture } from '@/textures/canvas'
import { DYNAMIC, StaticBatcher } from '../StaticBatcher'

/**
 * Gaïa — la chatte siamoise de la maison.
 *
 * Robe majoritairement blanche/crème, « points » siamois marron foncé
 * (masque, oreilles, pattes, queue) et yeux bleus. Assise, elle respire,
 * cligne des yeux, bouge la tête et fouette doucement de la queue.
 *
 * Repère local : elle regarde vers +z, posée sur y = 0.
 */

/** Palette de pelage, propre au chat. */
function useCatMaterials() {
  return useMemo(
    () => ({
      fur: new THREE.MeshStandardMaterial({ color: '#f7f1e8', roughness: 0.95 }),
      cream: new THREE.MeshStandardMaterial({ color: '#ecdcc4', roughness: 0.95 }),
      point: new THREE.MeshStandardMaterial({ color: '#5a3b2a', roughness: 0.9 }),
      dark: new THREE.MeshStandardMaterial({ color: '#2a1c16', roughness: 0.85 }),
      eye: new THREE.MeshStandardMaterial({ color: '#4aa3f0', emissive: '#1f6fd0', emissiveIntensity: 0.6, roughness: 0.15 }),
      pupil: new THREE.MeshStandardMaterial({ color: '#05070a', roughness: 0.2 }),
      nose: new THREE.MeshStandardMaterial({ color: '#b98272', roughness: 0.6 }),
    }),
    [],
  )
}

/** Queue : tube le long d'une courbe qui s'enroule vers l'avant. */
function useTailGeometry() {
  return useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(0.07, 0.0, -0.02),
      new THREE.Vector3(0.12, 0.0, 0.05),
      new THREE.Vector3(0.12, 0.0, 0.13),
      new THREE.Vector3(0.07, 0.01, 0.19),
    ])
    return new THREE.TubeGeometry(curve, 24, 0.017, 8)
  }, [])
}

export function GaiaCat({ position, rotationY = 0, scale = 1 }: { position?: Vec3; rotationY?: number; scale?: number }) {
  const M = materials()
  const C = useCatMaterials()
  const tail = useTailGeometry()

  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const eyes = useRef<THREE.Group>(null)
  const tailRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // Respiration : léger gonflement du torse.
    if (body.current) body.current.scale.set(1, 1 + Math.sin(t * 2.2) * 0.012, 1 + Math.sin(t * 2.2) * 0.02)
    // Regard qui balaie la pièce lentement.
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.35) * 0.45
      head.current.rotation.z = Math.sin(t * 0.21) * 0.06
    }
    // Clignement : les yeux se ferment brièvement toutes les ~4 s.
    if (eyes.current) eyes.current.scale.y = t % 4 < 0.14 ? 0.1 : 1
    // Bout de queue qui fouette.
    if (tailRef.current) tailRef.current.rotation.y = Math.sin(t * 1.3) * 0.12
  })

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale} userData={DYNAMIC}>
      <group ref={body}>
        {/* Les pièces du corps bougent ensemble : on les fusionne entre elles */}
        <StaticBatcher>
          {/* Arrière-train assis + torse redressé */}
          <mesh position={[0, 0.08, -0.04]} scale={[1.1, 0.8, 1.15]} material={C.fur} castShadow receiveShadow>
            <sphereGeometry args={[0.1, 28, 20]} />
          </mesh>
          <mesh position={[0, 0.17, 0.02]} rotation={[0.35, 0, 0]} scale={[0.82, 1.15, 0.78]} material={C.fur} castShadow>
            <sphereGeometry args={[0.09, 28, 20]} />
          </mesh>
          {/* Poitrail crème */}
          <mesh position={[0, 0.16, 0.075]} scale={[0.75, 1, 0.5]} material={C.cream}>
            <sphereGeometry args={[0.065, 20, 16]} />
          </mesh>
          {/* Cuisses */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.075, 0.06, -0.01]} scale={[0.6, 0.75, 1]} material={C.fur} castShadow>
              <sphereGeometry args={[0.075, 20, 16]} />
            </mesh>
          ))}
          {/* Pattes avant blanches aux extrémités foncées */}
          {[-1, 1].map((s) => (
            <group key={`leg${s}`} position={[s * 0.035, 0, 0.08]}>
              <mesh position={[0, 0.07, 0]} material={C.fur} castShadow>
                <capsuleGeometry args={[0.018, 0.1, 6, 12]} />
              </mesh>
              <mesh position={[0, 0.014, 0.008]} scale={[1, 0.7, 1.3]} material={C.point}>
                <sphereGeometry args={[0.02, 12, 10]} />
              </mesh>
            </group>
          ))}
          {/* Pattes arrière posées au sol */}
          {[-1, 1].map((s) => (
            <mesh key={`hind${s}`} position={[s * 0.09, 0.014, 0.05]} scale={[0.8, 0.6, 1.6]} material={C.point}>
              <sphereGeometry args={[0.022, 12, 10]} />
            </mesh>
          ))}
          {/* Collier rouge + médaille */}
          <mesh position={[0, 0.245, 0.03]} rotation={[Math.PI / 2 + 0.35, 0, 0]} material={M.plasticRed}>
            <torusGeometry args={[0.045, 0.007, 8, 24]} />
          </mesh>
          <mesh position={[0, 0.215, 0.078]} rotation={[0.35, 0, 0]} material={M.brass}>
            <cylinderGeometry args={[0.011, 0.011, 0.003, 14]} />
          </mesh>
        </StaticBatcher>
      </group>

      {/* Queue (siamoise : foncée) qui s'enroule autour des pattes */}
      <group ref={tailRef} position={[0.03, 0.015, -0.12]}>
        <mesh geometry={tail} material={C.point} castShadow />
      </group>

      {/* Tête */}
      <group ref={head} position={[0, 0.31, 0.04]}>
        <StaticBatcher>
          <mesh scale={[1.08, 0.95, 1]} material={C.fur} castShadow>
            <sphereGeometry args={[0.065, 32, 24]} />
          </mesh>
          {/* Masque siamois : ellipsoïde foncé sur l'avant du visage */}
          <mesh position={[0, -0.012, 0.03]} scale={[0.85, 0.8, 0.75]} material={C.point}>
            <sphereGeometry args={[0.05, 24, 18]} />
          </mesh>
          {/* Museau un peu plus sombre */}
          <mesh position={[0, -0.025, 0.058]} scale={[1, 0.75, 0.7]} material={C.dark}>
            <sphereGeometry args={[0.024, 16, 12]} />
          </mesh>
          <mesh position={[0, -0.016, 0.075]} rotation={[0.4, 0, 0]} material={C.nose}>
            <coneGeometry args={[0.006, 0.008, 3]} />
          </mesh>
          {/* Yeux bleus en amande, pupilles verticales */}
          <group ref={eyes} userData={DYNAMIC}>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.024, 0.008, 0.062]} rotation={[0, s * 0.35, s * -0.25]}>
                <mesh scale={[1.25, 0.8, 0.5]} material={C.eye}>
                  <sphereGeometry args={[0.012, 16, 12]} />
                </mesh>
                <mesh position={[0, 0, 0.005]} scale={[0.3, 0.8, 0.3]} material={C.pupil}>
                  <sphereGeometry args={[0.01, 10, 8]} />
                </mesh>
                <mesh position={[0.004, 0.004, 0.006]} material={M.paintWhite}>
                  <sphereGeometry args={[0.0022, 6, 6]} />
                </mesh>
              </group>
            ))}
          </group>
          {/* Oreilles foncées, grandes et pointues */}
          {[-1, 1].map((s) => (
            <group key={`ear${s}`} position={[s * 0.04, 0.05, -0.005]} rotation={[-0.1, 0, -s * 0.38]}>
              <mesh scale={[1, 1, 0.55]} material={C.point} castShadow>
                <coneGeometry args={[0.026, 0.06, 4]} />
              </mesh>
            </group>
          ))}
          {/* Moustaches */}
          {[-1, 1].flatMap((s) =>
            [-0.006, 0.004].map((dy) => (
              <mesh key={`w${s}${dy}`} position={[s * 0.045, -0.026 + dy, 0.055]} rotation={[0, 0, Math.PI / 2 + s * dy * 20]} material={M.paintWhite}>
                <cylinderGeometry args={[0.0007, 0.0007, 0.06, 3]} />
              </mesh>
            )),
          )}
        </StaticBatcher>
      </group>
    </group>
  )
}

/** Gamelle de Gaïa sur un petit tapis à son nom. */
export function CatBowl({ position, rotationY = 0 }: { position?: Vec3; rotationY?: number }) {
  const M = materials()
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 1,
        map: paintTexture('gaia-mat', 512, 320, (ctx, w, h) => {
          ctx.fillStyle = '#4f7cac'
          ctx.beginPath()
          ctx.roundRect(0, 0, w, h, 60)
          ctx.fill()
          ctx.fillStyle = '#fbf1e1'
          ctx.font = displayFont(78)
          ctx.textAlign = 'center'
          ctx.fillText('Gaïa', w * 0.62, h * 0.62)
          // Petit poisson.
          ctx.beginPath()
          ctx.ellipse(w * 0.2, h * 0.5, 44, 24, 0, 0, Math.PI * 2)
          ctx.moveTo(w * 0.2 - 40, h * 0.5)
          ctx.lineTo(w * 0.2 - 72, h * 0.5 - 24)
          ctx.lineTo(w * 0.2 - 72, h * 0.5 + 24)
          ctx.fill()
        }),
        transparent: true,
      }),
    [],
  )
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat} receiveShadow>
        <planeGeometry args={[0.46, 0.29]} />
      </mesh>
      <mesh position={[-0.1, 0.03, 0.02]} material={M.ceramicCream} castShadow>
        <cylinderGeometry args={[0.07, 0.055, 0.05, 24]} />
      </mesh>
      <mesh position={[-0.1, 0.05, 0.02]} rotation={[-Math.PI / 2, 0, 0]} material={M.terracotta}>
        <circleGeometry args={[0.058, 20]} />
      </mesh>
    </group>
  )
}
