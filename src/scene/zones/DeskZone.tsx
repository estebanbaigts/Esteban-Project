import { RoundedBox } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LAYOUT, type Vec3 } from '@/config/room'
import { materials, screenMaterial } from '@/materials/library'
import { Prop } from '@/physics/Prop'
import { codeEditorTexture, racingGameTexture, viewportTexture } from '@/textures/screens'
import { palette } from '@/theme/palette'
import { BookRow } from '../props/Books'
import { Mug } from '../props/Decor'
import { CvClipboard } from '../props/InfoObjects'
import { AstronautFigurine, RobotFigurine, RubberDuck, YumiFigurine } from '../props/Figurines'
import { Daruma } from '../props/Passions'
import { DeskLamp } from '../props/Lamps'
import { Succulent, TrailingPothos } from '../props/Plants'

/**
 * Zone bureau (mur nord-ouest) : le poste de travail d'un développeur créatif.
 *
 * Repère local : origine au sol, au centre du bureau ; x le long du mur,
 * z vers l'intérieur de la pièce. Le plateau est à 75 cm (hauteur standard).
 */

const DESK = { width: 2.2, depth: 0.78, height: 0.75, top: 0.045 }
/** Hauteur du dessus du plateau : tous les objets posés partent de là. */
const TOP = DESK.height

/* ------------------------------------------------------------------------ */
/* Meuble                                                                   */
/* ------------------------------------------------------------------------ */

function DeskFurniture() {
  const M = materials()
  const legX = -DESK.width / 2 + 0.1
  return (
    <group>
      {/* Plateau épais aux arêtes arrondies */}
      <RoundedBox args={[DESK.width, DESK.top, DESK.depth]} radius={0.012} smoothness={3} position={[0, TOP - DESK.top / 2, 0]} material={M.woodLight} castShadow receiveShadow />

      {/* Piètement gauche en « A » */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[legX, (TOP - DESK.top) / 2, s * 0.28]} material={M.woodMid} castShadow>
          <boxGeometry args={[0.05, TOP - DESK.top, 0.05]} />
        </mesh>
      ))}
      <mesh position={[legX, 0.12, 0]} material={M.woodMid} castShadow>
        <boxGeometry args={[0.04, 0.04, 0.56]} />
      </mesh>

      {/* Caisson à tiroirs à droite */}
      <group position={[DESK.width / 2 - 0.26, 0, 0]}>
        <RoundedBox args={[0.46, TOP - DESK.top, DESK.depth - 0.06]} radius={0.01} position={[0, (TOP - DESK.top) / 2, 0]} material={M.woodMid} castShadow receiveShadow />
        {[0.16, 0.38, 0.58].map((y, i) => (
          <group key={y} position={[0, y, DESK.depth / 2 - 0.028]}>
            <RoundedBox args={[0.4, i === 2 ? 0.14 : 0.19, 0.02]} radius={0.006} material={M.woodLight} castShadow />
            <mesh position={[0, 0, 0.016]} rotation={[0, 0, Math.PI / 2]} material={M.brass}>
              <capsuleGeometry args={[0.007, 0.06, 4, 8]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Passe-câbles + multiprise sous le plateau : petit détail de vraisemblance */}
      <mesh position={[0, TOP - 0.08, -0.3]} material={M.plasticDark}>
        <boxGeometry args={[0.7, 0.04, 0.08]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Informatique                                                             */
/* ------------------------------------------------------------------------ */

interface MonitorProps {
  position: Vec3
  rotationY?: number
  /** Taille de la dalle [largeur, hauteur]. */
  size: [number, number]
  texture: THREE.Texture
}

function Monitor({ position, rotationY = 0, size: [w, h], texture }: MonitorProps) {
  const M = materials()
  const screen = useMemo(() => screenMaterial(texture, 1.15), [texture])
  const bezel = 0.012
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Pied : socle + colonne */}
      <RoundedBox args={[0.22, 0.012, 0.16]} radius={0.005} position={[0, 0.006, 0]} material={M.plasticDark} castShadow />
      <mesh position={[0, 0.1, -0.04]} material={M.plasticDark} castShadow>
        <boxGeometry args={[0.045, 0.2, 0.02]} />
      </mesh>
      {/* Dalle */}
      <group position={[0, 0.17 + h / 2, -0.02]}>
        <RoundedBox args={[w + bezel * 2, h + bezel * 2, 0.025]} radius={0.008} material={M.plasticBlack} castShadow />
        <mesh position={[0, 0, 0.0128]} material={screen}>
          <planeGeometry args={[w, h]} />
        </mesh>
      </group>
    </group>
  )
}

/** Clavier mécanique : les ~70 touches sont un seul InstancedMesh. */
function Keyboard({ position }: { position: Vec3 }) {
  const M = materials()
  const keys = useRef<THREE.InstancedMesh>(null)
  const cols = 15
  const rows = 5
  const pitch = 0.0255

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set((c - (cols - 1) / 2) * pitch, 0.024, (r - (rows - 1) / 2) * pitch)
        // Barre d'espace : une touche élargie sur la dernière rangée.
        const isSpace = r === rows - 1 && c === 7
        dummy.scale.set(isSpace ? 6 : 1, 1, 1)
        dummy.updateMatrix()
        keys.current!.setMatrixAt(i, dummy.matrix)
        // Touches d'accent : Échap, Entrée et la barre d'espace.
        const accent = (r === 0 && c === 0) || (r === 2 && c === cols - 1) || isSpace
        keys.current!.setColorAt(i, color.set(accent ? palette.orange : r === 0 ? palette.beige : palette.cream))
        i++
      }
    }
    keys.current!.count = i
    keys.current!.instanceMatrix.needsUpdate = true
    if (keys.current!.instanceColor) keys.current!.instanceColor.needsUpdate = true
  }, [])

  return (
    <group position={position}>
      <RoundedBox args={[cols * pitch + 0.02, 0.022, rows * pitch + 0.02]} radius={0.006} position={[0, 0.011, 0]} material={M.plasticNavy} castShadow receiveShadow />
      <instancedMesh ref={keys} args={[undefined, undefined, cols * rows]} castShadow>
        <boxGeometry args={[0.02, 0.012, 0.02]} />
        <meshStandardMaterial roughness={0.5} />
      </instancedMesh>
    </group>
  )
}

