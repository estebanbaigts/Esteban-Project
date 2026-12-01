import { gameStore } from '@/state/gameStore'

/**
 * Interface en jeu, volontairement minimale pour ne pas casser l'immersion :
 * point de visée (qui grossit sur un objet interactif), invite « E » et
 * rappel discret de la musique en cours.
 */
export function Hud({ visible }: { visible: boolean }) {
  const focused = gameStore.use((s) => s.focused)
  const playing = gameStore.use((s) => s.radioPlaying)
  const soundOn = gameStore.use((s) => s.soundOn)

  return (
    <div className={`hud ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
      <div className={`hud-crosshair ${focused ? 'is-active' : ''}`} />
      {focused && (
        <p className="hud-prompt">
          <kbd>E</kbd> {focused.label}
        </p>
      )}
      {playing && <p className="hud-music">♪ La playlist d’Esteban</p>}
      <p className="hud-hint">ZQSD · Souris · E interagir · Maj courir · M son {soundOn ? 'activé' : 'coupé'} · Échap pause</p>
    </div>
  )
}
