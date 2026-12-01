import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Construction de murs percés (fenêtre, porte) à partir de simples boîtes.
 *
 * Plutôt que d'utiliser des formes avec trous (triangulation capricieuse quand
 * une ouverture touche le bord, comme une porte), on découpe chaque bande de
 * mur en colonnes verticales aux bords des ouvertures, puis on ne garde que
 * les morceaux non couverts. Toutes les boîtes d'une bande sont fusionnées en
 * une seule géométrie → un seul draw call par bande.
 *
 * Repère local d'un mur : x le long du mur (centré), y vers le haut,
 * z = 0 sur la face intérieure et z > 0 vers l'intérieur de la pièce.
 */

export interface Opening {
  x0: number
  x1: number
  y0: number
  y1: number
}

/** Intervalle [a, b]. */
type Span = [number, number]

/** Soustrait une liste d'intervalles d'un intervalle de base. */
function subtractSpans(base: Span, cuts: Span[]): Span[] {
  let result: Span[] = [base]
  for (const [c0, c1] of cuts) {
    result = result.flatMap(([a, b]) => {
      if (c1 <= a || c0 >= b) return [[a, b] as Span]
      const parts: Span[] = []
      if (c0 > a) parts.push([a, c0])
      if (c1 < b) parts.push([c1, b])
      return parts
    })
  }
  return result.filter(([a, b]) => b - a > 1e-4)
}

/**
 * Rectangles (x0, x1, y0, y1) couvrant une bande horizontale [y0, y1] d'un mur
 * de longueur `length`, privée des ouvertures.
 */
export function bandRects(length: number, [y0, y1]: Span, openings: Opening[]) {
  // Abscisses de découpe : bords du mur + bords des ouvertures.
  const xs = [-length / 2, length / 2, ...openings.flatMap((o) => [o.x0, o.x1])]
    .filter((x) => x >= -length / 2 && x <= length / 2)
    .sort((a, b) => a - b)

  const rects: Opening[] = []
  for (let i = 0; i < xs.length - 1; i++) {
    const [xa, xb] = [xs[i], xs[i + 1]]
    if (xb - xa < 1e-4) continue
    const mid = (xa + xb) / 2
    // Ouvertures qui recouvrent cette colonne.
    const cuts = openings.filter((o) => mid > o.x0 && mid < o.x1).map((o) => [o.y0, o.y1] as Span)
    for (const [ya, yb] of subtractSpans([y0, y1], cuts)) rects.push({ x0: xa, x1: xb, y0: ya, y1: yb })
  }
  return rects
}

/** Géométrie fusionnée d'une bande de mur d'épaisseur `thickness`. */
export function wallBandGeometry(length: number, band: Span, openings: Opening[], thickness: number) {
  const parts = bandRects(length, band, openings).map(({ x0, x1, y0, y1 }) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, thickness)
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, -thickness / 2)
    return g
  })
  return mergeGeometries(parts)
}

/**
 * Segments horizontaux (x0, x1) d'une moulure posée à la hauteur `y`
 * (plinthe, cimaise) en sautant les ouvertures qu'elle traverse.
 */
export function moldingSegments(length: number, y: number, openings: Opening[]): Span[] {
  const cuts = openings.filter((o) => y >= o.y0 && y <= o.y1).map((o) => [o.x0, o.x1] as Span)
  return subtractSpans([-length / 2, length / 2], cuts)
}
