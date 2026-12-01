import { RoundedBox } from '@react-three/drei'
import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { materials, printMaterial } from '@/materials/library'

/**
 * Cadre mural générique : baguette (bois ou couleur), passe-partout optionnel
 * et œuvre (texture). Repère local : l'œuvre fait face à +z, le dos est
 * collé au mur en z = 0.
 */

interface FrameProps {
  position?: Vec3
  rotationY?: number
  /** Taille de l'œuvre visible [largeur, hauteur] (m). */
  size: [number, number]
  texture: THREE.Texture
  /** Largeur de la baguette. */
  border?: number
  /** Marge du passe-partout (0 = pas de passe-partout). */
  mat?: number
  frameMaterial?: THREE.Material
  /** Légère inclinaison (cadres « vivants », jamais parfaitement droits). */
  tilt?: number
  children?: ReactNode
}

export function Frame({
  position,
  rotationY = 0,
  size: [w, h],
  texture,
  border = 0.035,
  mat = 0,
  frameMaterial,
  tilt = 0,
  children,
}: FrameProps) {
  const M = materials()
  const art = useMemo(() => printMaterial(texture), [texture])
  const depth = 0.035
  const outerW = w + mat * 2 + border * 2
  const outerH = h + mat * 2 + border * 2

  return (
    <group position={position} rotation={[0, rotationY, tilt]}>
      {/* Baguette : une boîte arrondie, la face avant est masquée par le passe-partout / l'œuvre */}
      <RoundedBox args={[outerW, outerH, depth]} radius={0.008} smoothness={2} position={[0, 0, depth / 2]} material={frameMaterial ?? M.woodDark} castShadow receiveShadow />
      {mat > 0 && (
        <mesh position={[0, 0, depth + 0.001]} material={M.paintWhite}>
          <planeGeometry args={[w + mat * 2, h + mat * 2]} />
        </mesh>
      )}
      <mesh position={[0, 0, depth + 0.002]} material={art}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {children}
    </group>
  )
}

/** Poster simplement punaisé/scotché (sans cadre), avec 4 petits bouts de scotch. */
export function Poster({ position, rotationY = 0, size: [w, h], texture, tilt = 0 }: Omit<FrameProps, 'border' | 'mat' | 'frameMaterial'>) {
  const M = materials()
  const art = useMemo(() => printMaterial(texture), [texture])
  return (
    <group position={position} rotation={[0, rotationY, tilt]}>
      <mesh position={[0, 0, 0.004]} material={art} receiveShadow>
        <planeGeometry args={[w, h]} />
      </mesh>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => (
        <mesh key={`${sx}${sy}`} position={[(sx * w) / 2 - sx * 0.02, (sy * h) / 2 - sy * 0.015, 0.006]} rotation={[0, 0, sx * sy * 0.7]} material={M.plasticCream}>
          <planeGeometry args={[0.06, 0.022]} />
        </mesh>
      ))}
    </group>
  )
}