function Mouse({ position }: { position: Vec3 }) {
  const M = materials()
  return (
    <mesh position={position} scale={[0.6, 0.35, 1]} material={M.plasticCream} castShadow>
      <sphereGeometry args={[0.05, 20, 14]} />
    </mesh>
  )
}

/** Casque audio posé sur son support. */
function Headphones({ position }: { position: Vec3 }) {
  const M = materials()
  return (
    <group position={position}>
      <mesh position={[0, 0.006, 0]} material={M.woodDark}>
        <cylinderGeometry args={[0.055, 0.06, 0.012, 20]} />
      </mesh>
      <mesh position={[0, 0.13, 0]} material={M.woodDark}>
        <cylinderGeometry args={[0.008, 0.008, 0.25, 8]} />
      </mesh>
      {/* Arceau : demi-tore posé sur le support */}
      <mesh position={[0, 0.2, 0]} material={M.plasticDark} castShadow>
        <torusGeometry args={[0.08, 0.012, 8, 24, Math.PI]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.08, 0.17, 0]} rotation={[0, 0, Math.PI / 2]} material={M.plasticRed} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.035, 20]} />
        </mesh>
      ))}
    </group>
  )
}

/** Tour PC avec façade bois et ventilateurs lumineux. */
function Computer({ position }: { position: Vec3 }) {
  const M = materials()
  const glow = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#000', emissive: palette.orange, emissiveIntensity: 2.4, toneMapped: false }),
    [],
  )
  return (
    <group position={position}>
      <RoundedBox args={[0.21, 0.44, 0.42]} radius={0.012} position={[0, 0.22, 0]} material={M.plasticDark} castShadow receiveShadow />
      {/* Façade bois */}
      <RoundedBox args={[0.2, 0.43, 0.012]} radius={0.004} position={[0, 0.22, 0.212]} material={M.woodLight} />
      {/* Panneau vitré côté gauche + ventilateurs */}
      {[0.32, 0.16].map((y) => (
        <group key={y} position={[-0.107, y, 0.06]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh material={glow}>
            <torusGeometry args={[0.05, 0.005, 8, 32]} />
          </mesh>
          <mesh material={M.metalDark}>
            <circleGeometry args={[0.045, 24]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.07, 0.4, 0.22]} material={M.bulb}>
        <circleGeometry args={[0.006, 10]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Étagère murale au-dessus du bureau                                       */
/* ------------------------------------------------------------------------ */

function WallShelf({ position }: { position: Vec3 }) {
  const M = materials()
  const width = 1.25
  return (
    <group position={position}>
      <RoundedBox args={[width, 0.032, 0.22]} radius={0.006} position={[0, 0, 0.11]} material={M.woodMid} castShadow receiveShadow />
      {/* Équerres */}
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, -0.06, 0.06]} material={M.metalDark}>
          <boxGeometry args={[0.02, 0.12, 0.12]} />
        </mesh>
      ))}
      <BookRow position={[-width / 2 + 0.04, 0.016, 0.11]} width={0.42} maxHeight={0.25} seed={12} />
      <RobotFigurine position={[0.0, 0.016, 0.12]} rotationY={-0.2} scale={1.2} />
      <Daruma position={[0.12, 0.016, 0.12]} rotationY={-0.2} scale={1.1} />
      <AstronautFigurine position={[0.22, 0.016, 0.13]} rotationY={-0.4} scale={1.1} />
      <TrailingPothos position={[0.45, 0.016, 0.1]} drop={0.55} seed={8} />
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Chaise de bureau                                                         */
/* ------------------------------------------------------------------------ */

export function DeskChair() {
  const M = materials()
  const { position, rotationY } = LAYOUT.deskChair
  return (
    <Prop position={position} rotationY={rotationY} colliders={[{ size: [0.56, 1, 0.56], position: [0, 0.5, 0] }]}>
      {/* Piètement étoile 5 branches + roulettes */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0, 0.07, 0.15]} material={M.plasticDark} castShadow>
              <boxGeometry args={[0.04, 0.03, 0.3]} />
            </mesh>
            <mesh position={[0, 0.03, 0.29]} material={M.plasticBlack}>
              <sphereGeometry args={[0.03, 10, 8]} />
            </mesh>
          </group>
        )
      })}
      <mesh position={[0, 0.25, 0]} material={M.metal} castShadow>
        <cylinderGeometry args={[0.025, 0.03, 0.34, 12]} />
      </mesh>
      {/* Assise */}
      <RoundedBox args={[0.5, 0.09, 0.48]} radius={0.04} smoothness={3} position={[0, 0.47, 0]} material={M.fabricNavy} castShadow receiveShadow />
      {/* Dossier, orienté vers le bureau (z-) : le dos du dossier fait face à la pièce */}
      <RoundedBox args={[0.46, 0.55, 0.08]} radius={0.04} smoothness={3} position={[0, 0.84, 0.24]} rotation={[0.12, 0, 0]} material={M.fabricNavy} castShadow receiveShadow />
      <mesh position={[0, 0.6, 0.26]} material={M.plasticDark}>
        <boxGeometry args={[0.06, 0.2, 0.03]} />
      </mesh>
      {/* Accoudoirs */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.26, 0.6, 0.02]}>
          <mesh position={[0, -0.06, 0]} material={M.plasticDark}>
            <boxGeometry args={[0.025, 0.14, 0.025]} />
          </mesh>
          <RoundedBox args={[0.06, 0.03, 0.26]} radius={0.012} material={M.plasticDark} castShadow />
        </group>
      ))}
    </Prop>
  )
}

