import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { materials } from '@/materials/library'
import { DYNAMIC } from '../StaticBatcher'

/**
 * Les passions d'Esteban, en objets : Japon et Thaïlande, cuisine (sushis,
 * pizza, viennoiserie), sports de glisse, sport automobile et jeux vidéo.
 *
 * Même grammaire que le reste du mobilier : primitives arrondies, couleurs
 * de la palette, pas de logos ni de marques.
 */

interface ObjectProps {
  position?: Vec3
  rotationY?: number
  scale?: number
}

/** Quelques matériaux propres à ces objets, partagés (création paresseuse). */
let cache: ReturnType<typeof createPassionMaterials> | null = null
function createPassionMaterials() {
  const std = (color: string, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
  return {
    rice: std('#fbf7ee', 0.9),
    salmon: std('#f48a5c', 0.6),
    tuna: std('#c9374a', 0.6),
    nori: std('#1f2a22', 0.8),
    crust: std('#e0a35a', 0.85),
    sauce: std('#c8402e', 0.7),
    cheese: std('#ffd77a', 0.6),
    pepperoni: std('#a8322a', 0.6),
    cardboard: std('#c9a274', 0.95),
    pastry: std('#e2a04a', 0.6),
    gold: std('#e0b24f', 0.3, 0.8),
    grey: std('#9aa0a6', 0.8),
    carbon: std('#25262b', 0.4),
    tyre: std('#18181a', 0.8),
    surfboard: std('#f6f1e6', 0.35),
    snowboard: std('#4f7cac', 0.35),
    wake: std('#2e2e33', 0.4),
  }
}
function P() {
  cache ??= createPassionMaterials()
  return cache
}

/* ------------------------------------------------------------------------ */
/* Japon & Thaïlande                                                        */
/* ------------------------------------------------------------------------ */

/** Maneki-neko : le chat porte-bonheur qui agite la patte. */
export function ManekiNeko({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  const paw = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (paw.current) paw.current.rotation.x = -0.3 + Math.sin(clock.elapsedTime * 3) * 0.35
  })
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.045, 0]} scale={[1, 1.1, 0.85]} material={M.paintWhite} castShadow>
        <sphereGeometry args={[0.045, 20, 16]} />
      </mesh>
      <mesh position={[0, 0.115, 0.005]} material={M.paintWhite} castShadow>
        <sphereGeometry args={[0.037, 20, 16]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.022, 0.148, 0]} rotation={[0, 0, -s * 0.3]} material={M.paintWhite}>
          <coneGeometry args={[0.012, 0.025, 8]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`e${s}`} position={[s * 0.014, 0.12, 0.034]} scale={[1, 0.4, 1]} material={M.ink}>
          <sphereGeometry args={[0.005, 8, 6]} />
        </mesh>
      ))}
      {/* Collier rouge + clochette dorée */}
      <mesh position={[0, 0.082, 0.004]} rotation={[Math.PI / 2, 0, 0]} material={M.plasticRed}>
        <torusGeometry args={[0.028, 0.004, 6, 20]} />
      </mesh>
      <mesh position={[0, 0.074, 0.032]} material={P().gold}>
        <sphereGeometry args={[0.008, 10, 8]} />
      </mesh>
      {/* Patte levée qui salue (animée : exclue de la fusion statique) */}
      <group ref={paw} position={[0.032, 0.1, 0.015]} userData={DYNAMIC}>
        <mesh position={[0, 0.03, 0]} material={M.paintWhite}>
          <capsuleGeometry args={[0.011, 0.04, 4, 8]} />
        </mesh>
      </group>
      {/* Pièce d'or (koban) tenue contre le ventre */}
      <mesh position={[-0.02, 0.05, 0.04]} rotation={[0.2, 0, 0.2]} scale={[0.7, 1, 1]} material={P().gold}>
        <cylinderGeometry args={[0.018, 0.018, 0.004, 16]} />
      </mesh>
    </group>
  )
}

