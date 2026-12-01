import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'
import { addGrain, paintTexture } from './canvas'

/**
 * Textures de surfaces : parquet, veinage du bois, enduit des murs, tissus.
 *
 * Elles sont pensées pour être *tuilées* (RepeatWrapping) et, pour certaines,
 * en niveaux de gris afin d'être teintées par la couleur du matériau : une
 * seule texture de veinage sert ainsi à tous les meubles en bois.
 */

/** Parquet à lames : chaque lame a sa teinte, ses veines et ses joints. */
export function floorTexture(repeat: [number, number]) {
  return paintTexture(
    'floor',
    1024,
    1024,
    (ctx, w, h) => {
      const rng = createRng(7)
      const tones = ['#c98d55', '#d29a60', '#bf8149', '#d8a36b', '#c4884f', '#b77a44']
      const plankWidth = w / 8 // 8 lames par tuile

      for (let col = 0; col < 8; col++) {
        // Décalage des joints d'une rangée à l'autre, comme un vrai parquet.
        let y = -rng.range(0, h)
        while (y < h) {
          const length = rng.range(h * 0.35, h * 0.75)
          const x = col * plankWidth
          ctx.fillStyle = rng.pick(tones)
          ctx.fillRect(x, y, plankWidth, length)

          // Veinage : fines courbes plus sombres dans le sens de la lame.
          ctx.strokeStyle = 'rgba(90, 50, 25, 0.16)'
          ctx.lineWidth = 1.4
          for (let i = 0; i < 7; i++) {
            const gx = x + rng.range(6, plankWidth - 6)
            ctx.beginPath()
            ctx.moveTo(gx, y)
            ctx.bezierCurveTo(
              gx + rng.range(-8, 8), y + length * 0.33,
              gx + rng.range(-8, 8), y + length * 0.66,
              gx + rng.range(-4, 4), y + length,
            )
            ctx.stroke()
          }
          // Petit nœud du bois de temps en temps.
          if (rng.next() < 0.25) {
            ctx.fillStyle = 'rgba(100, 55, 25, 0.22)'
            ctx.beginPath()
            ctx.ellipse(x + plankWidth / 2 + rng.range(-20, 20), y + length / 2, 5, 11, 0, 0, Math.PI * 2)
            ctx.fill()
          }
          // Joint de bout de lame.
          ctx.fillStyle = 'rgba(60, 32, 16, 0.55)'
          ctx.fillRect(x, y + length - 2, plankWidth, 2)
          y += length
        }
        // Joint longitudinal.
        ctx.fillStyle = 'rgba(60, 32, 16, 0.6)'
        ctx.fillRect(col * plankWidth, 0, 2, h)
      }
      addGrain(ctx, w, h, 10)
    },
    { repeat, anisotropy: 16 },
  )
}

/**
 * Veinage du bois en niveaux de gris clairs : multiplié par la couleur du
 * matériau, il donne du relief visuel sans changer la teinte voulue.
 */
export function woodGrainTexture() {
  return paintTexture(
    'wood-grain',
    512,
    512,
    (ctx, w, h) => {
      const rng = createRng(21)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 70; i++) {
        const y = rng.range(0, h)
        ctx.strokeStyle = `rgba(120, 90, 60, ${rng.range(0.05, 0.16)})`
        ctx.lineWidth = rng.range(1, 3.5)
        ctx.beginPath()
        ctx.moveTo(0, y)
        for (let x = 0; x <= w; x += 32) {
          ctx.lineTo(x, y + Math.sin(x * 0.012 + i) * rng.range(2, 6))
        }
        ctx.stroke()
      }
      addGrain(ctx, w, h, 8)
    },
    { repeat: [1, 1] },
  )
}

/** Enduit mural : nuages très doux pour éviter l'aplat « numérique ». */
export function plasterTexture() {
  return paintTexture(
    'plaster',
    512,
    512,
    (ctx, w, h) => {
      const rng = createRng(3)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 140; i++) {
        const x = rng.range(0, w)
        const y = rng.range(0, h)
        const r = rng.range(20, 90)
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, `rgba(205, 190, 165, ${rng.range(0.03, 0.08)})`)
        g.addColorStop(1, 'rgba(205, 190, 165, 0)')
        ctx.fillStyle = g
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
      addGrain(ctx, w, h, 9)
    },
    { repeat: [3, 2] },
  )
}

/** Trame de tissu (niveaux de gris) : couette, pouf, chaise, rideaux. */
export function fabricTexture() {
  return paintTexture(
    'fabric',
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < w; i += 4) {
        ctx.fillStyle = 'rgba(0,0,0,0.05)'
        ctx.fillRect(i, 0, 2, h)
        ctx.fillRect(0, i, w, 2)
      }
      addGrain(ctx, w, h, 18)
    },
    { repeat: [4, 4] },
  )
}

/** Tapis rond : motif concentrique façon tapis berbère coloré. */
export function rugTexture() {
  return paintTexture('rug', 1024, 1024, (ctx, w, h) => {
    const cx = w / 2
    const cy = h / 2
    const rings = [
      palette.cream, palette.burnt, palette.cream, palette.mustard, palette.navy,
      palette.cream, palette.orange, palette.cream, palette.green, palette.cream,
    ]
    rings.forEach((color, i) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(cx, cy, (w / 2) * (1 - i / rings.length), 0, Math.PI * 2)
      ctx.fill()
    })

    // Couronne de losanges entre deux anneaux.
    ctx.fillStyle = palette.red
    const radius = w * 0.37
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2
      ctx.save()
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.moveTo(0, -14)
      ctx.lineTo(10, 0)
      ctx.lineTo(0, 14)
      ctx.lineTo(-10, 0)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // Étoile centrale.
    ctx.fillStyle = palette.burnt
    ctx.beginPath()
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      const r = i % 2 === 0 ? 70 : 32
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    }
    ctx.closePath()
    ctx.fill()

    // Fibres : traits courts aléatoires pour l'aspect laineux.
    const rng = createRng(11)
    for (let i = 0; i < 9000; i++) {
      const x = rng.range(0, w)
      const y = rng.range(0, h)
      ctx.strokeStyle = rng.next() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + rng.range(-3, 3), y + rng.range(-3, 3))
      ctx.stroke()
    }
  })
}

/** Plaid à rayures posé au pied du lit. */
export function blanketTexture() {
  return paintTexture('blanket', 512, 512, (ctx, w, h) => {
    const stripes = [palette.cream, palette.red, palette.cream, palette.navy, palette.cream, palette.green]
    const stripe = w / 12
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = stripes[i % stripes.length]
      ctx.fillRect(i * stripe, 0, stripe, h)
    }
    addGrain(ctx, w, h, 22)
  })
}
