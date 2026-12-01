import { Sparkles } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { BOUNDS, WINDOW, type Vec3 } from '@/config/room'
import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'
import { StaticBatcher } from '../StaticBatcher'
import { SUN_DIRECTION } from './sun'

/**
 * Paysage japonais vu par la fenêtre (mur nord) : un vrai décor 3D, avec
 * de la parallaxe quand on se déplace dans la chambre.
 *
 * Plans successifs, du plus lointain au plus proche :
 *   ciel dégradé + soleil → mont Fuji enneigé → collines en strates
 *   (perspective atmosphérique : plus c'est loin, plus c'est clair et bleuté)
 *   → lac → village (pagode, torii, maisons, lanternes) → cerisiers en fleurs
 *   tout près de la fenêtre, avec des pétales qui volent.
 *
 * Les plans lointains utilisent des matériaux non éclairés à couleurs par
 * sommet (on peint l'ambiance du couchant directement) : quasi gratuits à
 * rendre. Le premier plan est éclairé par le vrai soleil de la scène.
 */

const GROUND_Y = -0.35

/**
 * Matériaux partagés du village : indispensable pour que StaticBatcher
 * puisse fusionner les objets (il regroupe par matériau identique).
 */
let shared: ReturnType<typeof createExteriorMaterials> | null = null
function createExteriorMaterials() {
  const lambert = (color: string, flatShading = false) => new THREE.MeshLambertMaterial({ color, flatShading })
  return {
    red: lambert(palette.red),
    vermilion: lambert('#d2412f'),
    roof: lambert('#3b3f52', true),
    lintel: lambert('#2b2224'),
    wall: lambert('#efe3cf'),
    door: lambert('#8a5a3c'),
    stone: lambert('#9c968c'),
    stoneFlat: lambert('#9c968c', true),
    gold: lambert('#c9a14a'),
    bark: lambert('#4a3028'),
    glow: new THREE.MeshBasicMaterial({ color: '#ffd08a' }),
    // Roses franchement magenta : le soleil orangé les réchauffe déjà beaucoup.
    blossoms: ['#f08cb8', '#f5a3c8', '#e877a8', '#f9bcd6'].map((c) => lambert(c, true)),
  }
}
function ext() {
  shared ??= createExteriorMaterials()
  return shared
}

/* ------------------------------------------------------------------------ */
/* Ciel                                                                     */
/* ------------------------------------------------------------------------ */

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const skyFragment = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vDir;
  void main() {
    float h = clamp(vDir.y, -0.1, 1.0);
    // Dégradé du couchant : orange à l'horizon, pêche, puis bleu lavande.
    vec3 horizon = vec3(0.98, 0.5, 0.3);
    vec3 middle  = vec3(0.9, 0.6, 0.6);
    vec3 zenith  = vec3(0.32, 0.42, 0.72);
    vec3 col = mix(horizon, middle, smoothstep(0.0, 0.12, h));
    col = mix(col, zenith, smoothstep(0.1, 0.55, h));
    // Halo et disque du soleil.
    float d = max(dot(normalize(vDir), uSunDir), 0.0);
    col += vec3(1.0, 0.75, 0.45) * pow(d, 12.0) * 0.6;
    col = mix(col, vec3(1.0, 0.96, 0.85) * 1.6, smoothstep(0.9985, 0.9992, d));
    gl_FragColor = vec4(col, 1.0);
  }
