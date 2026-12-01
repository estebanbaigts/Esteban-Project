import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'

/**
 * Livres : rangées verticales et piles horizontales.
 *
 * Chaque rangée est un seul `InstancedMesh` dont chaque instance reçoit sa
 * taille (via la matrice) et sa couleur (`setColorAt`). Une bibliothèque
 * entière ne coûte ainsi que quelques draw calls.
 */

const BOOK_COLORS = [
  palette.red, palette.navy, palette.mustard, palette.green, palette.cream,
  palette.burnt, palette.blue, palette.beige, palette.pink, '#3d5a4a', '#8a4b3a',
]

/** Matériau commun : blanc, teinté par la couleur d'instance. */
let bookMaterial: THREE.MeshStandardMaterial | null = null
function getBookMaterial() {
  bookMaterial ??= new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 })
  return bookMaterial
}
const unitBox = new THREE.BoxGeometry(1, 1, 1)

interface BookTransform {
  position: Vec3
  size: Vec3
  rotationZ: number
  color: string
}

/** Pose une liste de livres dans un InstancedMesh. */
function InstancedBooks({ books }: { books: BookTransform[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = ref.current!
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    books.forEach((b, i) => {
      dummy.position.set(...b.position)
      dummy.rotation.set(0, 0, b.rotationZ)
      dummy.scale.set(...b.size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, color.set(b.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [books])

  return <instancedMesh ref={ref} args={[unitBox, getBookMaterial(), books.length]} castShadow receiveShadow />
}

interface BookRowProps {
  position?: Vec3
  rotationY?: number
  /** Largeur disponible sur l'étagère (m). */
  width: number
  /** Hauteur maximale (m) — sous l'étagère du dessus. */
  maxHeight?: number
  seed?: number
  /** Laisse le dernier livre penché contre ses voisins. */
  leanLast?: boolean
}

/** Rangée de livres debout, de x = 0 à x = width (aligné à gauche). */
export function BookRow({ position, rotationY = 0, width, maxHeight = 0.28, seed = 1, leanLast = true }: BookRowProps) {
  const books = useMemo(() => {
    const rng = createRng(seed)
    const list: BookTransform[] = []
    let x = 0
    while (x < width - 0.06) {
      const thickness = rng.range(0.022, 0.05)
      const height = rng.range(maxHeight * 0.68, maxHeight)
      const depth = rng.range(0.14, 0.19)
      list.push({ position: [x + thickness / 2, height / 2, 0], size: [thickness, height, depth], rotationZ: 0, color: rng.pick(BOOK_COLORS) })
      x += thickness + 0.002
    }
    if (leanLast && list.length > 2) {
      // Dernier livre penché : on le fait pivoter autour de son coin inférieur.
      const last = list[list.length - 1]
      const angle = -0.32
      const [t, h] = last.size
      last.rotationZ = angle
      last.position = [x - t + Math.sin(-angle) * (h / 2) + 0.01, Math.cos(angle) * (h / 2), 0]
    }
    return list
  }, [width, maxHeight, seed, leanLast])

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <InstancedBooks books={books} />
    </group>
  )
}

/** Pile de livres posés à plat. */
export function BookStack({ position, rotationY = 0, count = 3, seed = 5 }: { position?: Vec3; rotationY?: number; count?: number; seed?: number }) {
  const books = useMemo(() => {
    const rng = createRng(seed)
    let y = 0
    return Array.from({ length: count }, () => {
      const h = rng.range(0.025, 0.045)
      const book: BookTransform = {
        position: [rng.range(-0.012, 0.012), y + h / 2, rng.range(-0.012, 0.012)],
        size: [rng.range(0.17, 0.24), h, rng.range(0.13, 0.17)],
        rotationZ: 0,
        color: rng.pick(BOOK_COLORS),
      }
      y += h
      return book
    })
  }, [count, seed])

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <InstancedBooks books={books} />
    </group>
  )
}
