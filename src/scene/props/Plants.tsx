import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { materials } from '@/materials/library'
import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'

/**
 * Plantes stylisées : pot en terre cuite tourné, monstera, sansevieria,
 * cactus, succulente, pothos retombant, ficus lyrata et suspensions.
 *
 * Les feuilles sont des formes 2D (THREE.Shape) légèrement courbées : un
 * rendu « papier découpé » qui colle à la direction artistique.
 */

/* ------------------------------------------------------------------------ */
/* Pot                                                                      */
/* ------------------------------------------------------------------------ */

/** Pot tourné (LatheGeometry) : profil évasé + rebord. */
function usePotGeometry(radius: number, height: number) {
  return useMemo(() => {
    const profile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(radius * 0.72, 0),
      new THREE.Vector2(radius * 0.9, height * 0.82),
      new THREE.Vector2(radius, height * 0.84),
      new THREE.Vector2(radius, height),
      new THREE.Vector2(radius * 0.9, height),
      new THREE.Vector2(radius * 0.86, height * 0.86),
      new THREE.Vector2(0, height * 0.86),
    ]
    return new THREE.LatheGeometry(profile, 28)
  }, [radius, height])
}

interface PotProps {
  radius: number
  height: number
  material?: THREE.Material
}

export function Pot({ radius, height, material }: PotProps) {
  const M = materials()
  const geometry = usePotGeometry(radius, height)
  return (
    <group>
      <mesh geometry={geometry} material={material ?? M.terracotta} castShadow receiveShadow />
      <mesh position={[0, height * 0.87, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.soil}>
        <circleGeometry args={[radius * 0.86, 24]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Feuilles                                                                  */
/* ------------------------------------------------------------------------ */

/** Feuille de monstera : cœur large avec quelques entailles caractéristiques. */
function useMonsteraLeaf() {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(-0.22, 0.02, -0.26, 0.22, -0.16, 0.34)
    // Entailles côté gauche.
    s.lineTo(-0.07, 0.27)
    s.lineTo(-0.13, 0.4)
    s.bezierCurveTo(-0.08, 0.46, -0.02, 0.48, 0, 0.5)
    s.bezierCurveTo(0.02, 0.48, 0.08, 0.46, 0.13, 0.4)
    s.lineTo(0.07, 0.27)
    s.lineTo(0.16, 0.34)
    s.bezierCurveTo(0.26, 0.22, 0.22, 0.02, 0, 0)
    const g = new THREE.ShapeGeometry(s, 10)
    // Courbure : les bords retombent un peu.
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      pos.setZ(i, -x * x * 1.6)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

/** Feuille lancéolée (sansevieria) : longue, pointue, légèrement vrillée. */
function useBladeLeaf(height: number) {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.03, 0)
    s.quadraticCurveTo(-0.05, height * 0.6, 0, height)
    s.quadraticCurveTo(0.05, height * 0.6, 0.03, 0)
    const g = new THREE.ShapeGeometry(s, 8)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      pos.setZ(i, pos.getX(i) * Math.sin(y * 3) * 0.8)
    }
    g.computeVertexNormals()
    return g
  }, [height])
}

/** Petite feuille ovale (pothos). */
function useSmallLeaf() {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(-0.035, 0.01, -0.04, 0.05, 0, 0.075)
    s.bezierCurveTo(0.04, 0.05, 0.035, 0.01, 0, 0)
    return new THREE.ShapeGeometry(s, 6)
  }, [])
}

/* ------------------------------------------------------------------------ */
/* Plantes                                                                   */
/* ------------------------------------------------------------------------ */

interface PlantProps {
  position?: Vec3
  rotationY?: number
  scale?: number
  seed?: number
}