/** Daruma : poupée votive ronde et rouge (on peint un œil quand on fait un vœu). */
export function Daruma({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.05, 0]} scale={[1, 1.12, 0.95]} material={M.plasticRed} castShadow>
        <sphereGeometry args={[0.045, 24, 18]} />
      </mesh>
      <mesh position={[0, 0.06, 0.03]} scale={[1, 0.9, 0.5]} material={M.plasticCream}>
        <sphereGeometry args={[0.026, 16, 12]} />
      </mesh>
      {/* Un seul œil peint : le vœu est en cours */}
      <mesh position={[-0.009, 0.064, 0.043]} material={M.ink}>
        <sphereGeometry args={[0.005, 8, 6]} />
      </mesh>
      <mesh position={[0.009, 0.064, 0.043]} material={M.paintWhite}>
        <sphereGeometry args={[0.005, 8, 6]} />
      </mesh>
    </group>
  )
}

/** Tuk-tuk miniature (souvenir de Thaïlande). */
export function TukTuk({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <RoundedBox args={[0.12, 0.04, 0.07]} radius={0.01} position={[0, 0.03, 0]} material={M.plasticBlue} castShadow />
      <RoundedBox args={[0.05, 0.05, 0.06]} radius={0.01} position={[0.05, 0.06, 0]} material={M.plasticBlue} castShadow />
      {/* Toit en toile */}
      <RoundedBox args={[0.11, 0.008, 0.08]} radius={0.003} position={[-0.01, 0.105, 0]} material={M.plasticMustard} />
      {[-1, 1].flatMap((sz) =>
        [-0.05, 0.03].map((x) => (
          <mesh key={`${x}${sz}`} position={[x, 0.07, sz * 0.033]} material={M.metal}>
            <cylinderGeometry args={[0.002, 0.002, 0.07, 4]} />
          </mesh>
        )),
      )}
      {[[-0.035, 0.035], [-0.035, -0.035], [0.065, 0]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.012, z]} rotation={[Math.PI / 2, 0, 0]} material={P().tyre}>
          <cylinderGeometry args={[0.012, 0.012, 0.008, 12]} />
        </mesh>
      ))}
    </group>
  )
}

/** Éléphant en bois sculpté, autre souvenir thaï. */
export function Elephant({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.06, 0]} scale={[1.3, 0.9, 0.9]} material={M.woodDark} castShadow>
        <sphereGeometry args={[0.04, 16, 12]} />
      </mesh>
      <mesh position={[0.055, 0.075, 0]} material={M.woodDark} castShadow>
        <sphereGeometry args={[0.027, 14, 10]} />
      </mesh>
      {/* Trompe levée (porte-bonheur) */}
      <mesh position={[0.082, 0.085, 0]} rotation={[0, 0, -0.5]} material={M.woodDark}>
        <capsuleGeometry args={[0.008, 0.035, 4, 8]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.05, 0.075, s * 0.025]} rotation={[s * 0.4, 0, 0]} scale={[0.4, 1, 1]} material={M.woodMid}>
          <circleGeometry args={[0.022, 12]} />
        </mesh>
      ))}
      {[[-0.03, -0.02], [-0.03, 0.02], [0.03, -0.02], [0.03, 0.02]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.02, z]} material={M.woodDark}>
          <cylinderGeometry args={[0.009, 0.01, 0.04, 8]} />
        </mesh>
      ))}
      {/* Petit tapis de selle brodé */}
      <mesh position={[-0.005, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.plasticRed}>
        <planeGeometry args={[0.04, 0.05]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Cuisine                                                                  */
/* ------------------------------------------------------------------------ */

/** Plateau de sushis : nigiri saumon/thon, makis et baguettes. */
export function SushiBoard({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  const nigiri: [number, 'salmon' | 'tuna'][] = [[-0.08, 'salmon'], [-0.04, 'tuna'], [0, 'salmon']]
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Planche geta */}
      <RoundedBox args={[0.26, 0.015, 0.12]} radius={0.004} position={[0, 0.022, 0]} material={M.woodLight} castShadow receiveShadow />
      {[-0.09, 0.09].map((x) => (
        <mesh key={x} position={[x, 0.007, 0]} material={M.woodMid}>
          <boxGeometry args={[0.02, 0.014, 0.11]} />
        </mesh>
      ))}
      {nigiri.map(([x, fish]) => (
        <group key={x} position={[x, 0.03, -0.015]}>
          <mesh position={[0, 0.008, 0]} scale={[1, 0.6, 0.55]} material={P().rice}>
            <capsuleGeometry args={[0.011, 0.018, 4, 8]} />
          </mesh>
          <mesh position={[0, 0.018, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.35, 1, 0.75]} material={P()[fish]}>
            <capsuleGeometry args={[0.013, 0.02, 4, 8]} />
          </mesh>
        </group>
      ))}
      {[0.05, 0.08].map((x) => (
        <group key={x} position={[x, 0.044, -0.015]}>
          <mesh material={P().nori}>
            <cylinderGeometry args={[0.014, 0.014, 0.02, 14]} />
          </mesh>
          <mesh position={[0, 0.0105, 0]} rotation={[-Math.PI / 2, 0, 0]} material={P().rice}>
            <circleGeometry args={[0.011, 12]} />
          </mesh>
          <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]} material={P().salmon}>
            <circleGeometry args={[0.004, 8]} />
          </mesh>
        </group>
      ))}
      {/* Baguettes */}
      {[-0.006, 0.006].map((z) => (
        <mesh key={z} position={[0.01, 0.034, 0.04 + z]} rotation={[0, 0.05, Math.PI / 2]} material={M.woodDark}>
          <cylinderGeometry args={[0.0025, 0.0035, 0.21, 6]} />
        </mesh>
      ))}
    </group>
  )
}

