import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { BOUNDS, LAYOUT, ROOM, WINDOW } from '@/config/room'
import { materials } from '@/materials/library'
import { Prop } from '@/physics/Prop'
import { grandPrixPosterTexture, greatWaveTexture } from '@/textures/artworks'
import { BookRow, BookStack } from '../props/Books'
import { GameController, Globe, Mug, WallSkateboard } from '../props/Decor'
import { AstronautFigurine, RubberDuck } from '../props/Figurines'
import { Poster } from '../props/Frame'
import { Croissant, Elephant, ManekiNeko, PizzaBox, RacingHelmet, Snowboard, SushiBoard, Surfboard, TukTuk } from '../props/Passions'
import { FloorLamp, PaperLantern } from '../props/Lamps'
import { Cactus, FiddleLeafFig, HangingPlanter, Monstera, SnakePlant, TrailingPothos } from '../props/Plants'

/**
 * Espace détente au centre et au sud de la pièce : tapis rond, pouf poire,
 * table basse, bibliothèque, lampadaire, suspension, grandes plantes et
 * décorations murales.
 */

/* ------------------------------------------------------------------------ */
/* Tapis, pouf, table basse                                                 */
/* ------------------------------------------------------------------------ */

function Rug() {
  const M = materials()
  return (
    <mesh position={[LAYOUT.rug.position[0], 0.006, LAYOUT.rug.position[2]]} material={M.rug} receiveShadow>
      <cylinderGeometry args={[1.25, 1.25, 0.012, 64]} />
    </mesh>
  )
}

/**
 * Pouf poire : une sphère déformée — base écrasée au sol, creux d'assise
 * au sommet, légère asymétrie pour l'aspect « affaissé ».
 */
function useBeanbagGeometry() {
  return useMemo(() => {
    const g = new THREE.SphereGeometry(0.45, 40, 28)
    const pos = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      // Écrase verticalement et élargit la base.
      v.y *= 0.72
      if (v.y < -0.1) v.y = -0.1 - (v.y + 0.1) * 0.35
      const spread = 1 + Math.max(0, -v.y) * 0.5
      v.x *= spread
      v.z *= spread
      // Creux d'assise, décentré vers l'arrière.
      const d = Math.hypot(v.x, v.z - 0.05)
      if (v.y > 0) v.y -= Math.max(0, 0.16 - d * 0.5) * 0.8
      // Dossier légèrement relevé.
      if (v.z < -0.1 && v.y > 0) v.y += -v.z * 0.12
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

function Beanbag() {
  const M = materials()
  const geometry = useBeanbagGeometry()
  return (
    <Prop position={LAYOUT.beanbag.position} rotationY={-2.4} colliders={[{ size: [0.8, 0.6, 0.8], position: [0, 0.3, 0] }]}>
      <mesh geometry={geometry} position={[0, 0.3, 0]} material={M.fabricOrange} castShadow receiveShadow />
    </Prop>
  )
}

function CoffeeTable() {
  const M = materials()
  const radius = 0.38
  const height = 0.38
  return (
    <Prop position={LAYOUT.coffeeTable.position} colliders={[{ size: [radius * 2, height + 0.05, radius * 2], position: [0, height / 2, 0] }]}>
      <mesh position={[0, height - 0.02, 0]} material={M.woodLight} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.04, 48]} />
      </mesh>
      <mesh position={[0, height - 0.045, 0]} material={M.woodMid}>
        <cylinderGeometry args={[radius - 0.02, radius - 0.02, 0.012, 48]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4
        return (
          <mesh key={i} position={[Math.cos(a) * 0.25, (height - 0.04) / 2, Math.sin(a) * 0.25]} rotation={[Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1]} material={M.woodMid} castShadow>
            <cylinderGeometry args={[0.022, 0.016, height - 0.04, 10]} />
          </mesh>
        )
      })}
      <group position={[0, height, 0]}>
        <GameController position={[0.1, 0, 0.08]} rotationY={0.5} />
        <Mug position={[-0.16, 0, 0.12]} color="ceramicGreen" />
        <SushiBoard position={[-0.02, 0, -0.16]} rotationY={-0.3} />
        <Croissant position={[0.2, 0, -0.08]} rotationY={0.4} />
      </group>
    </Prop>
  )
}

