import { useEffect, useRef } from 'react'

/**
 * Suivi des touches enfoncées, par **code physique** (`KeyboardEvent.code`).
 *
 * Avantage décisif : `KeyW` désigne la touche en haut à gauche du bloc de
 * lettres quelle que soit la disposition. Un clavier AZERTY (ZQSD) et un
 * clavier QWERTY (WASD) fonctionnent donc sans aucune configuration.
 */

const BINDINGS = {
  forward: ['KeyW', 'ArrowUp'],
  backward: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'],
} as const

export type Action = keyof typeof BINDINGS

export function useKeyboard() {
  const pressed = useRef(new Set<string>())

  useEffect(() => {
    const down = (e: KeyboardEvent) => pressed.current.add(e.code)
    const up = (e: KeyboardEvent) => pressed.current.delete(e.code)
    // Si la fenêtre perd le focus, on relâche tout (évite de « glisser » sans fin).
    const reset = () => pressed.current.clear()

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset)
    }
  }, [])

  /** Indique si une action est active (lecture à chaque frame, sans re-render). */
  const isActive = (action: Action) => BINDINGS[action].some((code) => pressed.current.has(code))
  return isActive
}
