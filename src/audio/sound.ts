import { gameStore } from '@/state/gameStore'

/**
 * Moteur audio minimaliste basé sur la Web Audio API.
 *
 * Aucun fichier son : les bruitages sont *synthétisés* (bruit filtré +
 * petite onde grave), ce qui ne pèse rien et sonne cohérent avec le style.
 *
 * Les navigateurs n'autorisent le son qu'après une interaction : le
 * contexte audio est donc créé paresseusement, au premier clic (bouton
 * « Entrer dans la chambre »).
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null

/** À appeler depuis un geste utilisateur (clic) pour débloquer le son. */
export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    // Une seconde de bruit blanc, réutilisée par tous les bruitages.
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    applyMute(gameStore.get().soundOn)
    gameStore.subscribe(() => applyMute(gameStore.get().soundOn))
  }
  if (ctx.state === 'suspended') void ctx.resume()
}

/**
 * Accès au cœur audio (contexte, sortie principale, bruit blanc partagé)
 * pour les autres modules (radio). `null` tant que le son n'est pas débloqué.
 */
export function getAudio() {
  return ctx && master && noise ? { ctx, master, noise } : null
}

function applyMute(on: boolean) {
  if (master && ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05)
}

export type Surface = 'wood' | 'rug'

/**
 * Un pas. Sur le parquet : petit « toc » boisé (bruit passe-bande + note
 * grave courte). Sur le tapis : frottement étouffé, plus doux.
 * Chaque pas varie légèrement en hauteur et en volume pour ne jamais sonner
 * mécanique.
 */
export function playFootstep(surface: Surface, intensity = 1) {
  if (!ctx || !master || !noise || ctx.state !== 'running') return
  const t = ctx.currentTime
  const pitch = 0.85 + Math.random() * 0.3
  const volume = (surface === 'wood' ? 0.32 : 0.16) * intensity * (0.85 + Math.random() * 0.3)

  // Bruit filtré : le « contact » de la semelle.
  const src = ctx.createBufferSource()
  src.buffer = noise
  src.playbackRate.value = pitch
  const filter = ctx.createBiquadFilter()
  filter.type = surface === 'wood' ? 'bandpass' : 'lowpass'
  filter.frequency.value = (surface === 'wood' ? 900 : 420) * pitch
  filter.Q.value = surface === 'wood' ? 1.2 : 0.7
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(volume, t + 0.008)
  env.gain.exponentialRampToValueAtTime(0.001, t + (surface === 'wood' ? 0.12 : 0.18))
  src.connect(filter).connect(env).connect(master)
  src.start(t, Math.random() * 0.8, 0.25)

  // Résonance grave du plancher (uniquement sur le bois).
  if (surface === 'wood') {
    const osc = ctx.createOscillator()
    osc.frequency.setValueAtTime(110 * pitch, t)
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.09)
    const body = ctx.createGain()
    body.gain.setValueAtTime(volume * 0.9, t)
    body.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
    osc.connect(body).connect(master)
    osc.start(t)
    osc.stop(t + 0.12)
  }
}