/** Boîte à pizza ouverte, une part déjà mangée. */
export function PizzaBox({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const pizza = useMemo(() => {
    // Disque privé d'une part (CircleGeometry avec un angle de 5/6 de tour).
    return new THREE.CylinderGeometry(0.15, 0.15, 0.012, 40, 1, false, 0, Math.PI * 2 * (5 / 6))
  }, [])
  const toppings = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 * (5 / 6) + 0.2
        const r = i % 2 ? 0.09 : 0.05
        return [Math.sin(a) * r, Math.cos(a) * r] as [number, number]
      }),
    [],
  )
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Fond de boîte */}
      <mesh position={[0, 0.02, 0]} material={P().cardboard} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.04, 0.34]} />
      </mesh>
      {/* Couvercle ouvert à la verticale */}
      <mesh position={[0, 0.19, -0.17]} rotation={[-0.15, 0, 0]} material={P().cardboard} castShadow>
        <boxGeometry args={[0.34, 0.34, 0.008]} />
      </mesh>
      <group position={[0, 0.045, 0]}>
        <mesh geometry={pizza} material={P().crust} castShadow />
        <mesh position={[0, 0.007, 0]} scale={[0.88, 1, 0.88]} geometry={pizza} material={P().sauce} />
        <mesh position={[0, 0.009, 0]} scale={[0.82, 1, 0.82]} geometry={pizza} material={P().cheese} />
        {toppings.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.016, z]} material={P().pepperoni}>
            <cylinderGeometry args={[0.014, 0.014, 0.004, 12]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Croissant sur sa petite assiette. */
export function Croissant({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.005, 0]} material={M.ceramicCream} receiveShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.01, 24]} />
      </mesh>
      {/* Croissant : tore partiel épais, segmenté par des « bourrelets » */}
      <mesh position={[0, 0.025, 0]} rotation={[Math.PI / 2, 0, 0.6]} material={P().pastry} castShadow>
        <torusGeometry args={[0.03, 0.017, 10, 18, Math.PI * 1.25]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Glisse                                                                   */
/* ------------------------------------------------------------------------ */

/**
 * Planche générique (surf, snow, wake) : capsule très aplatie + bande
 * décorative. Repère : posée à plat contre un mur, longueur le long de x.
 */
function Board({ length, width, material, stripe }: { length: number; width: number; material: THREE.Material; stripe: THREE.Material }) {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.12]} material={material} castShadow>
        <capsuleGeometry args={[width / 2, length - width, 6, 20]} />
      </mesh>
      <mesh position={[0, 0, width * 0.065]} material={stripe}>
        <planeGeometry args={[length * 0.7, width * 0.14]} />
      </mesh>
    </group>
  )
}

