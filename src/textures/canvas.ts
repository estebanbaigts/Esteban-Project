import * as THREE from 'three'

/**
 * Outils de base pour peindre des textures en Canvas 2D.
 *
 * Toutes les textures de la chambre (parquet, posters, écrans, vue extérieure)
 * sont dessinées au chargement plutôt que téléchargées : zéro asset externe,
 * un style graphique homogène, et des visuels faciles à retoucher en code.
 */

export type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void

interface CanvasTextureOptions {
  /** Couleur (sRGB) ou donnée brute (rugosité, masque…). Défaut : couleur. */
  color?: boolean
  /** Répétition (UV) pour les textures qui se tuilent. */
  repeat?: [number, number]
  /** Filtrage anisotrope — utile pour les sols vus en incidence rasante. */
  anisotropy?: number
}

const cache = new Map<string, THREE.CanvasTexture>()

/**
 * Crée (ou récupère depuis le cache) une texture peinte.
 * La clé de cache permet de partager une même texture entre plusieurs meshes.
 */
export function paintTexture(
  key: string,
  width: number,
  height: number,
  draw: Draw,
  { color = true, repeat, anisotropy = 8 }: CanvasTextureOptions = {},
): THREE.CanvasTexture {
  const cached = cache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  draw(ctx, width, height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
  texture.anisotropy = anisotropy
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(repeat[0], repeat[1])
  }
  texture.needsUpdate = true

  cache.set(key, texture)
  return texture
}

/* ------------------------------------------------------------------------ */
/* Petites primitives de dessin réutilisées par les différentes textures    */
/* ------------------------------------------------------------------------ */

/** Rectangle à coins arrondis (rempli et/ou tracé selon l'appelant). */
export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/** Dégradé linéaire vertical en une ligne. */
export function verticalGradient(
  ctx: CanvasRenderingContext2D,
  y0: number,
  y1: number,
  stops: [number, string][],
) {
  const g = ctx.createLinearGradient(0, y0, 0, y1)
  stops.forEach(([offset, color]) => g.addColorStop(offset, color))
  return g
}

/** Texte avec la police d'affichage du projet (chargée dans index.html). */
export function displayFont(size: number, weight = 800) {
  return `${weight} ${size}px Fraunces, Georgia, serif`
}

/** Texte avec la police d'interface du projet. */
export function uiFont(size: number, weight = 500) {
  return `${weight} ${size}px "Space Grotesk", system-ui, sans-serif`
}

/** Grain léger appliqué sur une zone : casse l'aspect « vectoriel » trop propre. */
export function addGrain(ctx: CanvasRenderingContext2D, w: number, h: number, amount = 14) {
  const image = ctx.getImageData(0, 0, w, h)
  const data = image.data
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * amount
    data[i] += n
    data[i + 1] += n
    data[i + 2] += n
  }
  ctx.putImageData(image, 0, 0)
}
