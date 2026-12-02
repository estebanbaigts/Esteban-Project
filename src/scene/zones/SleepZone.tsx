import { RoundedBox } from '@react-three/drei'
import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { BOUNDS, LAYOUT, type Vec3 } from '@/config/room'
import { materials, printMaterial } from '@/materials/library'
import { Prop } from '@/physics/Prop'
import { projectById } from '@/config/projects'
import { POLAROID_SCENES, polaroidTexture, projectArtTexture } from '@/textures/artworks'
import { VintageCamera, WallClock } from '../props/Decor'
import { RotaryPhone } from '../props/InfoObjects'
import { CatBowl, GaiaCat } from '../props/Cat'
import { BedsideLamp } from '../props/Lamps'
import { HandheldConsole } from '../props/Passions'
import { SnakePlant } from '../props/Plants'
import { ProjectFrame } from '../projects/ProjectFrame'

/**
 * Coin nuit (mur est) + espace photographie.
 *
 * Repère local du lit : longueur le long de z (tête en z-), largeur le long
 * de x. La rotation de -90° place la tête du lit contre le mur est.
 */

const BED = { width: 1.6, length: 2.0, frameHeight: 0.3, mattress: 0.22 }
const MATTRESS_TOP = BED.frameHeight + BED.mattress

function Bed() {
  const M = materials()
  const headZ = -BED.length / 2
  return (
    <group>
      {/* Cadre en bois + pieds */}
      <RoundedBox args={[BED.width + 0.08, 0.2, BED.length + 0.06]} radius={0.02} position={[0, BED.frameHeight - 0.1, 0.02]} material={M.woodMid} castShadow receiveShadow />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * (BED.width / 2 - 0.02), 0.05, sz * (BED.length / 2 - 0.02)]} material={M.woodDark}>
            <cylinderGeometry args={[0.03, 0.025, 0.1, 10]} />
          </mesh>
        )),
      )}

      {/* Matelas */}
      <RoundedBox args={[BED.width, BED.mattress, BED.length]} radius={0.06} smoothness={4} position={[0, BED.frameHeight + BED.mattress / 2, 0.02]} material={M.fabricCream} castShadow receiveShadow />

      {/* Couette : dessus moelleux + retombées sur les côtés et au pied */}
      <group position={[0, MATTRESS_TOP, 0.28]}>
        <RoundedBox args={[BED.width + 0.08, 0.1, 1.5]} radius={0.05} smoothness={4} position={[0, 0.02, 0]} material={M.fabricMustard} castShadow receiveShadow />
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[0.05, 0.3, 1.5]} radius={0.024} position={[s * (BED.width / 2 + 0.03), -0.12, 0]} material={M.fabricMustard} castShadow />
        ))}
        {/* Revers de couette replié vers la tête */}
        <RoundedBox args={[BED.width + 0.1, 0.06, 0.28]} radius={0.03} position={[0, 0.08, -0.62]} rotation={[0.08, 0, 0]} material={M.fabricCream} castShadow />
      </group>

      {/* Plaid rayé au pied du lit */}
      <group position={[0, MATTRESS_TOP + 0.08, 0.72]}>
        {/* Boîtes simples (UV propres) pour que les rayures se répartissent sur toute la largeur */}
        <mesh material={M.blanket} castShadow receiveShadow>
          <boxGeometry args={[BED.width + 0.14, 0.035, 0.42]} />
        </mesh>
        <mesh position={[BED.width / 2 + 0.07, -0.13, 0]} material={M.blanket} castShadow>
          <boxGeometry args={[0.03, 0.26, 0.42]} />
        </mesh>
      </group>

      {/* Oreillers + coussin décoratif */}
      {[-0.38, 0.38].map((x, i) => (
        <RoundedBox key={x} args={[0.66, 0.15, 0.4]} radius={0.07} smoothness={4} position={[x, MATTRESS_TOP + 0.08, headZ + 0.3]} rotation={[-0.35, i ? 0.05 : -0.05, 0]} material={M.fabricCream} castShadow receiveShadow />
      ))}
      <RoundedBox args={[0.38, 0.32, 0.12]} radius={0.06} smoothness={4} position={[0.12, MATTRESS_TOP + 0.2, headZ + 0.5]} rotation={[-0.3, 0.2, 0.1]} material={M.fabricPink} castShadow />
      <RoundedBox args={[0.34, 0.3, 0.12]} radius={0.06} smoothness={4} position={[-0.3, MATTRESS_TOP + 0.19, headZ + 0.48]} rotation={[-0.32, -0.25, -0.08]} material={M.fabricGreen} castShadow />

      {/* Tête de lit : panneau bois + deux coussins capitonnés */}
      <RoundedBox args={[BED.width + 0.16, 1.08, 0.07]} radius={0.03} smoothness={3} position={[0, 0.54, headZ - 0.02]} material={M.woodDark} castShadow receiveShadow />
      {[-0.42, 0.42].map((x) => (
        <RoundedBox key={x} args={[0.78, 0.4, 0.08]} radius={0.06} smoothness={4} position={[x, 0.82, headZ + 0.04]} material={M.fabricBurnt} castShadow />
      ))}
    </group>
  )
}

