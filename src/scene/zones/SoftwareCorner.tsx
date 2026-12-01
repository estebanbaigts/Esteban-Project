import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { projectById } from '@/config/projects'
import { BOUNDS, LAYOUT, type Vec3 } from '@/config/room'
import { materials, screenMaterial } from '@/materials/library'
import { Prop } from '@/physics/Prop'
import { neonSignTexture, typePosterTexture } from '@/textures/artworks'
import { luxmeterScreenTexture, poterneScreenTexture, yumiScreenTexture } from '@/textures/screens'
import { Poster } from '../props/Frame'
import { Wakeboard } from '../props/Passions'
import { ProjectHotspot } from '../projects/ProjectHotspot'
import { Succulent } from '../props/Plants'

/**
 * Espace software (angle sud-ouest) : une console en bois présentant les
 * trois logiciels d'Esteban comme des objets physiques.
 *
 *  - Yumi      → tablette sur pupitre (app macOS & iOS)
 *  - Poterne   → petit écran + maquette de poterne (extension Chrome)
 *  - Luxmeter  → smartphone sur dock + luxmètre jaune (script Python)
 *
 * Chaque appareil est un ProjectHotspot : viser + E ouvre la fiche du projet.
 *
 * Repère local : rotation de 180° → x le long du mur, z vers la pièce.
 */

const CONSOLE = { length: 1.55, depth: 0.48, height: 0.78 }
const TOP = CONSOLE.height

/** Appareil à écran générique (tablette, moniteur, téléphone). */
function Device({ position, rotation = [0, 0, 0], size: [w, h], texture, bezel = 0.014, body = 'plasticDark', glow = 1.1 }: {
  position: Vec3
  rotation?: Vec3
  size: [number, number]
  texture: THREE.Texture
  bezel?: number
  body?: 'plasticDark' | 'plasticCream' | 'plasticNavy'
  /** Luminosité de l'écran (les écrans clairs sont plus faibles pour ne pas saturer le bloom). */
  glow?: number
}) {
  const M = materials()
  const screen = useMemo(() => screenMaterial(texture, glow), [texture, glow])
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[w + bezel * 2, h + bezel * 2, 0.014]} radius={Math.min(0.012, bezel)} material={M[body]} castShadow />
      <mesh position={[0, 0, 0.0075]} material={screen}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  )
}

/** Maquette de poterne : petite porte voûtée dans un pan de muraille. */
function PosternModel({ position }: { position: Vec3 }) {
  const M = materials()
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b9ad9c', roughness: 0.95 }), [])
  const arch = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.11, 0)
    s.lineTo(-0.11, 0.17)
    // Créneaux au sommet de la muraille.
    for (let i = 0; i < 5; i++) {
      const x = -0.11 + i * 0.044
      s.lineTo(x, 0.2)
      s.lineTo(x + 0.022, 0.2)
      s.lineTo(x + 0.022, 0.17)
      s.lineTo(x + 0.044, 0.17)
    }
    s.lineTo(0.11, 0)
    s.lineTo(0.035, 0)
    s.lineTo(0.035, 0.07)
    s.absarc(0, 0.07, 0.035, 0, Math.PI, false)
    s.lineTo(-0.035, 0)
    s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 })
  }, [])
  return (
    <group position={position}>
      <mesh geometry={arch} material={stone} position={[0, 0, -0.03]} castShadow receiveShadow />
      {/* Porte en bois dans l'arche */}
      <mesh position={[0, 0.05, -0.01]} material={M.woodDark}>
        <boxGeometry args={[0.066, 0.1, 0.01]} />
      </mesh>
    </group>
  )
}

/** Luxmètre de poche : boîtier jaune, petit écran, capteur en dôme. */
function LuxmeterDevice({ position, rotationY = 0 }: { position: Vec3; rotationY?: number }) {
  const M = materials()
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.075, 0.03, 0.13]} radius={0.012} position={[0, 0.015, 0]} material={M.plasticMustard} castShadow />
      <mesh position={[0, 0.031, -0.02]} rotation={[-Math.PI / 2, 0, 0]} material={M.plasticDark}>
        <planeGeometry args={[0.05, 0.04]} />
      </mesh>
      <mesh position={[0, 0.03, 0.035]} material={M.paintWhite}>
        <sphereGeometry args={[0.018, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  )
}

function Console() {
  const M = materials()
  return (
    <group>
      <RoundedBox args={[CONSOLE.length, 0.04, CONSOLE.depth]} radius={0.01} position={[0, TOP - 0.02, 0]} material={M.woodLight} castShadow receiveShadow />
      {/* Étagère basse */}
      <RoundedBox args={[CONSOLE.length - 0.1, 0.03, CONSOLE.depth - 0.06]} radius={0.008} position={[0, 0.2, 0]} material={M.woodMid} castShadow receiveShadow />
      {/* Pieds */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * (CONSOLE.length / 2 - 0.05), (TOP - 0.04) / 2, sz * (CONSOLE.depth / 2 - 0.05)]} material={M.woodMid} castShadow>
            <boxGeometry args={[0.04, TOP - 0.04, 0.04]} />
          </mesh>
        )),
      )}
      {/* Boîtes de rangement colorées sur l'étagère basse */}
      <RoundedBox args={[0.34, 0.2, 0.3]} radius={0.015} position={[-0.45, 0.315, 0]} material={M.plasticOrange} castShadow />
      <RoundedBox args={[0.34, 0.2, 0.3]} radius={0.015} position={[0.0, 0.315, 0]} material={M.plasticGreen} castShadow />
      <RoundedBox args={[0.3, 0.14, 0.3]} radius={0.015} position={[0.45, 0.285, 0]} material={M.plasticBlue} castShadow />
    </group>
  )
}