/* ------------------------------------------------------------------------ */
/* Zone complète                                                            */
/* ------------------------------------------------------------------------ */

export function DeskZone() {
  const M = materials()
  const textures = useMemo(
    () => ({ code: codeEditorTexture(), viewport: viewportTexture(), game: racingGameTexture() }),
    [],
  )

  return (
    <>
      <Prop
        position={LAYOUT.desk.position}
        colliders={[{ size: [DESK.width, 0.85, DESK.depth], position: [0, 0.42, 0] }]}
      >
        <DeskFurniture />

        {/* Tapis de bureau */}
        <RoundedBox args={[0.95, 0.004, 0.36]} radius={0.002} position={[0.02, TOP + 0.002, 0.13]} material={M.deskMat} receiveShadow />

        {/* Trois écrans : central paysage, latéraux en portrait orientés vers l'utilisateur */}
        <Monitor position={[0, TOP, -0.16]} size={[0.62, 0.35]} texture={textures.code} />
        <Monitor position={[-0.56, TOP, -0.12]} rotationY={0.42} size={[0.27, 0.48]} texture={textures.viewport} />
        <Monitor position={[0.56, TOP, -0.12]} rotationY={-0.42} size={[0.27, 0.48]} texture={textures.game} />

        <Keyboard position={[-0.04, TOP + 0.004, 0.12]} />
        <Mouse position={[0.33, TOP + 0.02, 0.14]} />
        <Headphones position={[-0.88, TOP, -0.05]} />
        <Computer position={[0.92, TOP, -0.12]} />

        <DeskLamp position={[-0.95, TOP, -0.25]} rotationY={-0.5} />
        <Mug position={[-0.42, TOP, 0.2]} rotationY={0.6} />
        <Succulent position={[-1.0, TOP, 0.2]} />
        <CvClipboard position={[-0.72, TOP, 0.2]} rotationY={0.3} />
        <RubberDuck position={[0.6, TOP, 0.24]} rotationY={-2.2} scale={0.9} />
        <YumiFigurine position={[0.78, TOP, 0.2]} rotationY={-0.5} scale={1.3} />

        <WallShelf position={[-0.25, 1.82, -DESK.depth / 2 - 0.02]} />
      </Prop>
      <DeskChair />
    </>
  )
}
