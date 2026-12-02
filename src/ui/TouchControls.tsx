import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { touchInput } from '@/input/touchInput'
import { gameStore } from '@/state/gameStore'

/**
 * Commandes tactiles (téléphones, tablettes) :
 *  - joystick virtuel en bas à gauche pour se déplacer ;
 *  - glisser le doigt ailleurs sur l'écran pour regarder ;
 *  - toucher brièvement un objet pour interagir avec lui ;
 *  - bouton pause en haut à gauche.
 *
 * Plusieurs doigts sont gérés en même temps (on marche et on regarde à la
 * fois) grâce aux identifiants de pointeur.
 */

const JOYSTICK_RADIUS = 52
/** Un tap = doigt levé vite, sans avoir bougé. */
const TAP_MAX_MOVE = 10
const TAP_MAX_MS = 280

export function TouchControls({ visible }: { visible: boolean }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const joystickPointer = useRef<number | null>(null)
  const joystickCenter = useRef({ x: 0, y: 0 })
  const lookPointer = useRef<{ id: number; x: number; y: number; startX: number; startY: number; t: number } | null>(null)

  /* --- Joystick ---------------------------------------------------------- */
  const onJoystickDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    joystickPointer.current = e.pointerId
    const rect = e.currentTarget.getBoundingClientRect()
    joystickCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    onJoystickMove(e)
  }
  const onJoystickMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (joystickPointer.current !== e.pointerId) return
    let dx = e.clientX - joystickCenter.current.x
    let dy = e.clientY - joystickCenter.current.y
    const length = Math.hypot(dx, dy)
    if (length > JOYSTICK_RADIUS) {
      dx = (dx / length) * JOYSTICK_RADIUS
      dy = (dy / length) * JOYSTICK_RADIUS
    }
    setKnob({ x: dx, y: dy })
    touchInput.move.x = dx / JOYSTICK_RADIUS
    touchInput.move.y = -dy / JOYSTICK_RADIUS
  }
  const onJoystickUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (joystickPointer.current !== e.pointerId) return
    joystickPointer.current = null
    setKnob({ x: 0, y: 0 })
    touchInput.move.x = 0
    touchInput.move.y = 0
  }

  /* --- Regard + tap ------------------------------------------------------ */
  const onLookDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (lookPointer.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    lookPointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, t: performance.now() }
  }
  const onLookMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = lookPointer.current
    if (!p || p.id !== e.pointerId) return
    touchInput.look.x += e.clientX - p.x
    touchInput.look.y += e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
  }
  const onLookUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = lookPointer.current
    if (!p || p.id !== e.pointerId) return
    lookPointer.current = null
    const moved = Math.hypot(e.clientX - p.startX, e.clientY - p.startY)
    if (moved < TAP_MAX_MOVE && performance.now() - p.t < TAP_MAX_MS) {
      touchInput.tap = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 }
    }
  }

  return (
    <div className={`touch-controls ${visible ? 'is-visible' : ''}`}>
      <div
        className="touch-look"
        onPointerDown={onLookDown}
        onPointerMove={onLookMove}
        onPointerUp={onLookUp}
        onPointerCancel={onLookUp}
      />
      <div
        className="touch-joystick"
        onPointerDown={onJoystickDown}
        onPointerMove={onJoystickMove}
        onPointerUp={onJoystickUp}
        onPointerCancel={onJoystickUp}
        aria-label="Joystick de déplacement"
      >
        <div className="touch-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>
      <button className="touch-pause" onClick={() => gameStore.set({ isPlaying: false, focused: null })} aria-label="Pause">
        ❚❚
      </button>
    </div>
  )
}
