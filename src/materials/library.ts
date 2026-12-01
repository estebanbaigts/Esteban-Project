import * as THREE from 'three'
import { ROOM } from '@/config/room'
import { palette } from '@/theme/palette'
import {
  blanketTexture,
  fabricTexture,
  floorTexture,
  plasterTexture,
  rugTexture,
  woodGrainTexture,
} from '@/textures/surfaces'

/**
 * Bibliothèque de matériaux partagés.
 *
 * Pourquoi une bibliothèque plutôt que des `<meshStandardMaterial>` inline ?
 *  - un même matériau = un seul programme shader compilé et un seul upload GPU ;
 *  - la direction artistique se règle à un seul endroit (rugosité du bois,
 *    teinte des tissus…) ;
 *  - les composants restent lisibles : `material={M.woodMid}`.
 *
 * Les matériaux sont créés paresseusement au premier appel (il faut un
 * `document` pour peindre les textures) puis réutilisés.
 */

type Std = THREE.MeshStandardMaterial

/** Bois teinté par la texture de veinage commune. */
function wood(color: string, roughness = 0.62): Std {
  return new THREE.MeshStandardMaterial({ color, roughness, map: woodGrainTexture() })
}

/** Tissu mat avec trame fine. */
function fabric(color: string): Std {
  return new THREE.MeshStandardMaterial({ color, roughness: 1, map: fabricTexture() })
}

/** Plastique / céramique / peinture : aplat légèrement satiné. */
function matte(color: string, roughness = 0.55, metalness = 0): Std {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

function createLibrary() {
  return {
    // --- Architecture ---------------------------------------------------
    floor: new THREE.MeshStandardMaterial({
      map: floorTexture([ROOM.width / 2, ROOM.depth / 2]),
      roughness: 0.62,
    }),
    wallCream: new THREE.MeshStandardMaterial({ color: palette.wallCream, map: plasterTexture(), roughness: 0.95 }),
    wallSage: new THREE.MeshStandardMaterial({ color: palette.wallSage, roughness: 0.85 }),
    ceiling: new THREE.MeshStandardMaterial({ color: palette.ceiling, roughness: 1 }),
    trim: wood(palette.woodDark, 0.55),
    exterior: matte('#c9b59a', 1),

    // --- Bois -------------------------------------------------------------
    woodLight: wood(palette.woodLight),
    woodMid: wood(palette.woodMid),
    woodDark: wood(palette.woodDark),
    woodDeep: wood(palette.woodDeep, 0.5),

    // --- Tissus -----------------------------------------------------------
    fabricMustard: fabric(palette.mustard),
    fabricCream: fabric(palette.cream),
    fabricBeige: fabric(palette.beige),
    fabricNavy: fabric(palette.navy),
    fabricOrange: fabric(palette.orange),
    fabricBurnt: fabric(palette.burnt),
    fabricGreen: fabric(palette.green),
    fabricPink: fabric(palette.pink),
    rug: new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }),
    blanket: new THREE.MeshStandardMaterial({ map: blanketTexture(), roughness: 1 }),

    // --- Céramiques, plastiques, peintures --------------------------------
    terracotta: matte(palette.terracotta, 0.8),
    ceramicCream: matte(palette.cream, 0.35),
    ceramicGreen: matte(palette.green, 0.35),
    ceramicBlue: matte(palette.blue, 0.35),
    paintWhite: matte(palette.white, 0.45),
    plasticBlack: matte('#2a2626', 0.5),
    plasticDark: matte(palette.charcoal, 0.45),
    plasticCream: matte(palette.cream, 0.4),
    plasticOrange: matte(palette.orange, 0.45),
    plasticRed: matte(palette.red, 0.45),
    plasticBlue: matte(palette.blue, 0.45),
    plasticGreen: matte(palette.green, 0.45),
    plasticMustard: matte(palette.mustard, 0.45),
    plasticPink: matte(palette.pink, 0.45),
    plasticNavy: matte(palette.navy, 0.45),
    plasticViolet: matte(palette.violet, 0.45),
    deskMat: matte(palette.navy, 0.95),
    soil: matte('#4a3226', 1),
    ink: matte(palette.ink, 0.6),

    // --- Métaux ------------------------------------------------------------
    metal: matte(palette.metal, 0.35, 0.7),
    metalDark: matte('#3b3735', 0.4, 0.6),
    brass: matte('#d6a64f', 0.3, 0.85),

    // --- Végétal ----------------------------------------------------------
    leaf: new THREE.MeshStandardMaterial({ color: palette.leaf, roughness: 0.6, side: THREE.DoubleSide }),
    leafDark: new THREE.MeshStandardMaterial({ color: palette.leafDark, roughness: 0.6, side: THREE.DoubleSide }),
    leafLight: new THREE.MeshStandardMaterial({ color: '#7fb069', roughness: 0.6, side: THREE.DoubleSide }),
    cactus: matte('#6a9f5b', 0.7),

    // --- Verre & lumière --------------------------------------------------
    glass: new THREE.MeshStandardMaterial({
      color: '#dff0ff',
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
    /** Abat-jour : émissif doux (l'ampoule « traverse » le papier). */
    lampShade: new THREE.MeshStandardMaterial({
      color: palette.paper,
      emissive: palette.lampGlow,
      emissiveIntensity: 0.7,
      roughness: 1,
      side: THREE.DoubleSide,
    }),
    /** Ampoule : très émissive → déclenche le bloom. */
    bulb: new THREE.MeshStandardMaterial({
      color: '#fff3dc',
      emissive: '#ffcf8f',
      emissiveIntensity: 4,
      toneMapped: false,
    }),
  }
}

export type MaterialLibrary = ReturnType<typeof createLibrary>

let library: MaterialLibrary | null = null

/** Accès à la bibliothèque (créée une seule fois). */
export function materials(): MaterialLibrary {
  library ??= createLibrary()
  return library
}

/**
 * Crée un matériau d'écran à partir d'une texture : la texture sert à la fois
 * de couleur et d'émission, pour que l'écran reste lisible même dans l'ombre.
 */
export function screenMaterial(texture: THREE.Texture, intensity = 1.25) {
  return new THREE.MeshStandardMaterial({
    color: '#000000',
    emissive: '#ffffff',
    emissiveMap: texture,
    emissiveIntensity: intensity,
    roughness: 0.3,
  })
}

/** Matériau d'œuvre imprimée (poster, tirage photo) : mat, non émissif. */
export function printMaterial(texture: THREE.Texture) {
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8 })
}
