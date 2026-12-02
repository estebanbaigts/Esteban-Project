import type { ProjectId } from '@/config/projects'
import { createStore } from './createStore'

/**
 * État global de l'expérience.
 *
 * - `sceneReady`  : tout est monté, compilé et affiché (on peut entrer sans freeze) ;
 * - `isPlaying`   : la souris est verrouillée, le visiteur explore ;
 * - `hasEntered`  : il est déjà entré une fois (l'accueil devient « pause ») ;
 * - `focused`     : objet interactif actuellement visé (null sinon) ;
 * - `radioOpen`   : le panneau de la radio est affiché ;
 * - `radioPlaying`: la radio joue une de ses stations (musique générée) ;
 * - `spotifyPlaying`: le lecteur Spotify (panneau) joue ;
 * - `radioStation` / `radioBpm` : station en cours et son tempo (anime la radio) ;
 * - `infoPanel`    : fiche « À propos » ou « Contact » ouverte ;
 * - `viewingProject`: projet dont la fiche est ouverte (caméra devant son cadre) ;
 * - `cameraLocked` : la caméra est animée par la visite d'un projet, le joueur
 *                    ne la pilote plus (aller ET retour) ;
 * - `sensitivity` : multiplicateur de vitesse de la souris (réglable, mémorisé) ;
 * - `soundOn`     : bruitages activés (touche M).
 */

export interface FocusTarget {
  id: string
  /** Actions affichées dans le HUD : touche + libellé (« E · Allumer la radio »…). */
  actions: { keyLabel: string; label: string }[]
}

const SENSITIVITY_KEY = 'estebans-room:sensitivity'
export const SENSITIVITY = { min: 0.15, max: 1.2, default: 0.5 }

function readSensitivity() {
  try {
    const value = Number(localStorage.getItem(SENSITIVITY_KEY))
    return value >= SENSITIVITY.min && value <= SENSITIVITY.max ? value : SENSITIVITY.default
  } catch {
    return SENSITIVITY.default
  }
}

export const gameStore = createStore({
  sceneReady: false,
  isPlaying: false,
  hasEntered: false,
  focused: null as FocusTarget | null,
  radioOpen: false,
  infoPanel: null as 'about' | 'contact' | null,
  viewingProject: null as ProjectId | null,
  cameraLocked: false,
  radioPlaying: false,
  radioStation: 0,
  spotifyPlaying: false,
  radioBpm: 76,
  sensitivity: readSensitivity(),
  soundOn: true,
})

export function setSensitivity(value: number) {
  gameStore.set({ sensitivity: value })
  try {
    localStorage.setItem(SENSITIVITY_KEY, String(value))
  } catch {
    // Stockage indisponible (navigation privée…) : le réglage vaut pour la session.
  }
}
