import type { FrameProjectId } from '@/config/projects'
import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'
import { addGrain, displayFont, paintTexture, uiFont, verticalGradient, type Draw } from './canvas'

/**
 * Œuvres accrochées aux murs : visuels des 5 projets, collage photo d'Ilan
 * Varo, posters décoratifs et polaroïds.
 *
 * Chaque projet possède une composition graphique propre, tirée du vrai
 * site (voir docs/ART_DIRECTION.md §6), mais partage la même grammaire : grand titre en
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

  projectCaption(ctx, w, h, { title: 'SUMMIT', index: 1, tagline: 'The world above', ink: palette.cream, accent: palette.mustard })
  addGrain(ctx, w, h, 12)
}

/** AUTOMATA : machine futuriste en vue éclatée, façon plan technique. */
const drawAutomata: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#1d2027'
  ctx.fillRect(0, 0, w, h)
  // Grille de plan.
  ctx.strokeStyle = 'rgba(120, 160, 200, 0.12)'
  ctx.lineWidth = 1
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  /** Roue dentée : couronne + dents + moyeu. */
  const gear = (cx: number, cy: number, r: number, teeth: number, color: string, angle = 0) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.fillStyle = color
    ctx.beginPath()
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2
      const rr = i % 2 ? r : r * 1.14
      ctx.lineTo(Math.cos(a - 0.08) * rr, Math.sin(a - 0.08) * rr)
      ctx.lineTo(Math.cos(a + 0.08) * rr, Math.sin(a + 0.08) * rr)
    }
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#1d2027'
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  const cx = w * 0.5
  const cy = h * 0.36
  // Noyau lumineux.
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.3)
  glow.addColorStop(0, 'rgba(255, 160, 80, 0.55)')
  glow.addColorStop(1, 'rgba(255, 160, 80, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  gear(cx, cy, w * 0.17, 14, palette.burnt, 0.1)
  gear(cx + w * 0.27, cy - h * 0.1, w * 0.09, 9, '#9aa4b2', 0.3)
  gear(cx - w * 0.26, cy + h * 0.09, w * 0.11, 10, '#c9ced6', 0.2)
  ctx.fillStyle = '#ffd08a'
  ctx.beginPath()
  ctx.arc(cx, cy, w * 0.035, 0, Math.PI * 2)
  ctx.fill()

  // Lignes de cote et étiquettes de la vue éclatée.
  ctx.strokeStyle = 'rgba(255, 208, 138, 0.7)'
  ctx.fillStyle = 'rgba(255, 208, 138, 0.9)'
  ctx.font = uiFont(Math.round(w * 0.028), 700)
  const labels: [number, number, number, number, string][] = [
    [cx + w * 0.27, cy - h * 0.1, w * 0.93, h * 0.12, 'TURBINE'],
    [cx - w * 0.26, cy + h * 0.09, w * 0.05, h * 0.55, 'GEARBOX'],
    [cx, cy, w * 0.7, h * 0.56, 'CORE 01'],
  ]
  labels.forEach(([x1, y1, x2, y2, text]) => {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ctx.textAlign = x2 > w / 2 ? 'right' : 'left'
    ctx.fillText(text, x2, y2 - 8)
  })
  ctx.textAlign = 'left'

  projectCaption(ctx, w, h, { title: 'AUTOMATA', index: 2, tagline: 'Interactive machine', ink: palette.cream, accent: palette.orange })
  addGrain(ctx, w, h, 10)
}

/** VOID : sphère de chrome liquide sur fond noir, reflets irisés. */
const drawVoid: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#08080c'
  ctx.fillRect(0, 0, w, h)
  const cx = w / 2
  const cy = h * 0.42
  const r = w * 0.27

  // Contour « liquide » : rayon modulé par quelques sinus.
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2
    const rr = r * (1 + Math.sin(a * 3) * 0.04 + Math.sin(a * 5 + 1) * 0.025)
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
  }
  ctx.closePath()
  // Chrome : reflet de studio (bandes claires/sombres) + liseré irisé.
  const chrome = ctx.createLinearGradient(cx, cy - r, cx, cy + r)
  chrome.addColorStop(0, '#f4f4f8')
  chrome.addColorStop(0.35, '#9a9aa8')
  chrome.addColorStop(0.5, '#1a1a22')
  chrome.addColorStop(0.62, '#5a5a6a')
  chrome.addColorStop(1, '#d8d8e4')
  ctx.fillStyle = chrome
  ctx.fill()
  ctx.clip()
  const iris = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r * 1.05)
  iris.addColorStop(0.7, 'rgba(0,0,0,0)')
  iris.addColorStop(0.85, 'rgba(123, 94, 167, 0.55)')
  iris.addColorStop(1, 'rgba(95, 208, 214, 0.7)')
  ctx.fillStyle = iris
  ctx.fillRect(0, 0, w, h)
  // Reflet spéculaire.
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.beginPath()
  ctx.ellipse(cx - r * 0.35, cy - r * 0.45, r * 0.22, r * 0.09, -0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Points de particules autour.
  const rng = createRng(5)
  for (let i = 0; i < 160; i++) {
    const a = rng.range(0, Math.PI * 2)
    const d = r * rng.range(1.15, 1.9)
    ctx.fillStyle = `rgba(220, 220, 255, ${rng.range(0.15, 0.6)})`
    ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2, 2)
  }

  projectCaption(ctx, w, h, { title: 'VOID', index: 3, tagline: 'Creative coding studio', ink: '#efe6ff', accent: palette.cyan })
  addGrain(ctx, w, h, 8)
}

