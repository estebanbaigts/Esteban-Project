import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'
import { displayFont, paintTexture, roundRect, uiFont, verticalGradient } from './canvas'

/**
 * Contenus des écrans : moniteurs du bureau et appareils de l'espace
 * software (Yumi, Poterne, Luxmeter).
 *
 * Ils sont utilisés comme `emissiveMap` : l'écran « éclaire » réellement
 * et le bloom du post-process lui donne un léger halo.
 */

/* ------------------------------------------------------------------------ */
/* Moniteurs du bureau                                                      */
/* ------------------------------------------------------------------------ */

/** Écran central : éditeur de code sombre avec coloration syntaxique. */
export function codeEditorTexture() {
  return paintTexture('screen-code', 1024, 576, (ctx, w, h) => {
    ctx.fillStyle = '#1e1b26'
    ctx.fillRect(0, 0, w, h)
    // Barre latérale + onglets.
    ctx.fillStyle = '#17141e'
    ctx.fillRect(0, 0, 170, h)
    ctx.fillStyle = '#26222f'
    ctx.fillRect(170, 0, w - 170, 34)
    ctx.fillStyle = '#1e1b26'
    ctx.fillRect(180, 4, 150, 30)
    ctx.fillStyle = '#c9bfd9'
    ctx.font = uiFont(15)
    ctx.fillText('Room.tsx', 200, 24)

    const files = ['scene', '  Room.tsx', '  Desk.tsx', '  Lighting.tsx', 'player', '  Player.tsx', 'textures', 'App.tsx']
    files.forEach((f, i) => {
      ctx.fillStyle = i === 1 ? '#f3a35c' : '#8b829b'
      ctx.fillText(f, 18, 70 + i * 26)
    })

    // Lignes de code « colorées » : on dessine des tokens de largeurs variées.
    const rng = createRng(9)
    const colors = ['#f3a35c', '#7fc8a9', '#c792ea', '#82aaff', '#e6dcef', '#e6dcef', '#ffcb6b']
    for (let line = 0; line < 19; line++) {
      const y = 66 + line * 26
      ctx.fillStyle = '#5c556b'
      ctx.fillText(String(line + 1).padStart(2, ' '), 186, y)
      let x = 230 + (line % 5 === 0 ? 0 : rng.int(1, 3) * 24)
      const tokens = line % 6 === 5 ? 0 : rng.int(2, 6)
      for (let t = 0; t < tokens; t++) {
        const tw = rng.range(30, 120)
        ctx.fillStyle = rng.pick(colors)
        roundRect(ctx, x, y - 12, tw, 13, 4)
        ctx.fill()
        x += tw + 10
      }
    }
    // Curseur.
    ctx.fillStyle = '#f3a35c'
    ctx.fillRect(520, 66 + 7 * 26 - 14, 3, 18)
  })
}