/* ------------------------------------------------------------------------ */
/* Bibliothèque                                                             */
/* ------------------------------------------------------------------------ */

const SHELF = { width: 1.5, height: 2.12, depth: 0.36, levels: [0.08, 0.5, 0.92, 1.34, 1.74, 2.1] }

function Bookshelf() {
  const M = materials()
  const { width, height, depth, levels } = SHELF
  const inner = width - 0.06
  const left = -inner / 2

  return (
    // Rotation 180° : le dos contre le mur sud, la façade vers la pièce (z local +).
    <Prop position={LAYOUT.bookshelf.position} rotationY={Math.PI} colliders={[{ size: [width, height, depth], position: [0, height / 2, 0] }]}>
      {/* Montants + fond */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * (width - 0.03)) / 2, height / 2, 0]} material={M.woodMid} castShadow receiveShadow>
          <boxGeometry args={[0.03, height, depth]} />
        </mesh>
      ))}
      <mesh position={[0, height / 2, -depth / 2 + 0.008]} material={M.woodDark} receiveShadow>
        <boxGeometry args={[width - 0.06, height, 0.016]} />
      </mesh>
      {/* Tablettes */}
      {levels.map((y) => (
        <mesh key={y} position={[0, y, 0]} material={M.woodMid} castShadow receiveShadow>
          <boxGeometry args={[inner, 0.03, depth]} />
        </mesh>
      ))}

      {/* Contenu, étage par étage (les y partent du dessus de chaque tablette) */}
      {/* Étage 1 : grands livres + boîtes */}
      <BookRow position={[left + 0.02, levels[0] + 0.015, 0]} width={0.62} maxHeight={0.36} seed={2} />
      <RoundedBox args={[0.34, 0.22, 0.28]} radius={0.015} position={[0.35, levels[0] + 0.125, 0.01]} material={M.fabricBeige} castShadow />
      <RoundedBox args={[0.26, 0.18, 0.26]} radius={0.015} position={[0.55, levels[0] + 0.105, 0.01]} material={M.plasticNavy} castShadow />

      {/* Étage 2 : livres + globe */}
      <BookRow position={[left + 0.02, levels[1] + 0.015, 0]} width={0.8} maxHeight={0.33} seed={3} />
      <TukTuk position={[0.2, levels[1] + 0.015, 0.04]} rotationY={-0.5} scale={1.3} />
      <Globe position={[0.5, levels[1] + 0.015, 0.02]} rotationY={0.4} />

      {/* Étage 3 : plante + figurines + livres couchés */}
      <TrailingPothos position={[left + 0.14, levels[2] + 0.015, 0.02]} drop={0.5} seed={11} />
      <BookStack position={[0.0, levels[2] + 0.015, 0.02]} count={4} seed={23} />
      <AstronautFigurine position={[0.0, levels[2] + 0.015 + 0.14, 0.02]} scale={1.2} />
      <BookRow position={[0.25, levels[2] + 0.015, 0]} width={0.44} maxHeight={0.3} seed={4} />

      {/* Étage 4 : rangée longue */}
      <BookRow position={[left + 0.02, levels[3] + 0.015, 0]} width={1.0} maxHeight={0.32} seed={5} />
      <Elephant position={[0.4, levels[3] + 0.015, 0.04]} rotationY={-0.4} scale={1.2} />
      <RubberDuck position={[0.6, levels[3] + 0.015, 0.05]} rotationY={-0.6} scale={1.2} />

      {/* Étage 5 : cactus + livres + boîte à souvenirs */}
      <Cactus position={[left + 0.12, levels[4] + 0.015, 0.02]} />
      <BookRow position={[left + 0.3, levels[4] + 0.015, 0]} width={0.5} maxHeight={0.3} seed={6} />
      <RoundedBox args={[0.3, 0.14, 0.22]} radius={0.012} position={[0.5, levels[4] + 0.085, 0.02]} material={M.plasticRed} castShadow />

      {/* Dessus : plante retombante */}
      <TrailingPothos position={[0.4, levels[5] + 0.015, 0.02]} drop={0.45} seed={14} />
      <RacingHelmet position={[-0.42, levels[5] + 0.015, 0.02]} rotationY={0.5} scale={0.95} />
    </Prop>
  )
}

