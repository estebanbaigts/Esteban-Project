import type { ProjectId } from '@/config/projects'
import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'
import { addGrain, displayFont, paintTexture, uiFont, verticalGradient, type Draw } from './canvas'

/**
 * Œuvres accrochées aux murs : visuels des 5 projets, collage photo d'Ilan
 * Varo, posters décoratifs et polaroïds.
 *
 * Chaque projet possède une composition graphique propre (voir
 * docs/ART_DIRECTION.md §6) mais partage la même grammaire : grand titre en
 * Fraunces, numéro de projet, petite légende — comme une série d'affiches.
 */

/** Résolution des œuvres : pixels par mètre réel. */
const PX_PER_METER = 900

/** Cartouche commun en bas de chaque affiche projet. */
function projectCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { title, index, tagline, ink, accent }: { title: string; index: number; tagline: string; ink: string; accent: string },
) {
  const margin = w * 0.07
  ctx.fillStyle = ink
  ctx.font = displayFont(Math.min(w * 0.16, h * 0.13))
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(title, margin, h - margin * 1.25)

  ctx.font = uiFont(Math.min(w * 0.04, 34), 500)
  ctx.globalAlpha = 0.85
  ctx.fillText(tagline.toUpperCase(), margin, h - margin * 0.55)
  ctx.globalAlpha = 1

  // Numéro de projet dans une pastille.
  const r = Math.min(w, h) * 0.055
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(w - margin - r, margin + r, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = ink
  ctx.font = uiFont(r * 0.95, 700)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(index).padStart(2, '0'), w - margin - r, margin + r + 1)
  ctx.textAlign = 'left'
}

/* ------------------------------------------------------------------------ */
/* Compositions des projets                                                 */
/* ------------------------------------------------------------------------ */

const drawSummit: Draw = (ctx, w, h) => {
  // Ciel de coucher de soleil.
  ctx.fillStyle = verticalGradient(ctx, 0, h, [
    [0, '#ffd9a0'], [0.45, '#f6a36b'], [0.75, palette.pink], [1, '#f6c3b0'],
  ])
  ctx.fillRect(0, 0, w, h)

  // Soleil.
  ctx.fillStyle = '#fff1c9'
  ctx.beginPath()
  ctx.arc(w * 0.68, h * 0.4, h * 0.13, 0, Math.PI * 2)
  ctx.fill()

  // Chaînes de montagnes en strates, du plus lointain au plus proche.
  const layers = ['#e98a6a', '#c76a6a', '#8a5577', palette.navy, '#1f2a47']
  layers.forEach((color, i) => {
    const rng = createRng(100 + i)
    const base = h * (0.42 + i * 0.09)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, h)
    ctx.lineTo(0, base)
    let x = 0
    while (x < w) {
      const step = rng.range(w * 0.06, w * 0.16)
      const peak = base - rng.range(h * 0.04, h * (0.16 - i * 0.015))
      ctx.lineTo(x + step / 2, peak)
      x += step
      ctx.lineTo(x, base + rng.range(-h * 0.02, h * 0.02))
    }
    ctx.lineTo(w, h)
    ctx.closePath()
    ctx.fill()
  })

  // Neige sur le sommet principal + drapeau planté : le « summit ».
  const px = w * 0.38
  const py = h * 0.36
  ctx.fillStyle = '#5a3d63'
  ctx.beginPath()
  ctx.moveTo(px - w * 0.2, h * 0.62)
  ctx.lineTo(px, py)
  ctx.lineTo(px + w * 0.22, h * 0.62)
  ctx.fill()
  ctx.fillStyle = palette.cream
  ctx.beginPath()
  ctx.moveTo(px - w * 0.055, py + h * 0.07)
  ctx.lineTo(px, py)
  ctx.lineTo(px + w * 0.06, py + h * 0.075)
  ctx.lineTo(px + w * 0.02, py + h * 0.06)
  ctx.lineTo(px - w * 0.01, py + h * 0.08)
  ctx.fill()
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(px, py)
  ctx.lineTo(px, py - h * 0.1)
  ctx.stroke()
  ctx.fillStyle = palette.red
  ctx.beginPath()
  ctx.moveTo(px, py - h * 0.1)
  ctx.lineTo(px + w * 0.05, py - h * 0.08)
  ctx.lineTo(px, py - h * 0.06)
  ctx.fill()

  projectCaption(ctx, w, h, { title: 'SUMMIT', index: 1, tagline: 'Reach higher', ink: palette.cream, accent: palette.mustard })
  addGrain(ctx, w, h, 12)
}