/** Grande monstera en pot : la plante « signature » de la chambre. */
export function Monstera({ position, rotationY = 0, scale = 1, seed = 1 }: PlantProps) {
  const M = materials()
  const leaf = useMonsteraLeaf()
  const stems = useMemo(() => {
    const rng = createRng(seed)
    return Array.from({ length: 9 }, (_, i) => {
      const angle = (i / 9) * Math.PI * 2 + rng.range(-0.3, 0.3)
      const tilt = rng.range(0.35, 0.75)
      const length = rng.range(0.38, 0.7)
      return { angle, tilt, length, leafScale: rng.range(1.2, 1.6), dark: rng.next() > 0.5 }
    })
  }, [seed])

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Pot radius={0.2} height={0.36} />
      {stems.map(({ angle, tilt, length, leafScale, dark }, i) => (
        <group key={i} position={[0, 0.3, 0]} rotation={[0, angle, 0]}>
          <group rotation={[tilt, 0, 0]}>
            <mesh position={[0, length / 2, 0]} material={M.leafDark}>
              <cylinderGeometry args={[0.008, 0.012, length, 5]} />
            </mesh>
            {/* La feuille s'ouvre vers l'extérieur au bout de sa tige (≈ 70° au total) */}
            <mesh
              geometry={leaf}
              position={[0, length, 0]}
              rotation={[1.2 - tilt, 0, 0]}
              scale={leafScale}
              material={dark ? M.leafDark : M.leaf}
              castShadow
            />
          </group>
        </group>
      ))}
    </group>
  )
}

/** Sansevieria : bouquet de feuilles verticales. */
export function SnakePlant({ position, rotationY = 0, scale = 1, seed = 2 }: PlantProps) {
  const M = materials()
  const blade = useBladeLeaf(0.75)
  const leaves = useMemo(() => {
    const rng = createRng(seed)
    return Array.from({ length: 11 }, () => ({
      angle: rng.range(0, Math.PI * 2),
      r: rng.range(0.02, 0.09),
      tilt: rng.range(-0.18, 0.18),
      s: rng.range(0.6, 1.05),
      light: rng.next() > 0.6,
    }))
  }, [seed])

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Pot radius={0.16} height={0.3} material={materials().ceramicCream} />
      {leaves.map(({ angle, r, tilt, s, light }, i) => (
        <mesh
          key={i}
          geometry={blade}
          position={[Math.cos(angle) * r, 0.25, Math.sin(angle) * r]}
          rotation={[tilt, angle, tilt * 0.5]}
          scale={[1, s, 1]}
          material={light ? M.leafLight : M.leafDark}
          castShadow
        />
      ))}
    </group>
  )
}

/** Cactus à bras dans un petit pot. */
export function Cactus({ position, rotationY = 0, scale = 1 }: PlantProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Pot radius={0.07} height={0.1} material={M.ceramicBlue} />
      <mesh position={[0, 0.2, 0]} material={M.cactus} castShadow>
        <capsuleGeometry args={[0.04, 0.16, 6, 12]} />
      </mesh>
      <group position={[0.04, 0.2, 0]} rotation={[0, 0, -0.9]}>
        <mesh position={[0, 0.04, 0]} material={M.cactus} castShadow>
          <capsuleGeometry args={[0.022, 0.05, 4, 10]} />
        </mesh>
      </group>
      <mesh position={[0.075, 0.25, 0]} material={M.cactus} castShadow>
        <capsuleGeometry args={[0.022, 0.06, 4, 10]} />
      </mesh>
      {/* Petite fleur rose au sommet */}
      <mesh position={[0, 0.32, 0]} material={M.plasticPink}>
        <sphereGeometry args={[0.018, 10, 10]} />
      </mesh>
    </group>
  )
}

/** Succulente compacte (rosette de feuilles charnues). */
export function Succulent({ position, rotationY = 0, scale = 1 }: PlantProps) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Pot radius={0.06} height={0.08} material={M.ceramicCream} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        const ring = i % 2 ? 0.025 : 0.04
        return (
          <mesh key={i} position={[Math.cos(a) * ring, 0.085, Math.sin(a) * ring]} rotation={[Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8]} material={M.leafLight}>
            <sphereGeometry args={[0.022, 8, 8]} />
          </mesh>
        )
      })}
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Feuillage instancié                                                       */
/* ------------------------------------------------------------------------ */