/** Écran gauche : viewport 3D façon logiciel de modélisation. */
export function viewportTexture() {
  return paintTexture('screen-viewport', 576, 1024, (ctx, w, h) => {
    ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#3b3f4c'], [1, '#2a2d37']])
    ctx.fillRect(0, 0, w, h)
    // Grille au sol en perspective.
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath()
      ctx.moveTo(w / 2 + i * 14, h * 0.45)
      ctx.lineTo(w / 2 + i * 70, h)
      ctx.stroke()
    }
    for (let j = 0; j < 12; j++) {
      const y = h * 0.45 + Math.pow(j / 11, 1.8) * h * 0.55
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    // Un petit personnage low-poly en cours de modélisation.
    ctx.fillStyle = palette.orange
    ctx.beginPath()
    ctx.arc(w / 2, h * 0.5, 80, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = palette.cream
    ctx.beginPath()
    ctx.moveTo(w / 2 - 70, h * 0.46)
    ctx.lineTo(w / 2 - 55, h * 0.39)
    ctx.lineTo(w / 2 - 25, h * 0.44)
    ctx.moveTo(w / 2 + 70, h * 0.46)
    ctx.lineTo(w / 2 + 55, h * 0.39)
    ctx.lineTo(w / 2 + 25, h * 0.44)
    ctx.fill()
    ctx.fillStyle = palette.ink
    ctx.beginPath()
    ctx.arc(w / 2 - 28, h * 0.5, 9, 0, Math.PI * 2)
    ctx.arc(w / 2 + 28, h * 0.5, 9, 0, Math.PI * 2)
    ctx.fill()
    // Fil de fer par-dessus.
    ctx.strokeStyle = 'rgba(255, 210, 160, 0.5)'
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.ellipse(w / 2, h * 0.5, 80, Math.abs(80 * Math.cos((i / 8) * Math.PI)) + 1, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    // Barre d'outils.
    ctx.fillStyle = '#23252e'
    ctx.fillRect(0, 0, w, 50)
    ;[palette.orange, '#7fc8a9', '#82aaff', '#c792ea'].forEach((c, i) => {
      ctx.fillStyle = c
      roundRect(ctx, 16 + i * 46, 12, 30, 26, 6)
      ctx.fill()
    })
  })
}

/** Écran droit : lecteur de musique lo-fi. */
export function musicPlayerTexture() {
  return paintTexture('screen-music', 576, 1024, (ctx, w, h) => {
    ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#3a2b4f'], [1, '#1d1626']])
    ctx.fillRect(0, 0, w, h)
    // Pochette.
    const s = w * 0.7
    const x = (w - s) / 2
    ctx.fillStyle = verticalGradient(ctx, 120, 120 + s, [[0, palette.pink], [1, palette.orange]])
    roundRect(ctx, x, 120, s, s, 22)
    ctx.fill()
    ctx.fillStyle = '#fff1c9'
    ctx.beginPath()
    ctx.arc(w / 2, 120 + s * 0.55, s * 0.22, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(58, 43, 79, 0.75)'
    ctx.fillRect(x, 120 + s * 0.7, s, s * 0.3)

    ctx.fillStyle = '#f6eefc'
    ctx.font = displayFont(44, 700)
    ctx.fillText('late night beats', x, 120 + s + 70)
    ctx.font = uiFont(24)
    ctx.fillStyle = '#b9a9cf'
    ctx.fillText('lo-fi · chill · focus', x, 120 + s + 108)

    // Barre de progression + égaliseur.
    ctx.fillStyle = '#4b3c62'
    roundRect(ctx, x, 120 + s + 150, s, 8, 4)
    ctx.fill()
    ctx.fillStyle = palette.orange
    roundRect(ctx, x, 120 + s + 150, s * 0.42, 8, 4)
    ctx.fill()
    const rng = createRng(4)
    for (let i = 0; i < 18; i++) {
      const bh = rng.range(20, 90)
      ctx.fillStyle = i % 2 ? palette.pink : palette.orange
      roundRect(ctx, x + i * (s / 18), h - 60 - bh, s / 18 - 6, bh, 4)
      ctx.fill()
    }
  })
}

/* ------------------------------------------------------------------------ */
/* Espace software                                                          */
/* ------------------------------------------------------------------------ */

/** Yumi : appli compagnon avec sa mascotte et une conversation. */
export function yumiScreenTexture() {
  return paintTexture('screen-yumi', 768, 576, (ctx, w, h) => {
    ctx.fillStyle = '#fff4e6'
    ctx.fillRect(0, 0, w, h)
    // En-tête.
    ctx.fillStyle = palette.orange
    ctx.fillRect(0, 0, w, 84)
    ctx.fillStyle = palette.ink
    ctx.font = displayFont(46)
    ctx.fillText('Yumi', 110, 58)
    // Mascotte miniature dans l'en-tête.
    drawYumiFace(ctx, 60, 42, 30)

    // Bulles de discussion.
    const bubbles: [string, boolean][] = [
      ['Hello! Ready to create?', false],
      ['Let’s build a cozy room', true],
      ['Great idea! ✨', false],
    ]
    bubbles.forEach(([text, mine], i) => {
      ctx.font = uiFont(28)
      const tw = ctx.measureText(text).width + 44
      const x = mine ? w - tw - 30 : 30
      const y = 130 + i * 110
      ctx.fillStyle = mine ? palette.navy : '#ffffff'
      roundRect(ctx, x, y, tw, 70, 30)
      ctx.fill()
      ctx.fillStyle = mine ? palette.cream : palette.ink
      ctx.fillText(text, x + 22, y + 45)
    })
    // Champ de saisie.
    ctx.fillStyle = '#ffffff'
    roundRect(ctx, 30, h - 90, w - 60, 60, 30)
    ctx.fill()
    ctx.fillStyle = palette.orange
    ctx.beginPath()
    ctx.arc(w - 64, h - 60, 22, 0, Math.PI * 2)
    ctx.fill()
  })
}

/** Petit visage de Yumi (réutilisé par l'écran et le poster). */
export function drawYumiFace(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = palette.cream
  // Oreilles.
  ctx.beginPath()
  ctx.moveTo(cx - r * 0.9, cy - r * 0.3)
  ctx.lineTo(cx - r * 0.6, cy - r * 1.2)
  ctx.lineTo(cx - r * 0.1, cy - r * 0.8)
  ctx.moveTo(cx + r * 0.9, cy - r * 0.3)
  ctx.lineTo(cx + r * 0.6, cy - r * 1.2)
  ctx.lineTo(cx + r * 0.1, cy - r * 0.8)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = palette.ink
  ctx.beginPath()
  ctx.arc(cx - r * 0.35, cy, r * 0.13, 0, Math.PI * 2)
  ctx.arc(cx + r * 0.35, cy, r * 0.13, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = palette.pink
  ctx.beginPath()
  ctx.arc(cx - r * 0.55, cy + r * 0.3, r * 0.14, 0, Math.PI * 2)
  ctx.arc(cx + r * 0.55, cy + r * 0.3, r * 0.14, 0, Math.PI * 2)
  ctx.fill()
}

/** Poterne : tableau de bord d'accès (porte dérobée = poterne). */
export function poterneScreenTexture() {
  return paintTexture('screen-poterne', 768, 576, (ctx, w, h) => {
    ctx.fillStyle = '#17202b'
    ctx.fillRect(0, 0, w, h)
    // Logo : arche de poterne.
    ctx.fillStyle = palette.green
    ctx.beginPath()
    ctx.moveTo(40, 110)
    ctx.lineTo(40, 60)
    ctx.arc(75, 60, 35, Math.PI, 0)
    ctx.lineTo(110, 110)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#17202b'
    ctx.beginPath()
    ctx.moveTo(62, 110)
    ctx.lineTo(62, 70)
    ctx.arc(75, 70, 13, Math.PI, 0)
    ctx.lineTo(88, 110)
    ctx.fill()
    ctx.fillStyle = '#e8f2ea'
    ctx.font = displayFont(52)
    ctx.fillText('Poterne', 132, 100)

    // Liste d'accès avec statuts.
    const rows: [string, string][] = [['api.gateway', palette.green], ['auth.service', palette.green], ['legacy.vault', palette.mustard], ['admin.panel', palette.red]]
    rows.forEach(([name, status], i) => {
      const y = 170 + i * 88
      ctx.fillStyle = '#212d3b'
      roundRect(ctx, 40, y, w - 80, 66, 14)
      ctx.fill()
      ctx.fillStyle = status
      ctx.beginPath()
      ctx.arc(80, y + 33, 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#d3e1d6'
      ctx.font = uiFont(30)
      ctx.fillText(name, 110, y + 43)
      ctx.fillStyle = '#6f8597'
      ctx.font = uiFont(22)
      ctx.textAlign = 'right'
      ctx.fillText(status === palette.green ? 'open' : status === palette.red ? 'locked' : 'review', w - 64, y + 42)
      ctx.textAlign = 'left'
    })
  })
}

/** Luxmeter : jauge de mesure de la lumière sur smartphone. */
export function luxmeterScreenTexture() {
  return paintTexture('screen-luxmeter', 360, 720, (ctx, w, h) => {
    ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#2b2238'], [1, '#141019']])
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = palette.mustard
    ctx.font = displayFont(40)
    ctx.textAlign = 'center'
    ctx.fillText('Luxmeter', w / 2, 80)

    // Jauge en arc.
    const cx = w / 2
    const cy = 330
    ctx.lineCap = 'round'
    ctx.lineWidth = 22
    ctx.strokeStyle = '#3c3150'
    ctx.beginPath()
    ctx.arc(cx, cy, 120, Math.PI * 0.8, Math.PI * 2.2)
    ctx.stroke()
    const g = ctx.createLinearGradient(cx - 120, 0, cx + 120, 0)
    g.addColorStop(0, palette.orange)
    g.addColorStop(1, palette.mustard)
    ctx.strokeStyle = g
    ctx.beginPath()
    ctx.arc(cx, cy, 120, Math.PI * 0.8, Math.PI * 1.75)
    ctx.stroke()

    ctx.fillStyle = '#fff6dc'
    ctx.font = displayFont(84)
    ctx.fillText('742', cx, cy + 20)
    ctx.font = uiFont(26)
    ctx.fillStyle = '#b8a9cc'
    ctx.fillText('LUX · golden hour', cx, cy + 66)

    // Mini graphe historique.
    ctx.strokeStyle = palette.mustard
    ctx.lineWidth = 4
    ctx.beginPath()
    for (let i = 0; i <= 12; i++) {
      const x = 40 + i * ((w - 80) / 12)
      const y = 600 - Math.sin(i * 0.6) * 40 - i * 4
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.textAlign = 'left'
  })
}