const drawAutomata: Draw = (ctx, w, h) => {
  ctx.fillStyle = palette.cream
  ctx.fillRect(0, 0, w, h)

  // Règle 30 de Wolfram : chaque ligne dérive de la précédente.
  const cols = 41
  const cell = w / cols
  const rows = Math.floor((h * 0.74) / cell)
  let row: number[] = Array.from({ length: cols }, (_, i) => (i === Math.floor(cols / 2) ? 1 : 0))
  const rule = 30
  for (let r = 0; r < rows; r++) {
    row.forEach((alive, c) => {
      if (!alive) return
      // Dégradé du rouge vers l'orange au fil des générations.
      ctx.fillStyle = r < rows * 0.5 ? palette.red : r < rows * 0.8 ? palette.burnt : palette.orange
      ctx.fillRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2)
    })
    row = row.map((_, i) => {
      const l = row[(i - 1 + cols) % cols]
      const m = row[i]
      const rr = row[(i + 1) % cols]
      return (rule >> ((l << 2) | (m << 1) | rr)) & 1
    })
  }

  projectCaption(ctx, w, h, { title: 'AUTOMATA', index: 2, tagline: 'Rule 30 · cellular life', ink: palette.ink, accent: palette.mustard })
  addGrain(ctx, w, h, 10)
}

const drawVoid: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#0c0a14'
  ctx.fillRect(0, 0, w, h)

  // Champ d'étoiles.
  const rng = createRng(5)
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = `rgba(255,255,255,${rng.range(0.2, 0.9)})`
    ctx.fillRect(rng.range(0, w), rng.range(0, h), rng.range(1, 3), rng.range(1, 3))
  }

  const cx = w / 2
  const cy = h * 0.42
  // Halo.
  const halo = ctx.createRadialGradient(cx, cy, w * 0.1, cx, cy, w * 0.45)
  halo.addColorStop(0, 'rgba(160, 110, 255, 0.55)')
  halo.addColorStop(1, 'rgba(60, 20, 120, 0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, w, h)

  // Disque d'accrétion : ellipses empilées violet → cyan.
  for (let i = 0; i < 26; i++) {
    const t = i / 25
    ctx.strokeStyle = `hsla(${270 - t * 90}, 90%, ${60 + t * 15}%, ${0.75 - t * 0.4})`
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.ellipse(cx, cy, w * (0.17 + t * 0.16), w * (0.05 + t * 0.045), -0.25, 0, Math.PI * 2)
    ctx.stroke()
  }
  // Horizon des événements.
  ctx.fillStyle = '#000'
  ctx.beginPath()
  ctx.arc(cx, cy, w * 0.13, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 220, 255, 0.9)'
  ctx.lineWidth = 3
  ctx.stroke()

  projectCaption(ctx, w, h, { title: 'VOID', index: 3, tagline: 'Into the dark', ink: '#efe6ff', accent: palette.cyan })
  addGrain(ctx, w, h, 8)
}

const drawOrbital: Draw = (ctx, w, h) => {
  ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#2d4f86'], [1, palette.navy]])
  ctx.fillRect(0, 0, w, h)

  const cx = w * 0.5
  const cy = h * 0.4
  // Orbites elliptiques inclinées.
  ctx.strokeStyle = 'rgba(255, 241, 214, 0.55)'
  ctx.lineWidth = 3
  ;[0.3, 0.42, 0.55].forEach((r, i) => {
    ctx.setLineDash(i === 1 ? [10, 10] : [])
    ctx.beginPath()
    ctx.ellipse(cx, cy, w * r, w * r * 0.38, -0.35, 0, Math.PI * 2)
    ctx.stroke()
  })
  ctx.setLineDash([])

  // Planète avec ombrage.
  const planet = ctx.createRadialGradient(cx - w * 0.06, cy - w * 0.06, 0, cx, cy, w * 0.18)
  planet.addColorStop(0, '#ffd08a')
  planet.addColorStop(0.7, palette.orange)
  planet.addColorStop(1, palette.burnt)
  ctx.fillStyle = planet
  ctx.beginPath()
  ctx.arc(cx, cy, w * 0.17, 0, Math.PI * 2)
  ctx.fill()
  // Bandes de la planète.
  ctx.save()
  ctx.clip()
  ctx.fillStyle = 'rgba(180, 80, 40, 0.35)'
  ;[-0.06, 0.02, 0.09].forEach((o) => ctx.fillRect(cx - w * 0.2, cy + w * o, w * 0.4, w * 0.025))
  ctx.restore()

  // Satellites.
  const moons: [number, number, string][] = [
    [0.3, 0.6, palette.cream], [0.42, 2.4, palette.cyan], [0.55, 4.1, palette.pink],
  ]
  moons.forEach(([r, a, color]) => {
    const x = cx + Math.cos(a) * w * r * Math.cos(-0.35) - Math.sin(a) * w * r * 0.38 * Math.sin(-0.35)
    const y = cy + Math.cos(a) * w * r * Math.sin(-0.35) + Math.sin(a) * w * r * 0.38 * Math.cos(-0.35)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, w * 0.028, 0, Math.PI * 2)
    ctx.fill()
  })

  projectCaption(ctx, w, h, { title: 'ORBITAL', index: 4, tagline: 'Gravity playground', ink: palette.cream, accent: palette.orange })
  addGrain(ctx, w, h, 10)
}

