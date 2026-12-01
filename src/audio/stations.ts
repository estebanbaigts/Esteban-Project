/**
 * Stations de la radio : chaque station est une « partition génératrice »
 * jouée en direct par le moteur (src/audio/radio.ts). Rien n'est enregistré :
 * les notes sont tirées à chaque mesure dans une grille d'accords, donc la
 * musique ne se répète jamais exactement.
 *
 * Notes en MIDI (60 = do central). Un « pas » = une double croche (16 par mesure).
 */

export interface Station {
  name: string
  /** Petite description affichée dans le HUD. */
  mood: string
  bpm: number
  /** Retard des contretemps (0 = droit, 0.33 ≈ swing léger façon hip-hop). */
  swing: number
  /** Coupure du filtre général : plus bas = son plus feutré, « cassette ». */
  tone: number
  /** Une entrée par mesure : voicing de l'accord + fondamentale de la basse. */
  progression: { chord: number[]; bass: number }[]
  /** Gamme dans laquelle la mélodie pioche. */
  scale: number[]
  /** Pas (0-15) des coups de grosse caisse, caisse claire, accords. */
  kick: number[]
  snare: number[]
  chordHits: number[]
  /** Charleston : 2 = croches, 1 = doubles croches. */
  hatEvery: number
  /** Basse : 'roots' (longues notes) ou 'bounce' (croches octaviées, funky). */
  bassStyle: 'roots' | 'bounce'
  /** Probabilité d'une note de mélodie sur chaque croche. */
  melodyDensity: number
  /** Craquement de vinyle. */
  crackle: boolean
}

export const STATIONS: Station[] = [
  {
    name: 'Lo-fi Chambre',
    mood: 'lo-fi chill · vinyle',
    bpm: 76,
    swing: 0.3,
    tone: 2400,
    // Fmaj7 → Em7 → Dm7 → Cmaj9 : la descente la plus « cosy » qui soit.
    progression: [
      { chord: [53, 57, 60, 64], bass: 41 },
      { chord: [52, 55, 59, 62], bass: 40 },
      { chord: [50, 53, 57, 60], bass: 38 },
      { chord: [48, 55, 59, 62, 64], bass: 36 },
    ],
    scale: [72, 74, 76, 79, 81, 84],
    kick: [0, 7, 10],
    snare: [4, 12],
    chordHits: [0],
    hatEvery: 2,
    bassStyle: 'roots',
    melodyDensity: 0.22,
    crackle: true,
  },
  {
    name: 'Tokyo Night',
    mood: 'city pop · nuit à Shibuya',
    bpm: 102,
    swing: 0,
    tone: 6500,
    // Fmaj9 → G6 → Em7 → Am9 : couleur city pop japonaise des années 80.
    progression: [
      { chord: [53, 57, 60, 64, 67], bass: 41 },
      { chord: [55, 59, 62, 64], bass: 43 },
      { chord: [52, 55, 59, 62], bass: 40 },
      { chord: [57, 60, 64, 67, 71], bass: 45 },
    ],
    scale: [69, 72, 74, 76, 79, 81],
    kick: [0, 6, 8, 14],
    snare: [4, 12],
    chordHits: [0, 6, 10],
    hatEvery: 1,
    bassStyle: 'bounce',
    melodyDensity: 0.38,
    crackle: false,
  },
]
