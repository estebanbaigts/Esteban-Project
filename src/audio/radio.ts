import { gameStore } from '@/state/gameStore'
import { getAudio } from './sound'
import { STATIONS, type Station } from './stations'

/**
 * Moteur de la radio : joue les stations (src/audio/stations.ts) en
 * synthétisant chaque instrument avec la Web Audio API, et diffuse le son
 * depuis la position de la radio dans la pièce.
 *
 * Chaîne audio :
 *   instruments → bus → filtre « ton » → compresseur → panner 3D → sortie
 *
 * Le panner HRTF place la source dans l'espace : plus on s'éloigne de la
 * radio, plus elle est faible, et elle passe à gauche/droite selon le regard
 * (l'auditeur suit la caméra, voir AudioListenerSync).
 *
 * Séquenceur : technique du « lookahead » (Chris Wilson) — un minuteur
 * léger programme les notes ~250 ms à l'avance sur l'horloge audio, qui est
 * parfaitement précise même si le thread principal a un hoquet.
 */

const LOOKAHEAD = 0.25 // s programmées à l'avance (absorbe les hoquets du thread principal)
const TICK_MS = 25 // fréquence du minuteur

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

interface Graph {
  ctx: AudioContext
  bus: GainNode
  noise: AudioBuffer
  output: GainNode
  panner: PannerNode
  tone: BiquadFilterNode
  crackle: AudioBufferSourceNode | null
}

let graph: Graph | null = null
let timer: number | null = null
let station = 0
let step = 0
let bar = 0
let nextTime = 0
/** Instant (horloge audio) du premier temps : sert à caler l'animation sur la musique. */
let beatOrigin = 0
/** Position de la radio dans la pièce (renseignée par le composant 3D). */
const radioPosition = { x: 0, y: 0.8, z: 0 }

/* ------------------------------------------------------------------------ */
/* Construction du graphe audio                                             */
/* ------------------------------------------------------------------------ */

function buildGraph(): Graph | null {
  const audio = getAudio()
  if (!audio) return null
  const { ctx, master, noise } = audio

  const panner = ctx.createPanner()
  panner.panningModel = 'HRTF'
  panner.distanceModel = 'inverse'
  panner.refDistance = 1.2 // pleine puissance à 1,2 m
  panner.rolloffFactor = 1.1
  panner.maxDistance = 20
  setPannerPosition(panner, ctx)

  const output = ctx.createGain()
  output.gain.value = 0
  const compressor = ctx.createDynamicsCompressor()
  compressor.threshold.value = -18
  compressor.ratio.value = 3
  const tone = ctx.createBiquadFilter()
  tone.type = 'lowpass'
  tone.Q.value = 0.5
  const bus = ctx.createGain()
  bus.gain.value = 0.55

  bus.connect(tone).connect(compressor).connect(output).connect(panner).connect(master)
  return { ctx, bus, noise, output, panner, tone, crackle: null }
}

function setPannerPosition(panner: PannerNode, ctx: AudioContext) {
  const { x, y, z } = radioPosition
  if (panner.positionX) {
    panner.positionX.setValueAtTime(x, ctx.currentTime)
    panner.positionY.setValueAtTime(y, ctx.currentTime)
    panner.positionZ.setValueAtTime(z, ctx.currentTime)
  } else {
    panner.setPosition(x, y, z)
  }
}

/* ------------------------------------------------------------------------ */
/* Instruments                                                              */
/* ------------------------------------------------------------------------ */

/** Piano électrique doux : fondamentale + harmonique, attaque feutrée. */
function epiano(g: Graph, midi: number, t: number, duration: number, velocity: number) {
  const { ctx, bus } = g
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.09 * velocity, t + 0.015)
  env.gain.exponentialRampToValueAtTime(0.035 * velocity, t + 0.6)
  env.gain.exponentialRampToValueAtTime(0.0005, t + duration)
  env.connect(bus)
  const f = midiToHz(midi)
  ;[
    [f, 'sine', 1],
    [f * 2.0, 'sine', 0.25],
    [f * 1.003, 'triangle', 0.35],
  ].forEach(([freq, type, level]) => {
    const osc = ctx.createOscillator()
    osc.type = type as OscillatorType
    osc.frequency.value = freq as number
    const lvl = ctx.createGain()
    lvl.gain.value = level as number
    osc.connect(lvl).connect(env)
    osc.start(t)
    osc.stop(t + duration + 0.05)
  })
}