const drawNexus: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#e9efe0'
  ctx.fillRect(0, 0, w, h)

  // Nœuds disposés aléatoirement, reliés à leurs voisins proches.
  const rng = createRng(42)
  const nodes = Array.from({ length: 26 }, () => ({
    x: rng.range(w * 0.08, w * 0.92),
    y: rng.range(h * 0.1, h * 0.62),
    r: rng.range(5, 13),
  }))
  ctx.strokeStyle = 'rgba(47, 63, 102, 0.45)'
  ctx.lineWidth = 2
  nodes.forEach((a, i) =>
    nodes.slice(i + 1).forEach((b) => {
      if (Math.hypot(a.x - b.x, a.y - b.y) < w * 0.2) {
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
    }),
  )
  nodes.forEach((n, i) => {
    ctx.fillStyle = i % 5 === 0 ? palette.burnt : i % 2 ? palette.green : palette.blue
    ctx.beginPath()
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
    ctx.fill()
  })
  // Nœud central (le « nexus »).
  ctx.fillStyle = palette.navy
  ctx.beginPath()
  ctx.arc(w * 0.5, h * 0.36, 22, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = palette.navy
  ctx.lineWidth = 3
  nodes.slice(0, 6).forEach((n) => {
    ctx.beginPath()
    ctx.moveTo(w * 0.5, h * 0.36)
    ctx.lineTo(n.x, n.y)
    ctx.stroke()
  })

  projectCaption(ctx, w, h, { title: 'NEXUS', index: 5, tagline: 'Everything is connected', ink: palette.navy, accent: palette.green })
  addGrain(ctx, w, h, 10)
}

const PROJECT_DRAWERS: Record<ProjectId, Draw> = {
  summit: drawSummit,
  automata: drawAutomata,
  void: drawVoid,
  orbital: drawOrbital,
  nexus: drawNexus,
}

/** Texture d'un projet, à la résolution adaptée à la taille du cadre. */
export function projectArtTexture(id: ProjectId, [width, height]: [number, number]) {
  return paintTexture(`project-${id}`, Math.round(width * PX_PER_METER), Math.round(height * PX_PER_METER), PROJECT_DRAWERS[id])
}

/* ------------------------------------------------------------------------ */
/* Espace photographie : Ilan Varo                                          */
/* ------------------------------------------------------------------------ */

/** Une « photo » stylisée : paysages et ambiances peints en quelques formes. */
type PhotoScene = 'dunes' | 'sea' | 'city' | 'forest' | 'portrait'

function drawPhoto(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, scene: PhotoScene) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.translate(x, y)
  const rng = createRng(scene.length * 13)

  switch (scene) {
    case 'dunes': {
      ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#f7c98b'], [0.5, '#f29a6b'], [1, '#c76a4a']])
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#fff0c8'
      ctx.beginPath()
      ctx.arc(w * 0.7, h * 0.35, h * 0.09, 0, Math.PI * 2)
      ctx.fill()
      ;['#d98455', '#b8603f', '#8c4532'].forEach((c, i) => {
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.moveTo(0, h)
        ctx.lineTo(0, h * (0.55 + i * 0.12))
        ctx.quadraticCurveTo(w * 0.4, h * (0.4 + i * 0.12), w, h * (0.6 + i * 0.1))
        ctx.lineTo(w, h)
        ctx.fill()
      })
      break
    }
    case 'sea': {
      ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#9cc6e0'], [0.55, '#f4d9b8'], [0.56, '#3f6f99'], [1, '#22476b']])
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'
      ctx.lineWidth = 2
      for (let i = 0; i < 14; i++) {
        const yy = h * rng.range(0.6, 0.98)
        ctx.beginPath()
        ctx.moveTo(rng.range(0, w), yy)
        ctx.lineTo(rng.range(0, w), yy)
        ctx.stroke()
      }
      // Petit voilier.
      ctx.fillStyle = '#fff8ec'
      ctx.beginPath()
      ctx.moveTo(w * 0.3, h * 0.54)
      ctx.lineTo(w * 0.3, h * 0.36)
      ctx.lineTo(w * 0.38, h * 0.54)
      ctx.fill()
      break
    }
    case 'city': {
      ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#1d2140'], [1, '#4a3a68']])
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 12; i++) {
        const bw = rng.range(w * 0.06, w * 0.14)
        const bh = rng.range(h * 0.25, h * 0.75)
        const bx = rng.range(-10, w)
        ctx.fillStyle = '#141629'
        ctx.fillRect(bx, h - bh, bw, bh)
        ctx.fillStyle = 'rgba(255, 200, 120, 0.85)'
        for (let k = 0; k < 10; k++) {
          if (rng.next() > 0.45) ctx.fillRect(bx + rng.range(2, bw - 6), h - rng.range(6, bh - 6), 3, 4)
        }
      }
      break
    }
    case 'forest': {
      ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#d7e6c8'], [1, '#8fb28a']])
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 18; i++) {
        const tx = rng.range(0, w)
        const th = rng.range(h * 0.4, h * 0.9)
        ctx.fillStyle = rng.pick(['#2f5d3a', '#3e7349', '#24492e'])
        ctx.beginPath()
        ctx.moveTo(tx, h - th)
        ctx.lineTo(tx - th * 0.22, h)
        ctx.lineTo(tx + th * 0.22, h)
        ctx.fill()
      }
      // Brume.
      ctx.fillStyle = 'rgba(255,255,255,0.25)'
      ctx.fillRect(0, h * 0.55, w, h * 0.2)
      break
    }
    case 'portrait': {
      ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#e8b48f'], [1, '#b8705a']])
      ctx.fillRect(0, 0, w, h)
      // Silhouette en contre-jour.
      ctx.fillStyle = '#3a2420'
      ctx.beginPath()
      ctx.arc(w * 0.5, h * 0.42, w * 0.17, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(w * 0.5, h * 1.02, w * 0.42, h * 0.4, 0, 0, Math.PI * 2)
      ctx.fill()
      break
    }
  }
  ctx.restore()
}