/** Placement d'une feuille : position, rotation (Euler), échelle, teinte. */
interface LeafPlacement {
  position: THREE.Vector3
  rotation: THREE.Euler
  scale: number
  color: string
}

const LEAF_TINTS = [palette.leaf, palette.leafDark, '#7fb069', palette.green]

/** Matériau blanc commun, teinté feuille par feuille via `instanceColor`. */
let leafInstanceMaterial: THREE.MeshStandardMaterial | null = null
function getLeafInstanceMaterial() {
  leafInstanceMaterial ??= new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: THREE.DoubleSide })
  return leafInstanceMaterial
}

/**
 * Toutes les feuilles d'une plante en un seul `InstancedMesh` : une plante
 * de 50 feuilles coûte 1 draw call au lieu de 50. Indispensable pour garder
 * une chambre très végétalisée fluide.
 */
function LeafInstances({ geometry, leaves, castShadow = true }: { geometry: THREE.BufferGeometry; leaves: LeafPlacement[]; castShadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const scale = new THREE.Vector3()
    const color = new THREE.Color()
    leaves.forEach((leaf, i) => {
      m.compose(leaf.position, q.setFromEuler(leaf.rotation), scale.setScalar(leaf.scale))
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, color.set(leaf.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [leaves])
  return <instancedMesh ref={ref} args={[geometry, getLeafInstanceMaterial(), leaves.length]} castShadow={castShadow} />
}

/**
 * Pothos retombant : des lianes (courbes) qui descendent d'un pot, avec des
 * feuilles réparties le long de chaque liane. Lianes fusionnées en une
 * géométrie, feuilles instanciées → 3 draw calls par plante.
 */
export function TrailingPothos({ position, rotationY = 0, scale = 1, seed = 3, drop = 0.6, vineCount = 5 }: PlantProps & { drop?: number; vineCount?: number }) {
  const M = materials()
  const leaf = useSmallLeaf()
  const { vines, leaves } = useMemo(() => {
    const rng = createRng(seed)
    const tubes: THREE.BufferGeometry[] = []
    const placements: LeafPlacement[] = []
    for (let v = 0; v < vineCount; v++) {
      const angle = (v / vineCount) * Math.PI * 2 + rng.range(-0.4, 0.4)
      // Les lianes partent dans toutes les directions, un peu plus vers l'avant.
      const dir = new THREE.Vector2(Math.sin(angle) * 0.8, Math.cos(angle) * 0.5 + 0.5)
      const length = drop * rng.range(0.6, 1.1)
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dir.x * 0.04, 0.1, dir.y * 0.04),
        new THREE.Vector3(dir.x * 0.1, 0.06, dir.y * 0.1),
        new THREE.Vector3(dir.x * 0.14, -length * 0.5, dir.y * 0.14 + rng.range(0, 0.03)),
        new THREE.Vector3(dir.x * 0.16 + rng.range(-0.04, 0.04), -length, dir.y * 0.13),
      ])
      tubes.push(new THREE.TubeGeometry(curve, 16, 0.004, 4))
      for (let i = 0; i < 9; i++) {
        const flip = (i + v) % 2 === 0
        placements.push({
          position: curve.getPoint((i + 0.5) / 9),
          rotation: new THREE.Euler(0.3, angle + (flip ? 0.6 : -0.6), rng.range(-1, 1) + (flip ? 2.2 : -2.2)),
          scale: rng.range(0.9, 1.2),
          color: rng.pick(LEAF_TINTS),
        })
      }
    }
    // Touffe au-dessus du pot.
    for (let i = 0; i < 8; i++) {
      placements.push({
        position: new THREE.Vector3(Math.cos(i) * 0.04, 0.1, Math.sin(i) * 0.04),
        rotation: new THREE.Euler(-0.6, i, 0),
        scale: 1.4,
        color: rng.pick(LEAF_TINTS),
      })
    }
    return { vines: mergeGeometries(tubes), leaves: placements }
  }, [seed, drop, vineCount])

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Pot radius={0.08} height={0.11} material={M.ceramicGreen} />
      <mesh geometry={vines} material={M.leafDark} />
      <LeafInstances geometry={leaf} leaves={leaves} />
    </group>
  )
}

