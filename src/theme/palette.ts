/**
 * Palette de la chambre — source de vérité unique des couleurs.
 *
 * Toutes les couleurs de la scène (matériaux, textures peintes, UI) piochent
 * ici : changer une teinte se fait en un seul endroit et l'ensemble reste
 * cohérent. Voir docs/ART_DIRECTION.md §2.
 */
export const palette = {
  // Bois
  woodLight: '#d9a066',
  woodMid: '#b4743f',
  woodDark: '#6e4127',
  woodDeep: '#4a2b1b',

  // Architecture
  wallCream: '#f1e2c8',
  wallSage: '#8fae86',
  ceiling: '#f6ead6',

  // Textiles & neutres
  beige: '#e6d3b3',
  cream: '#fbf1e1',
  paper: '#fff8ec',

  // Couleurs principales
  orange: '#f3a35c',
  burnt: '#d9703a',
  green: '#5f9e6e',
  leaf: '#4f8a55',
  leafDark: '#356b43',
  blue: '#4f7cac',
  navy: '#2f3f66',
  red: '#d4524a',

  // Accents vifs
  mustard: '#f2c14e',
  pink: '#f0a3b5',
  violet: '#7b5ea7',
  cyan: '#5fd0d6',

  // Utilitaires
  ink: '#2b1d16',
  charcoal: '#3a3330',
  terracotta: '#c8693f',
  metal: '#b9b3aa',
  white: '#fffaf2',

  // Lumière
  sun: '#ffb46b',
  lampGlow: '#ffc78a',
} as const

export type PaletteKey = keyof typeof palette