/** Silhouette de surf : nez effilé à droite (+x), tail arrondi à gauche. */
function useSurfGeometry(length: number, width: number) {
  return useMemo(() => {
    const L = length / 2
    const W = width / 2
    const s = new THREE.Shape()
    s.moveTo(L, 0)
    s.bezierCurveTo(L * 0.6, W * 0.9, -L * 0.3, W * 1.05, -L * 0.85, W * 0.8)
    s.quadraticCurveTo(-L, W * 0.6, -L, 0)
    s.quadraticCurveTo(-L, -W * 0.6, -L * 0.85, -W * 0.8)
    s.bezierCurveTo(-L * 0.3, -W * 1.05, L * 0.6, -W * 0.9, L, 0)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 24 })
    g.translate(0, 0, -0.015)
    return g
  }, [length, width])
}

/** Planche de surf accrochée à l'horizontale sur deux supports. */
export function Surfboard({ position, rotationY = 0 }: ObjectProps) {
  const M = materials()
  const board = useSurfGeometry(1.9, 0.5)
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, 0, 0.04]}>
        <mesh geometry={board} material={P().surfboard} castShadow />
        {/* Liseré central (stringer) + bande colorée */}
        <mesh position={[0, 0, 0.032]} material={M.woodMid}>
          <planeGeometry args={[1.7, 0.008]} />
        </mesh>
        <mesh position={[0.25, 0, 0.033]} material={M.plasticOrange}>
          <planeGeometry args={[0.08, 0.42]} />
        </mesh>
        {/* Dérive */}
        <mesh position={[-0.82, 0, 0.04]} rotation={[0, 0, 0]} material={M.plasticNavy}>
          <boxGeometry args={[0.1, 0.01, 0.06]} />
        </mesh>
      </group>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, -0.2, 0.03]} material={M.woodDark}>
          <boxGeometry args={[0.05, 0.04, 0.06]} />
        </mesh>
      ))}
    </group>
  )
}

/** Snowboard accroché à la verticale. */
export function Snowboard({ position, rotationY = 0 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, 0, 0.03]} rotation={[0, 0, Math.PI / 2]}>
        <Board length={1.45} width={0.27} material={P().snowboard} stripe={M.plasticMustard} />
        {/* Fixations */}
        {[-0.25, 0.25].map((x) => (
          <RoundedBox key={x} args={[0.07, 0.2, 0.05]} radius={0.015} position={[x, 0, 0.035]} material={M.plasticDark} />
        ))}
      </group>
    </group>
  )
}