/** Grande feuille ovale du ficus lyrata, légèrement creusée. */
function useFiddleLeaf() {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(-0.08, 0.02, -0.11, 0.16, -0.07, 0.24)
    s.bezierCurveTo(-0.04, 0.29, 0.04, 0.29, 0.07, 0.24)
    s.bezierCurveTo(0.11, 0.16, 0.08, 0.02, 0, 0)
    const g = new THREE.ShapeGeometry(s, 8)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setZ(i, -Math.abs(pos.getX(i)) * 0.5)
    g.computeVertexNormals()
    return g
  }, [])
}

/**
 * Ficus lyrata (figuier lyre) : petit arbre d'intérieur au tronc fin et aux
 * grandes feuilles étagées — il apporte de la hauteur à la végétation.
 */
export function FiddleLeafFig({ position, rotationY = 0, scale = 1, seed = 9 }: PlantProps) {
  const M = materials()
  const leaf = useFiddleLeaf()
  const { trunk, leaves } = useMemo(() => {
    const rng = createRng(seed)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.28, 0),
      new THREE.Vector3(0.03, 0.8, 0.02),
      new THREE.Vector3(-0.02, 1.3, -0.01),
      new THREE.Vector3(0.02, 1.62, 0.02),
    ])
    const placements: LeafPlacement[] = []
    for (let i = 0; i < 34; i++) {
      // Feuilles plus nombreuses vers le haut, disposées en spirale.
      const t = 0.35 + Math.pow(i / 33, 0.7) * 0.65
      const p = curve.getPoint(t)
      const angle = i * 2.4
      const out = 0.04 + (1 - t) * 0.08
      placements.push({
        position: p.add(new THREE.Vector3(Math.cos(angle) * out, 0, Math.sin(angle) * out)),
        rotation: new THREE.Euler(rng.range(0.5, 1.1), -angle + Math.PI / 2, rng.range(-0.3, 0.3), 'YXZ'),
        scale: rng.range(0.85, 1.25),
        color: rng.pick([palette.leafDark, palette.leaf, palette.leafDark]),
      })
    }
    return { trunk: new THREE.TubeGeometry(curve, 20, 0.018, 6), leaves: placements }
  }, [seed])

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Pot radius={0.2} height={0.34} material={M.ceramicCream} />
      <mesh geometry={trunk} material={M.woodDark} castShadow />
      <LeafInstances geometry={leaf} leaves={leaves} />
    </group>
  )
}

/**
 * Suspension en macramé accrochée au plafond : quatre cordelettes, un pot
 * et un pothos qui retombe.
 */
export function HangingPlanter({ position, drop = 0.7, seed = 21 }: { position: Vec3; drop?: number; seed?: number }) {
  const M = materials()
  const [x, ceilingY, z] = position
  const potY = ceilingY - drop
  const cords = useMemo(() => {
    const top = new THREE.Vector3(0, drop, 0)
    return [0, 1, 2, 3].map((i) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4
      const bottom = new THREE.Vector3(Math.cos(a) * 0.1, 0.06, Math.sin(a) * 0.1)
      return new THREE.TubeGeometry(new THREE.LineCurve3(top, bottom), 1, 0.004, 4)
    })
  }, [drop])
  const merged = useMemo(() => mergeGeometries(cords), [cords])

  return (
    <group position={[x, potY, z]}>
      <mesh geometry={merged} material={M.fabricBeige} />
      {/* Anneau d'accroche */}
      <mesh position={[0, drop, 0]} material={M.brass}>
        <torusGeometry args={[0.02, 0.004, 6, 16]} />
      </mesh>
      <TrailingPothos seed={seed} drop={0.55} vineCount={6} />
    </group>
  )
}
