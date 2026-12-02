import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { IS_TOUCH } from '@/input/device'
import { gameStore, SENSITIVITY, setSensitivity } from '@/state/gameStore'

interface StartScreenProps {
  visible: boolean
  /** Le visiteur est déjà entré une fois : on affiche l'écran de pause. */
  paused: boolean
  loading: boolean
}

const TOUCH_CONTROLS: [string, string][] = [
  ['Joystick', 'se déplacer'],
  ['Glisser', 'regarder autour'],
  ['Toucher', 'ouvrir un objet'],
  ['❚❚', 'mettre en pause'],
]

const CONTROLS: [string, string][] = [
  ['Z Q S D / W A S D', 'se déplacer'],
  ['Souris', 'regarder autour'],
  ['E', 'interagir avec un objet'],
  ['Maj', 'marcher plus vite'],
  ['M', 'couper / remettre le son'],
  ['Échap', 'mettre en pause'],
]

/**
 * Écran d'accueil / de pause, superposé au canvas.
 *
 * Le bouton porte la classe `lock-trigger` : PointerLockControls (côté 3D)
 * écoute ses clics pour verrouiller la souris. Le curseur règle la
 * sensibilité de la souris (mémorisée dans le navigateur). L'apparition/disparition est animée
 * avec GSAP (fondu + léger décalage vertical de la carte).
 */
export function StartScreen({ visible, paused, loading }: StartScreenProps) {
  const sensitivity = gameStore.use((s) => s.sensitivity)
  const root = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(root.current, { autoAlpha: visible ? 1 : 0, duration: visible ? 0.45 : 0.6, ease: 'power2.out' })
      gsap.fromTo(card.current, { y: visible ? 18 : 0 }, { y: visible ? 0 : -12, duration: 0.6, ease: 'power3.out' })
    })
    return () => ctx.revert()
  }, [visible])

  return (
    <div ref={root} className="start-screen">
      <div ref={card} className="start-card">
        <p className="start-kicker">{paused ? 'Pause' : 'Portfolio · Creative Developer'}</p>
        <h1 className="start-title">
          Esteban<span>’s</span> Room
        </h1>
        <p className="start-text">
          {paused
            ? 'La chambre vous attend. Reprenez la visite quand vous voulez.'
            : 'Entrez, faites comme chez vous. Explorez la chambre et découvrez les projets accrochés aux murs.'}
        </p>

        <button id="enter-room" className="start-button lock-trigger" disabled={loading}>
          {loading ? 'Préparation de la chambre…' : paused ? 'Reprendre la visite' : 'Entrer dans la chambre'}
        </button>

        <label className="start-sensitivity" htmlFor="sensitivity">
          <span>{IS_TOUCH ? 'Sensibilité du regard' : 'Sensibilité de la souris'}</span>
          <input
            id="sensitivity"
            type="range"
            min={SENSITIVITY.min}
            max={SENSITIVITY.max}
            step={0.05}
            value={sensitivity}
            onChange={(e) => setSensitivity(Number(e.target.value))}
          />
          <output>{Math.round((sensitivity / SENSITIVITY.default) * 100)} %</output>
        </label>

        <ul className="start-controls">
          {(IS_TOUCH ? TOUCH_CONTROLS : CONTROLS).map(([keys, label]) => (
            <li key={keys}>
              <kbd>{keys}</kbd>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