/** Basse ronde (triangle + sous-basse sinus). */
function bass(g: Graph, midi: number, t: number, duration: number) {
  const { ctx, bus } = g
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.28, t + 0.01)
  env.gain.exponentialRampToValueAtTime(0.001, t + duration)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 700
  env.connect(filter).connect(bus)
  ;(['triangle', 'sine'] as OscillatorType[]).forEach((type, i) => {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.value = midiToHz(midi - i * 12)
    osc.connect(env)
    osc.start(t)
    osc.stop(t + duration + 0.05)
  })
}

/** Grosse caisse : sinus dont la hauteur chute rapidement. */
function kick(g: Graph, t: number, velocity = 1) {
  const { ctx, bus } = g
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(130, t)
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.12)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0.7 * velocity, t)
  env.gain.exponentialRampToValueAtTime(0.001, t + 0.32)
  osc.connect(env).connect(bus)
  osc.start(t)
  osc.stop(t + 0.35)
}

/** Bruit filtré court : caisse claire, charleston, craquements. */
function noiseHit(g: Graph, t: number, opts: { type: BiquadFilterType; freq: number; q?: number; gain: number; decay: number }) {
  const { ctx, bus, noise } = g
  const src = ctx.createBufferSource()
  src.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = opts.type
  filter.frequency.value = opts.freq
  filter.Q.value = opts.q ?? 0.8
  const env = ctx.createGain()
  env.gain.setValueAtTime(opts.gain, t)
  env.gain.exponentialRampToValueAtTime(0.0005, t + opts.decay)
  src.connect(filter).connect(env).connect(bus)
  src.start(t, Math.random() * 0.5, opts.decay + 0.05)
}

/** Mélodie : triangle avec léger vibrato. */
function lead(g: Graph, midi: number, t: number, duration: number) {
  const { ctx, bus } = g
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  osc.frequency.value = midiToHz(midi)
  const vibrato = ctx.createOscillator()
  vibrato.frequency.value = 5.2
  const depth = ctx.createGain()
  depth.gain.value = 4
  vibrato.connect(depth).connect(osc.frequency)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.06, t + 0.03)
  env.gain.exponentialRampToValueAtTime(0.0008, t + duration)
  osc.connect(env).connect(bus)
  ;[osc, vibrato].forEach((o) => {
    o.start(t)
    o.stop(t + duration + 0.05)
  })
}

/* ------------------------------------------------------------------------ */
/* Séquenceur                                                               */
/* ------------------------------------------------------------------------ */

/** Programme tous les instruments d'un pas (double croche). */
function scheduleStep(g: Graph, s: Station, stepIndex: number, barIndex: number, t: number) {
  const sixteenth = 60 / s.bpm / 4
  const { chord, bass: root } = s.progression[barIndex % s.progression.length]
  const inBar = stepIndex % 16

  if (s.kick.includes(inBar)) kick(g, t, inBar === 0 ? 1 : 0.75)
  if (s.snare.includes(inBar)) {
    noiseHit(g, t, { type: 'bandpass', freq: 1800, q: 0.7, gain: s.crackle ? 0.16 : 0.24, decay: 0.16 })
  }
  if (inBar % s.hatEvery === 0) {
    const accent = inBar % 4 === 0 ? 1 : 0.55
    if (Math.random() > 0.08) noiseHit(g, t, { type: 'highpass', freq: 7500, gain: 0.05 * accent, decay: 0.045 })
  }

  // Accords : tenus en lo-fi, stabs courts en city pop.
  if (s.chordHits.includes(inBar)) {
    const length = s.chordHits.length > 1 ? sixteenth * 3 : sixteenth * 15
    chord.forEach((note, i) => epiano(g, note, t + i * 0.012, length, inBar === 0 ? 1 : 0.75))
  }

  // Basse.
  if (s.bassStyle === 'roots') {
    if (inBar === 0) bass(g, root, t, sixteenth * 7)
    if (inBar === 8) bass(g, root + (Math.random() > 0.5 ? 7 : 0), t, sixteenth * 7)
  } else if (inBar % 2 === 0) {
    bass(g, root + (inBar % 4 === 2 ? 12 : 0), t, sixteenth * 1.6)
  }

  // Mélodie : notes tirées au hasard dans la gamme, plutôt sur les croches.
  if (inBar % 2 === 0 && Math.random() < s.melodyDensity) {
    const note = s.scale[Math.floor(Math.random() * s.scale.length)]
    lead(g, note, t, sixteenth * (2 + Math.floor(Math.random() * 3)))
  }

  // Craquements de vinyle aléatoires.
  if (s.crackle && Math.random() < 0.35) {
    noiseHit(g, t + Math.random() * sixteenth, { type: 'highpass', freq: 3000, gain: 0.03 + Math.random() * 0.04, decay: 0.008 })
  }
}

