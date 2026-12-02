import { STATIONS } from '@/audio/stations'
import { IS_TOUCH } from '@/input/device'
import { interactables } from '@/interaction/registry'
import { gameStore } from '@/state/gameStore'

/**
 * Interface en jeu, volontairement minimale pour ne pas casser l'immersion :
 * point de visée (qui grossit sur un objet interactif), invite « E » et
 * rappel discret de la musique en cours.
 */
export function Hud({ visible }: { visible: boolean }) {
  const focused = gameStore.use((s) => s.focused)
  const playing = gameStore.use((s) => s.radioPlaying || s.spotifyPlaying)
  const soundOn = gameStore.use((s) => s.soundOn)
  const station = gameStore.use((s) => s.radioStation)
  const spotify = gameStore.use((s) => s.spotifyPlaying)
  const stationLabel = spotify ? 'La playlist d’Esteban (Spotify)' : `${STATIONS[station].name} — ${STATIONS[station].mood}`

  return (
    <div className={`hud ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
      <div className={`hud-crosshair ${focused ? 'is-active' : ''}`} />
      {focused &&
        (IS_TOUCH ? (
          // Mobile : chaque action devient un bouton à toucher.
          <div className="hud-prompt is-touch">
            {focused.actions.map(({ keyLabel, label }) => (
              <button key={keyLabel} onClick={() => interactables.get(focused.id)?.actions.find((a) => a.keyLabel === keyLabel)?.run()}>
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div className="hud-prompt">
            {focused.actions.map(({ keyLabel, label }) => (
              <span key={keyLabel}>
                <kbd>{keyLabel}</kbd> {label}
              </span>
            ))}
          </div>
        ))}
      {playing && <p className="hud-music">♪ {stationLabel}</p>}
      {!IS_TOUCH && <p className="hud-hint">ZQSD · Souris · E interagir · Maj courir · M son {soundOn ? 'activé' : 'coupé'} · Échap pause</p>}
    </div>
  )
}