/** Tabouret en bois devant la console. */
function Stool({ position }: { position: Vec3 }) {
  const M = materials()
  return (
    <group position={position}>
      <mesh position={[0, 0.48, 0]} material={M.woodLight} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.04, 28]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.3
        return (
          <mesh key={i} position={[Math.cos(a) * 0.1, 0.23, Math.sin(a) * 0.1]} rotation={[Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]} material={M.woodMid} castShadow>
            <cylinderGeometry args={[0.016, 0.014, 0.46, 8]} />
          </mesh>
        )
      })}
    </group>
  )
}

/** Enseigne lumineuse « hello world » : texture émissive sur fond transparent. */
function NeonSign({ position }: { position: Vec3 }) {
  const M = materials()
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: neonSignTexture(),
        transparent: true,
        toneMapped: false,
        color: new THREE.Color(1.6, 1.25, 1.05), // légèrement > 1 → halo de bloom
      }),
    [],
  )
  return (
    <group position={position}>
      {/* Plaque acrylique de support */}
      <RoundedBox args={[0.82, 0.24, 0.01]} radius={0.004} position={[0, 0, 0.005]} material={M.glass} />
      <mesh position={[0, 0, 0.012]} material={material}>
        <planeGeometry args={[0.8, 0.2]} />
      </mesh>
    </group>
  )
}

export function SoftwareCorner() {
  const textures = useMemo(
    () => ({ yumi: yumiScreenTexture(), poterne: poterneScreenTexture(), lux: luxmeterScreenTexture() }),
    [],
  )
  const typePoster = useMemo(() => typePosterTexture(), [])
  const M = materials()

  return (
    <>
      <Prop
        position={LAYOUT.softwareCorner.position}
        rotationY={Math.PI}
        colliders={[
          { size: [CONSOLE.length, 0.9, CONSOLE.depth], position: [0, 0.45, 0] },
          { size: [0.36, 0.5, 0.36], position: [0.15, 0.25, 0.62] }, // tabouret
        ]}
      >
        <Console />

        {/* --- Yumi : tablette sur pupitre --- */}
        <group position={[-0.5, TOP, 0.02]}>
          <mesh position={[0, 0.02, -0.04]} rotation={[-0.4, 0, 0]} material={M.woodDark}>
            <boxGeometry args={[0.2, 0.04, 0.12]} />
          </mesh>
          <ProjectHotspot project={projectById('yumi')} position={[0, 0.13, -0.03]} rotation={[-0.32, 0.25, 0]}>
            <Device position={[0, 0, 0]} size={[0.3, 0.225]} texture={textures.yumi} body="plasticCream" bezel={0.016} glow={0.6} />
          </ProjectHotspot>
        </group>

        {/* --- Poterne : petit moniteur + maquette --- */}
        <group position={[0.08, TOP, -0.08]}>
          <mesh position={[0, 0.07, -0.02]} material={M.plasticDark}>
            <boxGeometry args={[0.04, 0.14, 0.03]} />
          </mesh>
          <RoundedBox args={[0.18, 0.012, 0.12]} radius={0.004} position={[0, 0.006, 0]} material={M.plasticDark} />
          <ProjectHotspot project={projectById('poterne')} position={[0, 0.27, 0]}>
            <Device position={[0, 0, 0]} size={[0.38, 0.285]} texture={textures.poterne} />
          </ProjectHotspot>
          <PosternModel position={[0.0, 0, 0.17]} />
        </group>

        {/* --- Luxmeter : smartphone sur dock + luxmètre --- */}
        <group position={[0.5, TOP, 0.0]}>
          <mesh position={[0, 0.02, -0.02]} rotation={[-0.3, 0, 0]} material={M.plasticNavy}>
            <boxGeometry args={[0.1, 0.04, 0.08]} />
          </mesh>
          <ProjectHotspot project={projectById('luxmeter')} position={[0, 0.11, -0.03]} rotation={[-0.22, -0.3, 0]}>
            <Device position={[0, 0, 0]} size={[0.068, 0.136]} texture={textures.lux} bezel={0.006} />
          </ProjectHotspot>
          <LuxmeterDevice position={[0.16, 0, 0.06]} rotationY={-0.4} />
        </group>

        <Succulent position={[-0.68, TOP, 0.14]} />

        {/* --- Mur au-dessus : enseigne + poster typographique --- */}
        <NeonSign position={[-0.05, 1.62, -CONSOLE.depth / 2 - 0.05]} />
        <Wakeboard position={[0.05, 2.42, -CONSOLE.depth / 2 - 0.05]} />
        <Stool position={[0.15, 0, 0.62]} />
      </Prop>

      <Poster position={[-1.45, 1.6, BOUNDS.maxZ]} rotationY={Math.PI} size={[0.48, 0.68]} texture={typePoster} tilt={0.03} />
    </>
  )
}
