/**
 * Dimensions et implantation de la chambre.
 *
 * Unités : 1 unité = 1 mètre. Origine au centre du sol.
 *   - X : ouest (-) → est (+)
 *   - Y : sol (0) → plafond
 *   - Z : nord (-) → sud (+)
 *
 * Chaque zone de la pièce lit ses coordonnées ici : déplacer un meuble ne
 * demande jamais de fouiller dans les composants. Le plan est détaillé dans
 * docs/ART_DIRECTION.md §3.
 */

export type Vec3 = [number, number, number]

export const ROOM = {
  width: 7,
  depth: 6,
  height: 2.9,
  /** Épaisseur des murs (construits à l'extérieur du volume intérieur). */
  wallThickness: 0.2,
  /** Hauteur du soubassement vert sauge + cimaise. */
  wainscotHeight: 0.95,
} as const

/** Limites intérieures de la pièce (faces internes des murs). */
export const BOUNDS = {
  minX: -ROOM.width / 2,
  maxX: ROOM.width / 2,
  minZ: -ROOM.depth / 2,
  maxZ: ROOM.depth / 2,
} as const

/** Fenêtre percée dans le mur nord. */
export const WINDOW = {
  centerX: 1.25,
  width: 1.7,
  sillY: 0.95,
  topY: 2.35,
} as const

/** Porte percée dans le mur sud. */
export const DOOR = {
  centerX: 2.55,
  width: 0.95,
  height: 2.12,
} as const

/** Paramètres du joueur (vue subjective). */
export const PLAYER = {
  eyeHeight: 1.62,
  radius: 0.28,
  walkSpeed: 2.3,
  runSpeed: 3.8,
  /** Point d'apparition (x, z) près de la porte. */
  spawn: [1.65, 2.05] as [number, number],
  /** Orientation initiale (degrés) : regarde le bureau et la fenêtre en diagonale. */
  spawnYaw: 28,
  spawnPitch: -6,
} as const

/** Implantation des zones (position du « pied » de chaque ensemble). */
export const LAYOUT = {
  desk: { position: [-1.85, 0, BOUNDS.minZ + 0.42] as Vec3 },
  deskChair: { position: [-1.75, 0, -1.78] as Vec3, rotationY: 0.25 },
  radiator: { position: [WINDOW.centerX, 0, BOUNDS.minZ + 0.07] as Vec3 },

  projectWall: { x: BOUNDS.minX, centerZ: 0.25 },
  credenza: { position: [BOUNDS.minX + 0.25, 0, 0.3] as Vec3 },

  bed: { position: [BOUNDS.maxX - 1.02, 0, -0.45] as Vec3 },
  photoWall: { x: BOUNDS.maxX, centerZ: -0.45 },

  softwareCorner: { position: [-2.5, 0, BOUNDS.maxZ - 0.3] as Vec3 },
  bookshelf: { position: [-0.15, 0, BOUNDS.maxZ - 0.2] as Vec3 },
  floorLamp: { position: [1.15, 0, BOUNDS.maxZ - 0.35] as Vec3 },

  rug: { position: [-0.55, 0, 0.35] as Vec3 },
  beanbag: { position: [0.35, 0, 1.15] as Vec3 },
  coffeeTable: { position: [-0.65, 0, 0.25] as Vec3 },
} as const