/** Grand cadre « Ilan Varo — Photographe » : collage de 5 tirages. */
export function photoCollageTexture([width, height]: [number, number]) {
  return paintTexture('photo-collage', Math.round(width * PX_PER_METER), Math.round(height * PX_PER_METER), (ctx, w, h) => {
    ctx.fillStyle = palette.paper
    ctx.fillRect(0, 0, w, h)

    const m = w * 0.04
    const gap = w * 0.018
    const headerH = h * 0.16
    const areaH = h - headerH - m * 1.4

    // Grand tirage à gauche, 4 petits en grille à droite.
    const bigW = (w - m * 2) * 0.48
    drawPhoto(ctx, m, m, bigW, areaH, 'dunes')
    const smallW = (w - m * 2 - bigW - gap * 2) / 2
    const smallH = (areaH - gap) / 2
    const scenes: PhotoScene[] = ['sea', 'city', 'forest', 'portrait']
    scenes.forEach((scene, i) => {
      drawPhoto(ctx, m + bigW + gap + (i % 2) * (smallW + gap), m + Math.floor(i / 2) * (smallH + gap), smallW, smallH, scene)
    })

    // Signature.
    ctx.fillStyle = palette.ink
    ctx.font = displayFont(headerH * 0.48, 800)
    ctx.textBaseline = 'middle'
    ctx.fillText('Ilan Varo', m, h - headerH / 2 - m * 0.2)
    ctx.font = uiFont(headerH * 0.2, 500)
    ctx.textAlign = 'right'
    ctx.fillText('PHOTOGRAPHE', w - m, h - headerH / 2 - m * 0.2)
    ctx.textAlign = 'left'
    addGrain(ctx, w, h, 8)
  })
}

