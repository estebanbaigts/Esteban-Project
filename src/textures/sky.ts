import { palette } from '@/theme/palette'
import { createRng } from '@/utils/random'
import { paintTexture, verticalGradient } from './canvas'

/**
 * Vue extérieure visible par la fenêtre : coucher de soleil sur des collines,
 * quelques maisons déjà éclairées et une rangée d'arbres.
 *
 * C'est un simple plan peint placé derrière la fenêtre (voir WindowView) :
 * bien moins coûteux qu'un vrai décor 3D, et parfaitement crédible tant que
 * le joueur reste à l'intérieur.
 */
export function windowViewTexture() {
  return paintTexture('window-view', 2048, 1024, (ctx, w, h) => {
    const rng = createRng(77)

    // Ciel : bleu doux en haut → pêche → orange près de l'horizon.
    ctx.fillStyle = verticalGradient(ctx, 0, h * 0.72, [
      [0, '#7fa6cf'], [0.35, '#c9b8c8'], [0.62, '#ffc59a'], [1, '#ff9e62'],
    ])
    ctx.fillRect(0, 0, w, h)

    // Soleil bas avec halo.
    const sx = w * 0.58
    const sy = h * 0.6
    const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, h * 0.5)
    halo.addColorStop(0, 'rgba(255, 236, 190, 0.95)')
    halo.addColorStop(0.15, 'rgba(255, 200, 140, 0.55)')
    halo.addColorStop(1, 'rgba(255, 160, 100, 0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#fff4d6'
    ctx.beginPath()
    ctx.arc(sx, sy, h * 0.065, 0, Math.PI * 2)
    ctx.fill()

    // Nuages stylisés : grappes de cercles aplaties, teintées par le couchant.
    for (let i = 0; i < 9; i++) {
      const cx = rng.range(0, w)
      const cy = rng.range(h * 0.12, h * 0.45)
      ctx.fillStyle = `rgba(255, ${rng.int(190, 225)}, ${rng.int(180, 210)}, ${rng.range(0.55, 0.85)})`
      for (let k = 0; k < 6; k++) {
        ctx.beginPath()
        ctx.ellipse(cx + k * rng.range(30, 50), cy + rng.range(-8, 8), rng.range(50, 110), rng.range(14, 26), 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Collines en strates (perspective atmosphérique : plus loin = plus clair).
    const hills: [string, number, number][] = [
      ['#d79a9a', 0.62, 0.05], ['#a98aa6', 0.67, 0.06], ['#6f7fa4', 0.73, 0.06], ['#4d6a6e', 0.8, 0.05],
    ]
    hills.forEach(([color, base, amp], i) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x <= w; x += 16) {
        const y = h * base - Math.sin(x * 0.002 + i * 2) * h * amp - Math.sin(x * 0.007 + i) * h * amp * 0.3
        ctx.lineTo(x, y)
      }
      ctx.lineTo(w, h)
      ctx.fill()
    })

    // Petites maisons aux fenêtres allumées.
    for (let i = 0; i < 14; i++) {
      const hx = rng.range(0, w)
      const hy = h * rng.range(0.78, 0.84)
      const hw = rng.range(26, 48)
      ctx.fillStyle = '#3c4a5c'
      ctx.fillRect(hx, hy - hw * 0.6, hw, hw * 0.6)
      ctx.beginPath()
      ctx.moveTo(hx - 4, hy - hw * 0.6)
      ctx.lineTo(hx + hw / 2, hy - hw)
      ctx.lineTo(hx + hw + 4, hy - hw * 0.6)
      ctx.fill()
      ctx.fillStyle = '#ffd38a'
      ctx.fillRect(hx + hw * 0.2, hy - hw * 0.42, hw * 0.18, hw * 0.18)
      if (rng.next() > 0.4) ctx.fillRect(hx + hw * 0.6, hy - hw * 0.42, hw * 0.18, hw * 0.18)
    }

    // Premier plan : rangée d'arbres ronds et sapins.
    for (let i = 0; i < 40; i++) {
      const tx = rng.range(-40, w + 40)
      const ty = h * rng.range(0.86, 0.95)
      const r = rng.range(40, 90)
      ctx.fillStyle = rng.pick(['#2f4f45', '#36594a', '#28443c', palette.leafDark])
      if (rng.next() > 0.5) {
        ctx.beginPath()
        ctx.arc(tx, ty - r * 0.6, r, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.beginPath()
        ctx.moveTo(tx, ty - r * 2.2)
        ctx.lineTo(tx - r * 0.7, ty + 10)
        ctx.lineTo(tx + r * 0.7, ty + 10)
        ctx.fill()
      }
    }
    ctx.fillStyle = '#22392f'
    ctx.fillRect(0, h * 0.93, w, h * 0.07)
  })
}
