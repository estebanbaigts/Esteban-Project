import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'

interface StartScreenProps {
  visible: boolean
  /** Le visiteur est déjà entré une fois : on affiche l'écran de pause. */
  paused: boolean
  loading: boolean
}

const CONTROLS: [string, string][] = [
  ['Z Q S D / W A S D', 'se déplacer'],
  ['Souris', 'regarder autour'],
  ['Maj', 'marcher plus vite'],
  ['Échap', 'mettre en pause'],
]

/**
 * Écran d'accueil / de pause, superposé au canvas.
 *
 * Le bouton porte l'id `enter-room` : PointerLockControls (côté 3D) écoute
 * ses clics pour verrouiller la souris. L'apparition/disparition est animée
 * avec GSAP (fondu + léger décalage vertical de la carte).
 */
export function StartScreen({ visible, paused, loading }: StartScreenProps) {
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

        <button id="enter-room" className="start-button" disabled={loading}>
          {loading ? 'Préparation de la chambre…' : paused ? 'Reprendre la visite' : 'Entrer dans la chambre'}
        </button>

        <ul className="start-controls">
          {CONTROLS.map(([keys, label]) => (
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