/** Wakeboard à l'horizontale, chaussons orange. */
export function Wakeboard({ position, rotationY = 0 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, 0, 0.03]}>
        <Board length={1.38} width={0.42} material={P().wake} stripe={M.plasticGreen} />
        {[-0.28, 0.28].map((x) => (
          <RoundedBox key={x} args={[0.12, 0.26, 0.08]} radius={0.03} position={[x, 0, 0.05]} material={M.plasticOrange} />
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Sport automobile                                                         */
/* ------------------------------------------------------------------------ */

/** Maquette de monoplace de F1 (livrée générique rouge et blanche). */
export function F1Model({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Coque : nez effilé + pontons */}
      <mesh position={[0.03, 0.025, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.6, 1, 1]} material={M.plasticRed} castShadow>
        <capsuleGeometry args={[0.016, 0.17, 6, 12]} />
      </mesh>
      <RoundedBox args={[0.11, 0.025, 0.08]} radius={0.01} position={[-0.03, 0.022, 0]} material={M.plasticRed} castShadow />
      <RoundedBox args={[0.05, 0.03, 0.03]} radius={0.01} position={[-0.04, 0.045, 0]} material={M.paintWhite} />
      {/* Halo + casque du pilote */}
      <mesh position={[-0.005, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]} material={P().carbon}>
        <torusGeometry args={[0.016, 0.003, 6, 16, Math.PI]} />
      </mesh>
      <mesh position={[-0.005, 0.043, 0]} material={M.plasticMustard}>
        <sphereGeometry args={[0.009, 10, 8]} />
      </mesh>
      {/* Ailerons avant et arrière */}
      <mesh position={[0.14, 0.01, 0]} material={P().carbon}>
        <boxGeometry args={[0.03, 0.004, 0.11]} />
      </mesh>
      <mesh position={[-0.11, 0.06, 0]} material={P().carbon}>
        <boxGeometry args={[0.025, 0.004, 0.09]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-0.11, 0.045, s * 0.044]} material={M.plasticRed}>
          <boxGeometry args={[0.03, 0.035, 0.003]} />
        </mesh>
      ))}
      {/* Pneus larges */}
      {[[0.08, 1], [0.08, -1], [-0.07, 1], [-0.07, -1]].map(([x, s]) => (
        <mesh key={`${x}${s}`} position={[x, 0.018, s * 0.05]} rotation={[Math.PI / 2, 0, 0]} material={P().tyre} castShadow>
          <cylinderGeometry args={[0.018, 0.018, x < 0 ? 0.024 : 0.018, 16]} />
        </mesh>
      ))}
    </group>
  )
}

/** Casque de course intégral avec visière fumée. */
export function RacingHelmet({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.12, 0]} scale={[1, 1.05, 1.12]} material={M.paintWhite} castShadow>
        <sphereGeometry args={[0.12, 32, 24]} />
      </mesh>
      {/* Bandes de couleur */}
      <mesh position={[0, 0.12, 0]} scale={[1.01, 1.06, 1.13]} rotation={[0, 0, 0]} material={M.plasticRed}>
        <sphereGeometry args={[0.12, 32, 8, 1.35, 0.45]} />
      </mesh>
      {/* Visière */}
      <mesh position={[0, 0.13, 0.06]} scale={[0.9, 0.42, 0.75]} material={P().carbon}>
        <sphereGeometry args={[0.12, 24, 12, -Math.PI / 2.2, Math.PI / 1.1, Math.PI / 3, Math.PI / 3]} />
      </mesh>
      {/* Mentonnière / base */}
      <mesh position={[0, 0.02, 0]} material={M.plasticDark}>
        <cylinderGeometry args={[0.1, 0.11, 0.03, 24]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Jeux vidéo                                                               */
/* ------------------------------------------------------------------------ */

/** Console portable rétro (écran allumé sur un petit jeu). */
export function HandheldConsole({ position, rotationY = 0, scale = 1 }: ObjectProps) {
  const M = materials()
  const screen = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#000', emissive: '#9bd46a', emissiveIntensity: 0.9 }),
    [],
  )
  return (
    <group position={position} rotation={[-Math.PI / 2 + 0.05, 0, rotationY]} scale={scale}>
      <RoundedBox args={[0.09, 0.15, 0.022]} radius={0.01} material={M.plasticCream} castShadow />
      <mesh position={[0, 0.03, 0.012]} material={screen}>
        <planeGeometry args={[0.06, 0.05]} />
      </mesh>
      <mesh position={[-0.022, -0.035, 0.012]} material={M.plasticDark}>
        <boxGeometry args={[0.024, 0.008, 0.004]} />
      </mesh>
      <mesh position={[-0.022, -0.035, 0.012]} material={M.plasticDark}>
        <boxGeometry args={[0.008, 0.024, 0.004]} />
      </mesh>
      {[[0.018, -0.03], [0.03, -0.042]].map(([x, y]) => (
        <mesh key={x} position={[x, y, 0.013]} rotation={[Math.PI / 2, 0, 0]} material={M.plasticRed}>
          <cylinderGeometry args={[0.006, 0.006, 0.004, 10]} />
        </mesh>
      ))}
    </group>
  )
}
