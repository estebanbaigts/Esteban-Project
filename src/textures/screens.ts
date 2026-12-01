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

/* ------------------------------------------------------------------------ */
/* Espace software                                                          */
/* ------------------------------------------------------------------------ */

/** Yumi : l'assistant demande avant d'agir, puis vérifie. */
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
      ['Rappelle-moi le dentiste demain 10 h', true],
      ['Ajouter ce rappel ? ✓ Valider', false],
      ['C’est fait, je l’ai vérifié ✨', false],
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

/**
 * Poterne : un message vers un assistant IA dont les données sensibles ont
 * été remplacées par des étiquettes avant l'envoi.
 */
export function poterneScreenTexture() {
  return paintTexture('screen-poterne', 768, 576, (ctx, w, h) => {
    ctx.fillStyle = '#17202b'
    ctx.fillRect(0, 0, w, h)
    // Logo : arche de poterne + nom.
    ctx.fillStyle = palette.green
    ctx.beginPath()
    ctx.moveTo(40, 100)
    ctx.lineTo(40, 58)
    ctx.arc(70, 58, 30, Math.PI, 0)
    ctx.lineTo(100, 100)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#17202b'
    ctx.beginPath()
    ctx.moveTo(59, 100)
    ctx.lineTo(59, 68)
    ctx.arc(70, 68, 11, Math.PI, 0)
    ctx.lineTo(81, 100)
    ctx.fill()
    ctx.fillStyle = '#e8f2ea'
    ctx.font = displayFont(48)
    ctx.fillText('Poterne', 120, 92)
    ctx.fillStyle = '#6f8597'
    ctx.font = uiFont(20)
    ctx.fillText('protégé avant l’envoi', 122, 122)

    // Message saisi, avec étiquettes à la place des données.
    ctx.fillStyle = '#212d3b'
    roundRect(ctx, 36, 160, w - 72, 210, 18)
    ctx.fill()
    const line = (y: number, parts: [string, boolean][]) => {
      let x = 60
      ctx.font = uiFont(27)
      parts.forEach(([text, tag]) => {
        const tw = ctx.measureText(text).width
        if (tag) {
          ctx.fillStyle = 'rgba(95, 158, 110, 0.3)'
          roundRect(ctx, x - 6, y - 26, tw + 12, 36, 8)
          ctx.fill()
          ctx.fillStyle = '#9fe0b0'
        } else ctx.fillStyle = '#d3e1d6'
        ctx.fillText(text, x, y)
        x += tw + (tag ? 14 : 8)
      })
    }
    line(212, [['Écris à', false], ['[EMAIL_1]', true]])
    line(262, [['et rembourse', false], ['[IBAN_1]', true]])
    line(312, [['de la part de', false], ['[NOM_1]', true]])

    // Statut : rien n'est sorti en clair.
    ctx.fillStyle = palette.green
    ctx.beginPath()
    ctx.arc(64, 430, 12, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#d3e1d6'
    ctx.font = uiFont(26)
    ctx.fillText('3 données masquées sur l’appareil', 90, 439)
    ctx.fillStyle = '#6f8597'
    ctx.font = uiFont(22)
    ctx.fillText('remises en clair dans la réponse', 90, 480)
  })
}

/** Luxmeter : image de webcam avec luminosité moyenne, qualité caméra et FPS incrustés. */
export function luxmeterScreenTexture() {
  return paintTexture('screen-luxmeter', 360, 720, (ctx, w, h) => {
    // « Image de webcam » floue et chaude.
    ctx.fillStyle = verticalGradient(ctx, 0, h, [[0, '#6b5a4a'], [0.5, '#c79a6a'], [1, '#3d3027']])
    ctx.fillRect(0, 0, w, h)
    const glow = ctx.createRadialGradient(w * 0.65, h * 0.3, 10, w * 0.65, h * 0.3, 200)
    glow.addColorStop(0, 'rgba(255, 236, 190, 0.9)')
    glow.addColorStop(1, 'rgba(255, 236, 190, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    // Silhouette (sujet devant la caméra).
    ctx.fillStyle = 'rgba(40, 30, 25, 0.75)'
    ctx.beginPath()
    ctx.arc(w / 2, h * 0.55, 62, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(w / 2, h * 0.95, 140, 120, 0, 0, Math.PI * 2)
    ctx.fill()

    // Mesures incrustées, comme dans le script OpenCV.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'
    roundRect(ctx, 18, 18, w - 36, 190, 16)
    ctx.fill()
    ctx.font = uiFont(24, 700)
    ctx.fillStyle = palette.mustard
    ctx.fillText('Luminosité : 142', 36, 62)
    ctx.fillStyle = '#7fe08a'
    ctx.fillText('Qualité caméra : 92 %', 36, 110)
    ctx.fillStyle = '#ffffff'
    ctx.fillText('FPS : 30', 36, 158)
    // Pastille d'enregistrement.
    ctx.fillStyle = palette.red
    ctx.beginPath()
    ctx.arc(w - 46, h - 46, 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.font = uiFont(20, 700)
    ctx.textAlign = 'right'
    ctx.fillText('REC', w - 70, h - 39)
    ctx.textAlign = 'left'
  })
}

/** Écran droit du bureau : un jeu de course en pause (jeux vidéo + F1). */
export function racingGameTexture() {
  return paintTexture('screen-racing', 576, 1024, (ctx, w, h) => {
    // Ciel + montagnes.
    ctx.fillStyle = verticalGradient(ctx, 0, h * 0.45, [[0, '#4a6fb0'], [1, '#f6b38a']])
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#5a6a9a'
    ctx.beginPath()
    ctx.moveTo(0, h * 0.45)
    ctx.lineTo(w * 0.3, h * 0.33)
    ctx.lineTo(w * 0.55, h * 0.42)
    ctx.lineTo(w * 0.8, h * 0.3)
    ctx.lineTo(w, h * 0.45)
    ctx.fill()
    // Herbe + route qui file vers l'horizon.
    ctx.fillStyle = '#4f8a55'
    ctx.fillRect(0, h * 0.45, w, h)
    ctx.fillStyle = '#3c3c46'
    ctx.beginPath()
    ctx.moveTo(w * 0.47, h * 0.45)
    ctx.lineTo(w * 0.53, h * 0.45)
    ctx.lineTo(w * 1.2, h)
    ctx.lineTo(-w * 0.2, h)
    ctx.fill()
    ctx.fillStyle = '#f4f4f4'
    for (let i = 0; i < 6; i++) {
      const t = Math.pow(i / 6, 1.6)
      ctx.fillRect(w / 2 - 3 - t * 6, h * (0.47 + t * 0.5), 6 + t * 12, 18 + t * 40)
    }
    // Voiture du joueur vue de dos.
    const cx = w / 2
    const cy = h * 0.82
    ctx.fillStyle = '#111'
    ctx.fillRect(cx - 120, cy - 20, 50, 70)
    ctx.fillRect(cx + 70, cy - 20, 50, 70)
    ctx.fillStyle = palette.red
    ctx.beginPath()
    ctx.moveTo(cx - 40, cy - 70)
    ctx.lineTo(cx + 40, cy - 70)
    ctx.lineTo(cx + 75, cy + 40)
    ctx.lineTo(cx - 75, cy + 40)
    ctx.fill()
    ctx.fillStyle = '#111'
    ctx.fillRect(cx - 95, cy - 110, 190, 18)
    // Interface du jeu.
    ctx.fillStyle = 'rgba(0,0,0,0.45)'
    roundRect(ctx, 24, 24, 200, 110, 14)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.font = uiFont(26, 700)
    ctx.fillText('LAP 3/5', 44, 66)
    ctx.fillStyle = palette.mustard
    ctx.fillText('P1  1:24.512', 44, 108)
    ctx.fillStyle = 'rgba(0,0,0,0.45)'
    roundRect(ctx, w - 190, h - 150, 166, 120, 14)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.font = displayFont(56)
    ctx.fillText('287', w - 170, h - 70)
    ctx.font = uiFont(20, 700)
    ctx.fillText('KM/H', w - 168, h - 44)
  })
}