/** Polaroïds du fil au-dessus du lit (une texture par scène). */
export function polaroidTexture(scene: PhotoScene) {
  return paintTexture(`polaroid-${scene}`, 220, 260, (ctx, w, h) => {
    ctx.fillStyle = '#fbf7ef'
    ctx.fillRect(0, 0, w, h)
    drawPhoto(ctx, 14, 14, w - 28, w - 28, scene)
    addGrain(ctx, w, h, 10)
  })
}

export const POLAROID_SCENES: PhotoScene[] = ['sea', 'forest', 'city', 'portrait', 'dunes']

/* ------------------------------------------------------------------------ */
/* Posters décoratifs                                                       */
/* ------------------------------------------------------------------------ */

/** Poster typographique « Make things » au-dessus de l'espace software. */
export function typePosterTexture() {
  return paintTexture('poster-type', 540, 760, (ctx, w, h) => {
    ctx.fillStyle = palette.navy
    ctx.fillRect(0, 0, w, h)
    const words: [string, string][] = [['MAKE', palette.orange], ['THINGS', palette.cream], ['THAT', palette.pink], ['FEEL', palette.cyan], ['ALIVE.', palette.mustard]]
    words.forEach(([word, color], i) => {
      ctx.fillStyle = color
      ctx.font = displayFont(112)
      ctx.fillText(word, 34, 150 + i * 122)
    })
    addGrain(ctx, w, h, 14)
  })
}

/** Enseigne lumineuse (texture émissive) de l'espace software. */
export function neonSignTexture() {
  return paintTexture('neon-sign', 1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.font = displayFont(150, 800)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    // Tube néon : halo orangé + trait clair, dessinés en contour (comme un vrai tube).
    ctx.lineJoin = 'round'
    ctx.shadowColor = '#ff7a3a'
    ctx.shadowBlur = 28
    ctx.strokeStyle = '#ff9a5c'
    ctx.lineWidth = 10
    ctx.strokeText('hello world', w / 2, h / 2 + 6)
    ctx.shadowBlur = 0
    ctx.strokeStyle = '#ffe0c2'
    ctx.lineWidth = 3.5
    ctx.strokeText('hello world', w / 2, h / 2 + 6)
  })
}

/* ------------------------------------------------------------------------ */
/* Affiches « passions »                                                    */
/* ------------------------------------------------------------------------ */

/**
 * Hommage à l'estampe de la Grande Vague (Hokusai, domaine public) :
 * vague stylisée en volutes, petit Fuji au loin, ciel crème.
 */
export function greatWaveTexture() {
  return paintTexture('poster-wave', 540, 760, (ctx, w, h) => {
    ctx.fillStyle = '#efe3c8'
    ctx.fillRect(0, 0, w, h)
    // Petit Fuji.
    ctx.fillStyle = '#2f4b7c'
    ctx.beginPath()
    ctx.moveTo(w * 0.42, h * 0.62)
    ctx.lineTo(w * 0.56, h * 0.5)
    ctx.lineTo(w * 0.7, h * 0.62)
    ctx.fill()
    ctx.fillStyle = '#fffaf0'
    ctx.beginPath()
    ctx.moveTo(w * 0.53, h * 0.525)
    ctx.lineTo(w * 0.56, h * 0.5)
    ctx.lineTo(w * 0.59, h * 0.525)
    ctx.fill()
    // Grande vague : corps bleu nuit + crête qui s'enroule.
    ctx.fillStyle = '#23395d'
    ctx.beginPath()
    ctx.moveTo(0, h)
    ctx.lineTo(0, h * 0.55)
    ctx.bezierCurveTo(w * 0.1, h * 0.25, w * 0.45, h * 0.15, w * 0.55, h * 0.32)
    ctx.bezierCurveTo(w * 0.45, h * 0.27, w * 0.35, h * 0.35, w * 0.42, h * 0.45)
    ctx.bezierCurveTo(w * 0.55, h * 0.6, w * 0.75, h * 0.62, w, h * 0.7)
    ctx.lineTo(w, h)
    ctx.fill()
    // Écume en « griffes ».
    ctx.fillStyle = '#fffaf0'
    for (let i = 0; i < 14; i++) {
      const t = i / 13
      const x = w * (0.08 + t * 0.47)
      const y = h * (0.42 - Math.sin(t * Math.PI) * 0.2)
      ctx.beginPath()
      ctx.arc(x, y, 9 + (i % 3) * 3, 0, Math.PI * 2)
      ctx.fill()
    }
    // Lignes d'eau claires.
    ctx.strokeStyle = 'rgba(160, 196, 230, 0.8)'
    ctx.lineWidth = 4
    for (let i = 0; i < 6; i++) {
      ctx.beginPath()
      ctx.moveTo(w * 0.05, h * (0.6 + i * 0.06))
      ctx.quadraticCurveTo(w * 0.5, h * (0.55 + i * 0.06), w * 0.95, h * (0.68 + i * 0.05))
      ctx.stroke()
    }
    // Cartouche rouge vertical (façon sceau).
    ctx.fillStyle = '#c23b2a'
    ctx.fillRect(w * 0.82, h * 0.06, 52, 170)
    ctx.fillStyle = '#fffaf0'
    ctx.font = displayFont(30)
    ctx.textAlign = 'center'
    ;['波', '富', '士'].forEach((c, i) => ctx.fillText(c, w * 0.82 + 26, h * 0.06 + 46 + i * 48))
    ctx.textAlign = 'left'
    addGrain(ctx, w, h, 14)
  })
}