/** ORBITAL : casque audio en contre-jour, anneau lumineux orange. */
const drawOrbital: Draw = (ctx, w, h) => {
  ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#1b2236'], [1, '#0e121d']])
  ctx.fillRect(0, 0, w, h)
  const cx = w / 2
  const cy = h * 0.44
  const s = w * 0.3

  // Halo derrière le produit.
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 1.6)
  halo.addColorStop(0, 'rgba(243, 163, 92, 0.35)')
  halo.addColorStop(1, 'rgba(243, 163, 92, 0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, w, h)

  // Arceau.
  ctx.strokeStyle = '#4a5478'
  ctx.lineWidth = s * 0.16
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy + s * 0.15, s * 0.95, Math.PI * 1.08, Math.PI * 1.92)
  ctx.stroke()
  ctx.strokeStyle = '#8a93b5'
  ctx.lineWidth = s * 0.05
  ctx.beginPath()
  ctx.arc(cx, cy + s * 0.15, s * 0.95, Math.PI * 1.12, Math.PI * 1.88)
  ctx.stroke()

  // Coques + anneaux lumineux.
  ;[-1, 1].forEach((side) => {
    const x = cx + side * s * 0.88
    const y = cy + s * 0.55
    ctx.fillStyle = '#434c6e'
    ctx.beginPath()
    ctx.ellipse(x, y, s * 0.3, s * 0.42, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = palette.orange
    ctx.lineWidth = s * 0.045
    ctx.shadowColor = palette.orange
    ctx.shadowBlur = 24
    ctx.beginPath()
    ctx.ellipse(x, y, s * 0.2, s * 0.3, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.shadowBlur = 0
  })

  projectCaption(ctx, w, h, { title: 'ORBITAL', index: 4, tagline: 'Sound beyond limits', ink: palette.cream, accent: palette.orange })
  addGrain(ctx, w, h, 10)
}

/** NEXUS : univers numérique, planètes reliées par une trajectoire de caméra. */
const drawNexus: Draw = (ctx, w, h) => {
  ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#0b1426'], [1, '#13233b']])
  ctx.fillRect(0, 0, w, h)
  const rng = createRng(42)
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(255,255,255,${rng.range(0.15, 0.8)})`
    ctx.fillRect(rng.range(0, w), rng.range(0, h * 0.72), rng.range(1, 2.5), rng.range(1, 2.5))
  }
  // Trajectoire en pointillés qui relie les mondes.
  const worlds: [number, number, number, string][] = [
    [0.12, 0.6, 0.07, palette.orange],
    [0.32, 0.38, 0.1, palette.green],
    [0.55, 0.52, 0.075, palette.blue],
    [0.75, 0.3, 0.06, palette.pink],
    [0.9, 0.48, 0.045, palette.cyan],
  ]
  ctx.strokeStyle = 'rgba(160, 220, 200, 0.6)'
  ctx.lineWidth = 3
  ctx.setLineDash([10, 10])
  ctx.beginPath()
  worlds.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * w, y * h) : ctx.lineTo(x * w, y * h)))
  ctx.stroke()
  ctx.setLineDash([])
  worlds.forEach(([x, y, r, color]) => {
    const g = ctx.createRadialGradient(x * w - r * w * 0.3, y * h - r * w * 0.3, 0, x * w, y * h, r * w)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.25, color)
    g.addColorStop(1, '#0b1426')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x * w, y * h, r * w, 0, Math.PI * 2)
    ctx.fill()
  })
  // Anneau autour de la grande planète.
  ctx.strokeStyle = 'rgba(200, 255, 220, 0.7)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.ellipse(0.32 * w, 0.38 * h, 0.16 * w, 0.035 * w, -0.3, 0, Math.PI * 2)
  ctx.stroke()

  projectCaption(ctx, w, h, { title: 'NEXUS', index: 5, tagline: 'The digital universe', ink: palette.cream, accent: palette.green })
  addGrain(ctx, w, h, 10)
}

/** Affiches des projets du mur ouest (Ilan Varo a son propre collage photo). */
const PROJECT_DRAWERS: Record<Exclude<FrameProjectId, 'ilanvaro'>, Draw> = {
  summit: drawSummit,
  automata: drawAutomata,
  void: drawVoid,
  orbital: drawOrbital,
  nexus: drawNexus,
}

/** Texture d'un projet, à la résolution adaptée à la taille du cadre. */
export function projectArtTexture(id: FrameProjectId, size: [number, number]) {
  if (id === 'ilanvaro') return photoCollageTexture(size)
  return paintTexture(`project-${id}`, Math.round(size[0] * PX_PER_METER), Math.round(size[1] * PX_PER_METER), PROJECT_DRAWERS[id])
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
