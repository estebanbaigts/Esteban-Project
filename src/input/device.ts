import { gameStore } from '@/state/gameStore'

/**
 * Détection des écrans tactiles (téléphones, tablettes) : on y remplace le
 * verrouillage de la souris par un joystick virtuel et un « regard » au doigt.
 */
export const IS_TOUCH =
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches

/**
 * Rend la main à l'interface (pour cliquer dans une fiche) :
 * libère la souris sur ordinateur, met l'exploration en pause sur mobile.
 */
export function releaseControls() {
  if (IS_TOUCH) gameStore.set({ isPlaying: false, focused: null })
  else document.exitPointerLock()
}

/** Reprend l'exploration (équivalent mobile du verrouillage de la souris). */
export function resumeTouchPlay() {
  gameStore.set({ isPlaying: true, hasEntered: true, radioOpen: false, viewingProject: null, infoPanel: null })
}