/** Affiche « Grand Prix » : monoplace stylisée, damier, piste en perspective. */
export function grandPrixPosterTexture() {
  return paintTexture('poster-gp', 540, 760, (ctx, w, h) => {
    ctx.fillStyle = '#1d1f2b'
    ctx.fillRect(0, 0, w, h)
    // Piste en perspective + vibreurs.
    ctx.fillStyle = '#3a3d4a'
    ctx.beginPath()
    ctx.moveTo(w * 0.45, h * 0.3)
    ctx.lineTo(w * 0.55, h * 0.3)
    ctx.lineTo(w * 1.1, h)
    ctx.lineTo(-w * 0.1, h)
    ctx.fill()
    for (let i = 0; i < 12; i++) {
      const t0 = i / 12
      const t1 = (i + 1) / 12
      ctx.fillStyle = i % 2 ? '#ffffff' : '#d4252a'
      ctx.beginPath()
      ctx.moveTo(w * (0.45 - t0 * 0.55), h * (0.3 + t0 * 0.7))
      ctx.lineTo(w * (0.45 - t1 * 0.55), h * (0.3 + t1 * 0.7))
      ctx.lineTo(w * (0.45 - t1 * 0.55) + 18 * t1, h * (0.3 + t1 * 0.7))
      ctx.lineTo(w * (0.45 - t0 * 0.55) + 18 * t0, h * (0.3 + t0 * 0.7))
      ctx.fill()
    }
    // Monoplace vue de face (silhouette).
    const cx = w / 2
    const cy = h * 0.66
    ctx.fillStyle = '#d4252a'
    ctx.beginPath()
    ctx.moveTo(cx - 20, cy - 90)
    ctx.lineTo(cx + 20, cy - 90)
    ctx.lineTo(cx + 60, cy + 10)
    ctx.lineTo(cx - 60, cy + 10)
    ctx.fill()
    ctx.fillStyle = '#111'
    ctx.fillRect(cx - 150, cy + 10, 300, 18) // aileron avant
    ctx.fillRect(cx - 120, cy - 40, 55, 75) // roues
    ctx.fillRect(cx + 65, cy - 40, 55, 75)
    ctx.fillRect(cx - 100, cy - 150, 200, 14) // aileron arrière
    ctx.fillStyle = '#f2c14e'
    ctx.beginPath()
    ctx.arc(cx, cy - 70, 14, 0, Math.PI * 2)
    ctx.fill()
    // Damier en haut.
    const sq = 30
    for (let x = 0; x < w; x += sq) {
      for (let y = 0; y < sq * 2; y += sq) {
        ctx.fillStyle = (x / sq + y / sq) % 2 ? '#111' : '#f4f4f4'
        ctx.fillRect(x, y, sq, sq)
      }
    }
    ctx.fillStyle = '#f4f4f4'
    ctx.font = displayFont(70)
    ctx.textAlign = 'center'
    ctx.fillText('GRAND PRIX', w / 2, h * 0.2)
    ctx.font = uiFont(20, 700)
    ctx.fillStyle = '#d4252a'
    ctx.fillText('LIGHTS OUT AND AWAY WE GO', w / 2, h * 0.2 + 38)
    ctx.textAlign = 'left'
    addGrain(ctx, w, h, 16)
  })
}
