import { createRng } from '@/utils/random'
import { addGrain, displayFont, paintTexture, uiFont, verticalGradient, type Draw } from './canvas'

/**
 * Affiches de films préférés — créations graphiques originales en hommage
 * (motifs emblématiques + titre), pas des reproductions des affiches
 * officielles.
 *
 * Toutes partagent un format portrait 540×760 px, sauf Cars (paysage).
 */

export type MovieId = 'shining' | 'paranormal' | 'vegas' | 'rubber' | 'daim' | 'cars'

/** Titre centré en bas de l'affiche + ligne de crédit. */
function credits(ctx: CanvasRenderingContext2D, w: number, h: number, title: string, subtitle: string, color: string, size = 64) {
  ctx.textAlign = 'center'
  ctx.fillStyle = color
  ctx.font = displayFont(size)
  ctx.fillText(title, w / 2, h - 78)
  ctx.font = uiFont(18, 500)
  ctx.globalAlpha = 0.8
  ctx.fillText(subtitle.toUpperCase(), w / 2, h - 42)
  ctx.globalAlpha = 1
  ctx.textAlign = 'left'
}

/** The Shining : la moquette hexagonale de l'hôtel et un petit message en miroir. */
const drawShining: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#7a2a1c'
  ctx.fillRect(0, 0, w, h)
  // Motif géométrique imbriqué (hexagones concentriques orange / brun).
  const size = 54
  for (let row = -1; row < h / (size * 0.87) + 1; row++) {
    for (let col = -1; col < w / size + 1; col++) {
      const cx = col * size * 1.5
      const cy = row * size * 1.73 + (col % 2 ? size * 0.87 : 0)
      ;[
        [size, '#e0742c'],
        [size * 0.72, '#7a2a1c'],
        [size * 0.46, '#2b1510'],
      ].forEach(([r, color]) => {
        ctx.fillStyle = color as string
        ctx.beginPath()
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2
          ctx.lineTo(cx + Math.cos(a) * (r as number) * 0.92, cy + Math.sin(a) * (r as number) * 0.92)
        }
        ctx.closePath()
        ctx.fill()
      })
    }
  }
  // Bandeau noir pour le titre.
  ctx.fillStyle = 'rgba(15, 8, 6, 0.92)'
  ctx.fillRect(0, h - 190, w, 190)
  ctx.save()
  ctx.translate(w / 2, h - 158)
  ctx.scale(-1, 1)
  ctx.font = uiFont(22, 700)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#c23b2a'
  ctx.fillText('REDRUM', 0, 0)
  ctx.restore()
  credits(ctx, w, h, 'THE SHINING', 'Stanley Kubrick · 1980', '#f2c14e', 58)
  addGrain(ctx, w, h, 16)
}