/* ------------------------------------------------------------------------ */
/* Zone complète                                                            */
/* ------------------------------------------------------------------------ */

export function LoungeZone() {
  const posters = useMemo(() => ({ gp: grandPrixPosterTexture(), wave: greatWaveTexture() }), [])

  return (
    <>
      <Rug />
      <Beanbag />
      <CoffeeTable />
      <Bookshelf />

      <Prop position={LAYOUT.floorLamp.position} colliders={[{ size: [0.4, 1.6, 0.4], position: [0, 0.8, 0] }]}>
        <FloorLamp />
      </Prop>
      <PaperLantern position={[LAYOUT.coffeeTable.position[0], ROOM.height - 0.55, LAYOUT.coffeeTable.position[2]]} cord={0.35} />

      {/* Grande monstera entre le bureau et la fenêtre */}
      <Prop position={[-0.28, 0, BOUNDS.minZ + 0.38]} colliders={[{ size: [0.5, 1, 0.5], position: [0, 0.5, 0] }]}>
        <Monstera rotationY={0.6} seed={4} scale={1.05} />
      </Prop>

      {/* --- Végétation supplémentaire : la chambre est une petite jungle --- */}
      {/* Ficus lyre entre l'espace software et la bibliothèque */}
      <Prop position={[-1.3, 0, BOUNDS.maxZ - 0.38]} colliders={[{ size: [0.45, 1.6, 0.45], position: [0, 0.8, 0] }]}>
        <FiddleLeafFig rotationY={0.8} />
      </Prop>
      {/* Seconde monstera dans l'angle sud-est, près de la porte */}
      <Prop position={[BOUNDS.maxX - 0.4, 0, 2.05]} colliders={[{ size: [0.5, 1, 0.5], position: [0, 0.5, 0] }]}>
        <Monstera rotationY={2.2} seed={12} scale={0.9} />
      </Prop>
      {/* Sansevieria sous le coin horreur */}
      <Prop position={[BOUNDS.minX + 0.3, 0, -1.75]} colliders={[{ size: [0.4, 0.8, 0.4], position: [0, 0.4, 0] }]}>
        <SnakePlant seed={15} scale={0.95} />
      </Prop>
      {/* Suspensions en macramé accrochées au plafond */}
      <HangingPlanter position={[0.12, ROOM.height, BOUNDS.minZ + 0.4]} drop={0.62} seed={31} />
      <HangingPlanter position={[2.6, ROOM.height, BOUNDS.minZ + 0.42]} drop={0.55} seed={32} />
      <HangingPlanter position={[BOUNDS.minX + 0.35, ROOM.height, BOUNDS.maxZ - 0.35]} drop={0.6} seed={33} />

      {/* Plantes sur le rebord de fenêtre */}
      <TrailingPothos position={[WINDOW.centerX, WINDOW.sillY, BOUNDS.minZ + 0.04]} drop={0.32} seed={27} />
      <Cactus position={[WINDOW.centerX - 0.55, WINDOW.sillY, BOUNDS.minZ + 0.05]} scale={1.2} />
      <ManekiNeko position={[WINDOW.centerX + 0.45, WINDOW.sillY, BOUNDS.minZ + 0.07]} rotationY={-0.2} scale={1.4} />

      {/* Décorations murales */}
      <Poster position={[2.75, 1.68, BOUNDS.minZ]} size={[0.4, 0.56]} texture={posters.wave} tilt={-0.02} />
      <Poster position={[1.55, 1.62, BOUNDS.maxZ]} rotationY={Math.PI} size={[0.46, 0.65]} texture={posters.gp} tilt={0.025} />
      <WallSkateboard position={[BOUNDS.maxX, 1.6, 2.4]} rotationY={-Math.PI / 2} />

      {/* Passions : glisse et cuisine */}
      <Snowboard position={[BOUNDS.maxX, 1.55, 2.78]} rotationY={-Math.PI / 2} />
      <Surfboard position={[LAYOUT.bookshelf.position[0], 2.48, BOUNDS.maxZ]} rotationY={Math.PI} />
      {/* Boîte à pizza posée au sol à côté du pouf : soirée jeux vidéo */}
      <PizzaBox position={[1.0, 0, 0.55]} rotationY={-0.9} />
    </>
  )
}
