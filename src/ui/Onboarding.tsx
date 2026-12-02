import { useEffect, useState } from 'react'
import { IS_TOUCH } from '@/input/device'
import { gameStore } from '@/state/gameStore'

/**
 * Guidage du premier lancement : trois petites bulles successives pour que
 * personne ne passe à côté des projets.
 *
 *  1. se déplacer et regarder (quelques secondes) ;
 *  2. viser un cadre et appuyer sur E — reste affichée jusqu'à l'ouverture
 *     d'un premier projet ;
 *  3. les autres surprises de la chambre (radio, CV, téléphone).
 *
 * Mémorisé dans le navigateur : le guidage ne s'affiche qu'une fois.
 */

const STORAGE_KEY = 'estebans-room:onboarding-done'

const STEPS = IS_TOUCH
  ? [
      'Utilise le joystick pour avancer et glisse le doigt pour regarder autour de toi.',
      'Mes projets sont accrochés au mur, à gauche : approche-toi et touche un cadre pour le découvrir.',
      'Il y a d’autres choses à toucher : la radio sur le buffet, mon CV sur le bureau, le téléphone près du lit…',
    ]
  : [
      'Déplace-toi avec ZQSD (ou WASD) et regarde autour de toi avec la souris.',
      'Mes projets sont accrochés au mur, à gauche : vise un cadre et appuie sur E pour le découvrir.',
      'Il y a d’autres choses à découvrir : la radio sur le buffet, mon CV sur le bureau, le téléphone près du lit…',
    ]

function alreadyDone() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function markDone() {
  try {
    localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // Stockage indisponible : le guidage réapparaîtra à la prochaine visite.
  }
}

export function Onboarding() {
  const isPlaying = gameStore.use((s) => s.isPlaying)
  const busy = gameStore.use((s) => s.viewingProject !== null || s.infoPanel !== null || s.radioOpen)
  const [step, setStep] = useState(() => (alreadyDone() ? STEPS.length : 0))

  // Étape 1 → 2 après quelques secondes d'exploration.
  useEffect(() => {
    if (step !== 0 || !isPlaying) return
    const t = window.setTimeout(() => setStep(1), 7000)
    return () => window.clearTimeout(t)
  }, [step, isPlaying])

  // Étape 2 → 3 dès qu'un projet est ouvert (peu importe à quelle étape on en est).
  useEffect(
    () =>
      gameStore.subscribe(() => {
        if (gameStore.get().viewingProject) setStep((s) => (s < 2 ? 2 : s))
      }),
    [],
  )

  // Étape 3 : affichée un moment, puis le guidage est terminé.
  useEffect(() => {
    if (step !== 2 || !isPlaying || busy) return
    const t = window.setTimeout(() => {
      setStep(STEPS.length)
      markDone()
    }, 9000)
    return () => window.clearTimeout(t)
  }, [step, isPlaying, busy])

  const skip = () => {
    setStep(STEPS.length)
    markDone()
  }

  const visible = step < STEPS.length && isPlaying && !busy
  return (
    <div className={`onboarding ${visible ? 'is-visible' : ''}`} role="status" aria-live="polite">
      {step < STEPS.length && (
        <>
          <span className="onboarding-step">
            {step + 1} / {STEPS.length}
          </span>
          <p>{STEPS[step]}</p>
          <button onClick={skip} aria-label="Passer le guidage">
            Passer
          </button>
        </>
      )}
    </div>
  )
}