/** Paranormal Activity : chambre filmée en vision nocturne, timecode qui défile. */
const drawParanormal: Draw = (ctx, w, h) => {
  ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#3c5242'], [1, '#162119']])
  ctx.fillRect(0, 0, w, h)
  // Porte entrouverte : rai de lumière.
  ctx.fillStyle = '#121a14'
  ctx.fillRect(w * 0.62, h * 0.12, w * 0.26, h * 0.5)
  ctx.fillStyle = 'rgba(190, 230, 190, 0.55)'
  ctx.fillRect(w * 0.62, h * 0.12, 8, h * 0.5)
  // Lit vu en plongée.
  ctx.fillStyle = '#4f6555'
  ctx.fillRect(w * 0.08, h * 0.5, w * 0.6, h * 0.2)
  ctx.fillStyle = '#6f8a75'
  ctx.fillRect(w * 0.1, h * 0.46, w * 0.18, h * 0.07)
  ctx.fillRect(w * 0.32, h * 0.46, w * 0.18, h * 0.07)
  // Silhouette floue près de la porte.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'
  ctx.beginPath()
  ctx.ellipse(w * 0.75, h * 0.3, 18, 24, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(w * 0.72, h * 0.33, 36, h * 0.22)
  // Lignes de balayage vidéo.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 2)
  // Interface caméra.
  ctx.fillStyle = '#e04a3a'
  ctx.beginPath()
  ctx.arc(46, 52, 10, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#d7f0d7'
  ctx.font = uiFont(22, 700)
  ctx.fillText('REC', 64, 60)
  ctx.font = uiFont(20, 500)
  ctx.fillText('NIGHT #21   03:14:07', 36, h * 0.78)
  credits(ctx, w, h, 'PARANORMAL', 'Activity · 2007', '#e9f5e9', 56)
  addGrain(ctx, w, h, 30)
}

/** Las Vegas Parano : route du désert, soleil hypnotique, chauves-souris. */
const drawVegas: Draw = (ctx, w, h) => {
  ctx.fillStyle = verticalGradient(ctx, 0, h * 0.62, [[0, '#2a1450'], [0.5, '#d6336c'], [1, '#ff9a3c']])
  ctx.fillRect(0, 0, w, h)
  // Soleil en spirale.
  const sx = w / 2
  const sy = h * 0.42
  for (let r = 150; r > 0; r -= 18) {
    ctx.fillStyle = (r / 18) % 2 ? '#ffd23f' : '#ff5e7e'
    ctx.beginPath()
    ctx.arc(sx, sy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // Désert + route en perspective.
  ctx.fillStyle = '#c4572a'
  ctx.fillRect(0, h * 0.62, w, h)
  ctx.fillStyle = '#2b1d30'
  ctx.beginPath()
  ctx.moveTo(sx - 6, h * 0.62)
  ctx.lineTo(sx + 6, h * 0.62)
  ctx.lineTo(w * 0.9, h)
  ctx.lineTo(w * 0.1, h)
  ctx.fill()
  ctx.strokeStyle = '#ffd23f'
  ctx.lineWidth = 4
  ctx.setLineDash([18, 16])
  ctx.beginPath()
  ctx.moveTo(sx, h * 0.62)
  ctx.lineTo(sx, h)
  ctx.stroke()
  ctx.setLineDash([])
  // Chauves-souris.
  const rng = createRng(13)
  ctx.fillStyle = '#1a0f22'
  for (let i = 0; i < 9; i++) {
    const bx = rng.range(40, w - 40)
    const by = rng.range(60, h * 0.5)
    const s = rng.range(10, 22)
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.quadraticCurveTo(bx - s, by - s, bx - s * 2, by)
    ctx.quadraticCurveTo(bx - s, by - s * 0.3, bx, by + s * 0.4)
    ctx.quadraticCurveTo(bx + s, by - s * 0.3, bx + s * 2, by)
    ctx.quadraticCurveTo(bx + s, by - s, bx, by)
    ctx.fill()
  }
  ctx.fillStyle = 'rgba(20, 10, 30, 0.75)'
  ctx.fillRect(0, h - 140, w, 140)
  credits(ctx, w, h, 'LAS VEGAS PARANO', 'Terry Gilliam · 1998', '#ffd23f', 44)
  addGrain(ctx, w, h, 18)
}

/** Rubber (Quentin Dupieux) : un pneu seul, debout dans le désert. */
const drawRubber: Draw = (ctx, w, h) => {
  ctx.fillStyle = verticalGradient(ctx, 0, h * 0.62, [[0, '#4f8fd6'], [1, '#bfe0f2']])
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#e6c58f'
  ctx.fillRect(0, h * 0.62, w, h)
  // Ombre portée.
  ctx.fillStyle = 'rgba(120, 80, 40, 0.35)'
  ctx.beginPath()
  ctx.ellipse(w * 0.56, h * 0.7, 120, 18, 0, 0, Math.PI * 2)
  ctx.fill()
  // Pneu : couronne noire + sculptures.
  const cx = w / 2
  const cy = h * 0.52
  ctx.fillStyle = '#151515'
  ctx.beginPath()
  ctx.ellipse(cx, cy, 70, 120, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5c5c5c'
  ctx.beginPath()
  ctx.ellipse(cx + 4, cy, 34, 64, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#bfe0f2'
  ctx.beginPath()
  ctx.ellipse(cx + 6, cy, 22, 44, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#2e2e2e'
  ctx.lineWidth = 5
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath()
    ctx.moveTo(cx - 66, cy + i * 20)
    ctx.lineTo(cx - 52, cy + i * 20 + 8)
    ctx.stroke()
  }
  credits(ctx, w, h, 'RUBBER', 'un film de Quentin Dupieux', '#2b1d16', 72)
  addGrain(ctx, w, h, 14)
}

/** Le Daim (Quentin Dupieux) : la veste à franges en daim, seule au centre. */
const drawDaim: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#efe3cf'
  ctx.fillRect(0, 0, w, h)
  const cx = w / 2
  const top = h * 0.14
  ctx.fillStyle = '#9a6234'
  // Corps et manches de la veste.
  ctx.beginPath()
  ctx.moveTo(cx - 70, top)
  ctx.lineTo(cx + 70, top)
  ctx.lineTo(cx + 150, top + 70)
  ctx.lineTo(cx + 190, top + 300)
  ctx.lineTo(cx + 140, top + 310)
  ctx.lineTo(cx + 110, top + 140)
  ctx.lineTo(cx + 110, top + 360)
  ctx.lineTo(cx - 110, top + 360)
  ctx.lineTo(cx - 110, top + 140)
  ctx.lineTo(cx - 140, top + 310)
  ctx.lineTo(cx - 190, top + 300)
  ctx.lineTo(cx - 150, top + 70)
  ctx.closePath()
  ctx.fill()
  // Col et ouverture.
  ctx.fillStyle = '#efe3cf'
  ctx.beginPath()
  ctx.moveTo(cx - 40, top)
  ctx.lineTo(cx, top + 140)
  ctx.lineTo(cx + 40, top)
  ctx.fill()
  ctx.strokeStyle = '#6e4127'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(cx, top + 140)
  ctx.lineTo(cx, top + 360)
  ctx.stroke()
  // Franges.
  ctx.strokeStyle = '#8a5428'
  ctx.lineWidth = 3
  for (let x = cx - 108; x <= cx + 108; x += 9) {
    ctx.beginPath()
    ctx.moveTo(x, top + 360)
    ctx.lineTo(x + 2, top + 400)
    ctx.stroke()
  }
  for (let i = 0; i < 10; i++) {
    ;[-1, 1].forEach((s) => {
      const y = top + 120 + i * 18
      ctx.beginPath()
      ctx.moveTo(cx + s * (135 + i * 4.5), y)
      ctx.lineTo(cx + s * (160 + i * 4.5), y + 12)
      ctx.stroke()
    })
  }
  credits(ctx, w, h, 'LE DAIM', 'un film de Quentin Dupieux', '#6e4127', 70)
  addGrain(ctx, w, h, 14)
}

/** Cars : voiture de course rouge sur la Route 66 au coucher du soleil (format paysage). */
const drawCars: Draw = (ctx, w, h) => {
  ctx.fillStyle = verticalGradient(ctx, 0, h * 0.7, [[0, '#ffb35c'], [1, '#ffd98f']])
  ctx.fillRect(0, 0, w, h)
  // Mesas du désert.
  ctx.fillStyle = '#c2603a'
  ctx.beginPath()
  ctx.moveTo(0, h * 0.7)
  ctx.lineTo(w * 0.08, h * 0.38)
  ctx.lineTo(w * 0.22, h * 0.38)
  ctx.lineTo(w * 0.28, h * 0.7)
  ctx.moveTo(w * 0.7, h * 0.7)
  ctx.lineTo(w * 0.76, h * 0.3)
  ctx.lineTo(w * 0.95, h * 0.3)
  ctx.lineTo(w, h * 0.7)
  ctx.fill()
  ctx.fillStyle = '#3a3a44'
  ctx.fillRect(0, h * 0.7, w, h * 0.3)
  ctx.fillStyle = '#ffd23f'
  for (let x = 20; x < w; x += 90) ctx.fillRect(x, h * 0.84, 50, 6)

  // Voiture de course rouge (vue de profil, silhouette arrondie).
  const cx = w * 0.46
  const cy = h * 0.68
  ctx.fillStyle = '#d4252a'
  ctx.beginPath()
  ctx.moveTo(cx - 210, cy)
  ctx.quadraticCurveTo(cx - 215, cy - 60, cx - 120, cy - 70)
  ctx.quadraticCurveTo(cx - 60, cy - 135, cx + 40, cy - 120)
  ctx.quadraticCurveTo(cx + 110, cy - 110, cx + 150, cy - 70)
  ctx.quadraticCurveTo(cx + 215, cy - 60, cx + 220, cy)
  ctx.closePath()
  ctx.fill()
  // Pare-brise.
  ctx.fillStyle = '#9fd3f2'
  ctx.beginPath()
  ctx.moveTo(cx - 50, cy - 78)
  ctx.quadraticCurveTo(cx - 20, cy - 118, cx + 40, cy - 110)
  ctx.lineTo(cx + 95, cy - 74)
  ctx.closePath()
  ctx.fill()
  // Éclair jaune sur le flanc.
  ctx.fillStyle = '#ffd23f'
  ctx.beginPath()
  ctx.moveTo(cx - 160, cy - 30)
  ctx.lineTo(cx + 10, cy - 48)
  ctx.lineTo(cx - 10, cy - 30)
  ctx.lineTo(cx + 150, cy - 40)
  ctx.lineTo(cx - 20, cy - 14)
  ctx.lineTo(cx, cy - 28)
  ctx.closePath()
  ctx.fill()
  // Roues.
  ;[-130, 140].forEach((dx) => {
    ctx.fillStyle = '#151515'
    ctx.beginPath()
    ctx.arc(cx + dx, cy + 4, 38, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#c9c9c9'
    ctx.beginPath()
    ctx.arc(cx + dx, cy + 4, 17, 0, Math.PI * 2)
    ctx.fill()
  })
  // Lignes de vitesse.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.lineWidth = 5
  ;[-60, -30, 0].forEach((dy) => {
    ctx.beginPath()
    ctx.moveTo(cx - 330, cy + dy)
    ctx.lineTo(cx - 240, cy + dy)
    ctx.stroke()
  })
  // Damier en haut.
  const sq = 18
  for (let x = 0; x < w; x += sq) {
    for (let y = 0; y < sq * 2; y += sq) {
      ctx.fillStyle = (x / sq + y / sq) % 2 ? '#151515' : '#ffffff'
      ctx.fillRect(x, y, sq, sq)
    }
  }
  ctx.fillStyle = '#d4252a'
  ctx.font = displayFont(92)
  ctx.textAlign = 'right'
  ctx.fillText('CARS', w - 40, h * 0.3)
  ctx.textAlign = 'left'
  addGrain(ctx, w, h, 14)
}

const DRAWERS: Record<MovieId, { draw: Draw; size: [number, number] }> = {
  shining: { draw: drawShining, size: [540, 760] },
  paranormal: { draw: drawParanormal, size: [540, 760] },
  vegas: { draw: drawVegas, size: [540, 760] },
  rubber: { draw: drawRubber, size: [540, 760] },
  daim: { draw: drawDaim, size: [540, 760] },
  cars: { draw: drawCars, size: [1080, 540] },
}

export function moviePosterTexture(id: MovieId) {
  const { draw, size } = DRAWERS[id]
  return paintTexture(`movie-${id}`, size[0], size[1], draw)
}