`

function Sky() {
  const uniforms = useMemo(() => ({ uSunDir: { value: SUN_DIRECTION.clone().negate() } }), [])
  return (
    <mesh>
      <sphereGeometry args={[150, 32, 16]} />
      <shaderMaterial vertexShader={skyVertex} fragmentShader={skyFragment} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  )
}

/* ------------------------------------------------------------------------ */
/* Mont Fuji                                                                */
/* ------------------------------------------------------------------------ */

/**
 * Profil concave caractéristique du Fuji (LatheGeometry) avec un petit
 * cratère plat. La neige est peinte en couleurs de sommets : sa limite
 * inférieure ondule en « coulées » le long des ravines.
 */
function useFujiGeometry(height: number, radius: number) {
  return useMemo(() => {
    const steps = 28
    const profile: THREE.Vector2[] = []
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      // Pente concave : large base, flancs qui se redressent vers le sommet.
      const r = radius * Math.pow(1 - t, 1.9) + 2.4 * t
      profile.push(new THREE.Vector2(r, t * height))
    }
    profile.push(new THREE.Vector2(0, height - 0.3))
    const g = new THREE.LatheGeometry(profile, 96)

    const pos = g.attributes.position
    const colors = new Float32Array(pos.count * 3)
    const rock = new THREE.Color('#4a5288')
    const rockHigh = new THREE.Color('#6f5f95')
    const snow = new THREE.Color('#ffe9e4')
    const snowShade = new THREE.Color('#b9b6dc')
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const angle = Math.atan2(z, x)
      const t = y / height
      const snowLine = 0.62 + Math.sin(angle * 11) * 0.05 + Math.sin(angle * 27 + 1) * 0.035
      c.copy(rock).lerp(rockHigh, Math.min(t * 1.4, 1))
      if (t > snowLine) {
        // Flanc éclairé (côté soleil, x+) rosé, flanc opposé bleuté.
        c.copy(snowShade).lerp(snow, THREE.MathUtils.clamp(0.5 + x / radius, 0, 1))
      }
      colors.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [height, radius])
}

function MountFuji({ position }: { position: Vec3 }) {
  const geometry = useFujiGeometry(26, 58)
  return (
    <mesh geometry={geometry} position={position}>
      <meshBasicMaterial vertexColors />
    </mesh>
  )
}

/* ------------------------------------------------------------------------ */
/* Collines en strates                                                      */
/* ------------------------------------------------------------------------ */

/**
 * Une strate de collines = une silhouette découpée (comme un décor de
 * théâtre en carton) avec un dégradé vertical vers la brume.
 */
function Ridge({ z, height, width = 140, color, haze, seed }: { z: number; height: number; width?: number; color: string; haze: string; seed: number }) {
  const geometry = useMemo(() => {
    const rng = createRng(seed)
    const s = new THREE.Shape()
    s.moveTo(-width / 2, GROUND_Y - 1)
    const phases = [rng.range(0, 6), rng.range(0, 6), rng.range(0, 6)]
    for (let x = -width / 2; x <= width / 2; x += width / 120) {
      const y =
        height * 0.55 +
        Math.sin(x * 0.06 + phases[0]) * height * 0.3 +
        Math.sin(x * 0.17 + phases[1]) * height * 0.15 +
        Math.sin(x * 0.45 + phases[2]) * height * 0.05
      s.lineTo(x, GROUND_Y + Math.max(y, 0.2))
    }
    s.lineTo(width / 2, GROUND_Y - 1)
    const g = new THREE.ShapeGeometry(s, 1)
    // Dégradé : la base se fond dans la brume.
    const pos = g.attributes.position
    const top = new THREE.Color(color)
    const bottom = new THREE.Color(haze)
    const colors = new Float32Array(pos.count * 3)
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      c.copy(bottom).lerp(top, THREE.MathUtils.clamp((pos.getY(i) - GROUND_Y) / height, 0, 1))
      colors.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [height, width, color, haze, seed])

  return (
    <mesh geometry={geometry} position={[0, 0, z]}>
      <meshBasicMaterial vertexColors />
    </mesh>
  )
}

/* ------------------------------------------------------------------------ */
/* Village                                                                  */
/* ------------------------------------------------------------------------ */

/** Toit japonais : pyramide à 4 pans légèrement retroussée (cône à 4 segments). */
function Roof({ width, height, y }: { width: number; height: number; y: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]} material={ext().roof}>
      <coneGeometry args={[width * 0.75, height, 4, 1]} />
    </mesh>
  )
}

/** Pagode à cinq étages, toits sombres et corps rouge. */
function Pagoda({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      {[0, 1, 2, 3, 4].map((i) => {
        const size = 2.2 - i * 0.3
        const y = i * 1.25
        return (
          <group key={i}>
            <mesh position={[0, y + 0.45, 0]} material={ext().red}>
              <boxGeometry args={[size * 0.62, 0.9, size * 0.62]} />
            </mesh>
            <Roof width={size} height={0.55} y={y + 1.05} />
          </group>
        )
      })}
      {/* Flèche (sōrin) */}
      <mesh position={[0, 7.2, 0]} material={ext().gold}>
        <cylinderGeometry args={[0.05, 0.08, 1.6, 6]} />
      </mesh>
    </group>
  )
}

/** Torii vermillon. */
function Torii({ position, rotationY = 0 }: { position: Vec3; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.1, 1.5, 0]} material={ext().vermilion}>
          <cylinderGeometry args={[0.13, 0.16, 3, 10]} />
        </mesh>
      ))}
      {/* Kasagi (linteau supérieur noir, légèrement incurvé) */}
      <mesh position={[0, 3.15, 0]} scale={[1, 1, 1]} material={ext().lintel}>
        <boxGeometry args={[3.4, 0.22, 0.32]} />
      </mesh>
      <mesh position={[0, 2.95, 0]} material={ext().vermilion}>
        <boxGeometry args={[3.1, 0.18, 0.26]} />
      </mesh>
      <mesh position={[0, 2.45, 0]} material={ext().vermilion}>
        <boxGeometry args={[2.7, 0.14, 0.18]} />
      </mesh>
    </group>
  )
}

/** Maison traditionnelle : murs clairs, toit sombre. */
function House({ position, rotationY = 0, scale = 1 }: { position: Vec3; rotationY?: number; scale?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.7, 0]} material={ext().wall}>
        <boxGeometry args={[2.2, 1.4, 1.6]} />
      </mesh>
      <mesh position={[0, 0.7, 0.81]} material={ext().door}>
        <boxGeometry args={[1.6, 0.8, 0.02]} />
      </mesh>
      <Roof width={2.4} height={0.9} y={1.85} />
    </group>
  )
}

/** Lanterne de pierre (tōrō). */
function StoneLantern({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} material={ext().stone}>
        <cylinderGeometry args={[0.08, 0.12, 0.7, 6]} />
      </mesh>
      <mesh position={[0, 0.8, 0]} material={ext().glow}>
        <boxGeometry args={[0.32, 0.24, 0.32]} />
      </mesh>
      <mesh position={[0, 1.02, 0]} rotation={[0, Math.PI / 4, 0]} material={ext().stoneFlat}>
        <coneGeometry args={[0.35, 0.25, 4]} />
      </mesh>
    </group>
  )
}

/** Cerisier en fleurs : tronc noueux et grappes roses en low-poly. */
function SakuraTree({ position, scale = 1, seed = 1 }: { position: Vec3; scale?: number; seed?: number }) {
  const blossoms = useMemo(() => {
    const rng = createRng(seed)
    return Array.from({ length: 11 }, () => ({
      p: [rng.range(-1.5, 1.5), rng.range(2.4, 3.8), rng.range(-1.2, 1.2)] as Vec3,
      r: rng.range(0.6, 1.05),
      material: rng.pick(ext().blossoms),
    }))
  }, [seed])
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]} rotation={[0, 0, 0.08]} material={ext().bark}>
        <cylinderGeometry args={[0.13, 0.22, 2.4, 7]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.45, 2.4, 0.1]} rotation={[0, 0, -s * 0.7]} material={ext().bark}>
          <cylinderGeometry args={[0.06, 0.1, 1.3, 6]} />
        </mesh>
      ))}
      {blossoms.map(({ p, r, material }, i) => (
        <mesh key={i} position={p} material={material}>
          <icosahedronGeometry args={[r, 0]} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------------ */
/* Composition                                                              */
/* ------------------------------------------------------------------------ */

export function Exterior() {
  const cx = WINDOW.centerX
  const z0 = BOUNDS.minZ
  return (
    <group>
      <Sky />
      <MountFuji position={[cx + 1.5, GROUND_Y - 1, z0 - 78]} />

      {/* Collines : du plus loin (brumeux, bleuté) au plus proche (vert sombre) */}
      <Ridge z={z0 - 55} height={5} color="#7f7fb3" haze="#dc9f92" seed={1} />
      <Ridge z={z0 - 40} height={4.5} color="#6a7fa6" haze="#d9a99c" seed={2} />
      <Ridge z={z0 - 30} height={3.2} color="#4c6a78" haze="#b99e95" seed={3} />

      {/* Lac qui reflète le couchant */}
      <mesh position={[cx, GROUND_Y + 0.02, z0 - 24]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 10]} />
        <meshBasicMaterial color="#f4b99a" />
      </mesh>

      {/* Sol : pelouse jusqu'au lac */}
      <mesh position={[cx, GROUND_Y, z0 - 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 18]} />
        <meshLambertMaterial color="#5d7d4f" />
      </mesh>

      {/* Village + premier plan, fusionnés pour ne coûter que quelques draw calls */}
      <StaticBatcher>
        <Pagoda position={[cx + 7, GROUND_Y, z0 - 19]} />
        <Torii position={[cx - 1.2, GROUND_Y, z0 - 13]} rotationY={0.15} />
        <StoneLantern position={[cx - 3, GROUND_Y, z0 - 12]} />
        <StoneLantern position={[cx + 0.8, GROUND_Y, z0 - 12]} />
        <House position={[cx - 7, GROUND_Y, z0 - 17]} rotationY={0.3} />
        <House position={[cx - 3.5, GROUND_Y, z0 - 19]} rotationY={-0.2} scale={0.9} />
        <House position={[cx + 3.2, GROUND_Y, z0 - 17.5]} rotationY={0.1} scale={1.1} />
        <House position={[cx + 11, GROUND_Y, z0 - 16]} rotationY={-0.4} />
        <SakuraTree position={[cx + 4.8, GROUND_Y, z0 - 6]} scale={0.9} seed={2} />
        <SakuraTree position={[cx - 5, GROUND_Y, z0 - 9]} scale={1.1} seed={5} />
        <SakuraTree position={[cx + 1.5, GROUND_Y, z0 - 15]} scale={0.8} seed={8} />
      </StaticBatcher>

      {/* Pétales qui flottent devant la fenêtre */}
      <Sparkles count={40} scale={[7, 3.5, 5]} position={[cx + 1, 2, z0 - 6]} size={5} speed={0.35} noise={1.5} color="#f9c3d2" opacity={0.9} />
    </group>
  )
}