function tick() {
  if (!graph) return
  const s = STATIONS[station]
  const sixteenth = 60 / s.bpm / 4
  // Si le navigateur a été bloqué (onglet en arrière-plan…), on reprend
  // proprement « maintenant » au lieu de jouer d'un coup toutes les notes en retard.
  if (nextTime < graph.ctx.currentTime - 0.05) {
    const missed = Math.ceil((graph.ctx.currentTime - nextTime) / sixteenth)
    step += missed
    bar = Math.floor(step / 16)
    nextTime += missed * sixteenth
  }
  while (nextTime < graph.ctx.currentTime + LOOKAHEAD) {
    // Swing : les contretemps de croche sont légèrement retardés.
    const swingDelay = step % 4 === 2 ? sixteenth * s.swing : 0
    scheduleStep(graph, s, step, bar, nextTime + swingDelay)
    nextTime += sixteenth
    step++
    bar = Math.floor(step / 16)
  }
}

/** Souffle de vinyle continu (bruit très filtré, très bas). */
function startHiss(g: Graph) {
  const src = g.ctx.createBufferSource()
  src.buffer = g.noise
  src.loop = true
  const filter = g.ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 2500
  const gain = g.ctx.createGain()
  gain.gain.value = 0.012
  src.connect(filter).connect(gain).connect(g.bus)
  src.start()
  g.crackle = src
}

/* ------------------------------------------------------------------------ */
/* API publique                                                             */
/* ------------------------------------------------------------------------ */

function applyStation(g: Graph) {
  const s = STATIONS[station]
  g.tone.frequency.setTargetAtTime(s.tone, g.ctx.currentTime, 0.1)
  g.crackle?.stop()
  g.crackle = null
  if (s.crackle) startHiss(g)
  gameStore.set({ radioStation: station, radioBpm: s.bpm })
}

export const radio = {
  /** Allume la radio sur la station courante. Doit suivre un geste utilisateur. */
  start() {
    graph ??= buildGraph()
    if (!graph || timer !== null) return
    if (graph.ctx.state === 'suspended') void graph.ctx.resume()
    applyStation(graph)
    step = 0
    bar = 0
    nextTime = graph.ctx.currentTime + 0.08
    beatOrigin = nextTime
    graph.output.gain.setTargetAtTime(1, graph.ctx.currentTime, 0.15)
    timer = window.setInterval(tick, TICK_MS)
    gameStore.set({ radioPlaying: true })
  },

  /** Éteint la radio avec un court fondu. */
  stop() {
    if (!graph || timer === null) return
    window.clearInterval(timer)
    timer = null
    graph.output.gain.setTargetAtTime(0, graph.ctx.currentTime, 0.12)
    graph.crackle?.stop(graph.ctx.currentTime + 0.5)
    graph.crackle = null
    gameStore.set({ radioPlaying: false })
  },

  toggle() {
    if (timer === null) radio.start()
    else radio.stop()
  },

  /** Passe à la station suivante (et allume la radio si besoin). */
  nextStation() {
    station = (station + 1) % STATIONS.length
    if (timer === null) radio.start()
    else if (graph) {
      applyStation(graph)
      beatOrigin = nextTime - (step % 4) * (60 / STATIONS[station].bpm / 4)
      // Petite « coupure » de changement de fréquence.
      noiseHit(graph, graph.ctx.currentTime, { type: 'bandpass', freq: 1200, gain: 0.08, decay: 0.25 })
    }
  },

  /** Position dans le temps en cours, de 0 (sur le temps) à 1 (juste avant le suivant). */
  beatPhase() {
    if (!graph || timer === null) return 0
    const beats = ((graph.ctx.currentTime - beatOrigin) * STATIONS[station].bpm) / 60
    return beats < 0 ? 0 : beats % 1
  },

  get isOn() {
    return timer !== null
  },

  /** Position de la radio dans la pièce (coordonnées monde). */
  setPosition(x: number, y: number, z: number) {
    Object.assign(radioPosition, { x, y, z })
    if (graph) setPannerPosition(graph.panner, graph.ctx)
  },
}

export { STATIONS }