function Nightstand({ position, children }: { position: Vec3; children?: ReactNode }) {
  const M = materials()
  return (
    <group position={position}>
      <RoundedBox args={[0.46, 0.42, 0.4]} radius={0.015} position={[0, 0.29, 0]} material={M.woodLight} castShadow receiveShadow />
      <RoundedBox args={[0.4, 0.14, 0.012]} radius={0.004} position={[0, 0.38, 0.2]} material={M.woodMid} />
      <mesh position={[0, 0.38, 0.212]} material={M.brass}>
        <sphereGeometry args={[0.012, 10, 10]} />
      </mesh>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * 0.19, 0.04, sz * 0.15]} material={M.woodDark}>
            <cylinderGeometry args={[0.016, 0.012, 0.08, 8]} />
          </mesh>
        )),
      )}
      <group position={[0, 0.5, 0]}>{children}</group>
    </group>
  )
}

/** Fil de polaroïds pincés par de petites pinces à linge. */
function PolaroidString({ from, to }: { from: Vec3; to: Vec3 }) {
  const M = materials()
  const { tube, photos } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const mid = a.clone().lerp(b, 0.5)
    mid.y -= 0.1
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
    const count = 4
    return {
      tube: new THREE.TubeGeometry(curve, 24, 0.0025, 4),
      photos: Array.from({ length: count }, (_, i) => ({
        point: curve.getPoint((i + 0.7) / (count + 0.4)),
        material: printMaterial(polaroidTexture(POLAROID_SCENES[i % POLAROID_SCENES.length])),
        tilt: (i % 2 ? 1 : -1) * 0.08,
      })),
    }
  }, [from, to])

  return (
    <group>
      <mesh geometry={tube} material={M.fabricBeige} />
      {photos.map(({ point, material, tilt }, i) => (
        <group key={i} position={point} rotation={[0, -Math.PI / 2, tilt]}>
          <mesh position={[0, -0.078, 0.004]} material={material} castShadow>
            <planeGeometry args={[0.13, 0.154]} />
          </mesh>
          <mesh position={[0, 0, 0.008]} material={M.woodLight}>
            <boxGeometry args={[0.012, 0.035, 0.01]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Espace photographie : grand cadre « Ilan Varo — Photographe ». */
/**
 * Espace photographie : grand cadre « Ilan Varo — Photographe », interactif
 * comme les cadres du mur des projets (E ouvre la fiche du site).
 */
function PhotoWall() {
  const M = materials()
  const project = projectById('ilanvaro')
  const texture = useMemo(() => projectArtTexture('ilanvaro', project.size), [project.size])
  const { x, centerZ } = LAYOUT.photoWall
  return (
    // Repère du mur est : x local = z monde, z local vers la pièce.
    <group position={[x, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <ProjectFrame project={project} texture={texture} frameMaterial={M.ink} position={[centerZ, 1.88, 0]} />
    </group>
  )
}

export function SleepZone() {
  const nightstandOffset = BED.width / 2 + 0.34
  return (
    <>
      <Prop
        position={LAYOUT.bed.position}
        rotationY={-Math.PI / 2}
        colliders={[
          { size: [BED.width + 0.16, 0.62, BED.length + 0.1], position: [0, 0.31, 0.02] },
          { size: [0.46, 0.55, 0.4], position: [-nightstandOffset, 0.27, -BED.length / 2 + 0.22] },
          { size: [0.46, 0.55, 0.4], position: [nightstandOffset, 0.27, -BED.length / 2 + 0.22] },
        ]}
      >
        <Bed />
        {/* Gaïa, assise sur la couette, tournée vers la pièce */}
        <GaiaCat position={[0.32, MATTRESS_TOP + 0.07, 0.42]} rotationY={0.25} scale={1.1} />
        <HandheldConsole position={[-0.3, MATTRESS_TOP + 0.085, 0.3]} rotationY={0.5} />
        {/* Table de nuit côté fenêtre (local x- = monde z-) */}
        <Nightstand position={[-nightstandOffset, 0, -BED.length / 2 + 0.22]}>
          <BedsideLamp position={[-0.08, 0, -0.04]} />
          <VintageCamera position={[0.1, 0, 0.08]} rotationY={0.5} />
        </Nightstand>
        {/* Table de nuit côté porte */}
        <Nightstand position={[nightstandOffset, 0, -BED.length / 2 + 0.22]}>
          <BedsideLamp position={[0.08, 0, -0.06]} emitLight={false} />
          {/* Téléphone rétro : viser + E ouvre la fiche contact */}
          <RotaryPhone position={[-0.1, 0, 0.04]} rotationY={0.35} />
        </Nightstand>
      </Prop>

      <PhotoWall />
      <PolaroidString from={[BOUNDS.maxX - 0.02, 1.68, -2.35]} to={[BOUNDS.maxX - 0.02, 1.66, -1.3]} />
      <CatBowl position={[BOUNDS.maxX - 0.3, 0, 1.45]} rotationY={-Math.PI / 2} />
      <WallClock position={[BOUNDS.maxX, 1.78, 1.0]} rotationY={-Math.PI / 2} />
      <Prop position={[BOUNDS.maxX - 0.35, 0, BOUNDS.minZ + 0.35]} colliders={[{ size: [0.4, 0.8, 0.4], position: [0, 0.4, 0] }]}>
        <SnakePlant seed={6} scale={1.15} />
      </Prop>
    </>
  )
}
