import { useEffect, useRef, useState } from 'react'
import { PLAYLIST } from '@/config/music'
import { IS_TOUCH } from '@/input/device'
import { gameStore } from '@/state/gameStore'

/**
 * Lecteur de la radio : la playlist Spotify d'Esteban.
 *
 * On utilise l'« iFrame API » officielle de Spotify : elle crée le lecteur
 * intégré et remonte son état (lecture / pause) → la radio 3D s'anime
 * quand la musique joue. Si le script ne se charge pas (bloqueur, page
 * hôte qui interdit les contenus tiers…), une iframe serait bloquée elle
 * aussi : on affiche plutôt une carte « Écouter sur Spotify ».
 *
 * À savoir : sans compte Spotify connecté dans le navigateur, Spotify ne
 * diffuse que des extraits de 30 secondes.
 *
 * Le panneau reste toujours monté (masqué en CSS) : la musique continue
 * quand on le ferme, et le bouton de retour existe dès le départ pour
 * PointerLockControls (qui écoute les clics sur `.lock-trigger`).
 */

const API_SRC = 'https://open.spotify.com/embed/iframe-api/v1'

interface SpotifyController {
  play: () => void
  togglePlay: () => void
  addListener: (event: 'playback_update', cb: (e: { data: { isPaused: boolean } }) => void) => void
}

interface SpotifyIFrameAPI {
  createController: (el: HTMLElement, options: { uri: string; width: string; height: number }, cb: (c: SpotifyController) => void) => void
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void
  }
}

type PlayerMode = 'idle' | 'loading' | 'api' | 'fallback'

export function RadioPanel() {
  const open = gameStore.use((s) => s.radioOpen)
  const playing = gameStore.use((s) => s.spotifyPlaying)
  const [mode, setMode] = useState<PlayerMode>('idle')
  const host = useRef<HTMLDivElement>(null)
  const controller = useRef<SpotifyController | null>(null)

  // Le lecteur n'est créé qu'à la première ouverture (pas de script tiers inutile).
  useEffect(() => {
    if (!open || mode !== 'idle') return
    setMode('loading')

    // L'API remplace l'élément cible par son iframe : on lui donne un nœud
    // créé à la main pour que React n'ait jamais à le gérer.
    const target = document.createElement('div')
    host.current!.appendChild(target)

    const fallback = window.setTimeout(() => setMode((m) => (m === 'api' ? m : 'fallback')), 6000)

    window.onSpotifyIframeApiReady = (api) => {
      api.createController(target, { uri: PLAYLIST.uri, width: '100%', height: 352 }, (c) => {
        window.clearTimeout(fallback)
        controller.current = c
        c.addListener('playback_update', (e) => gameStore.set({ spotifyPlaying: !e.data.isPaused }))
        setMode('api')
      })
    }
    const script = document.createElement('script')
    script.src = API_SRC
    script.async = true
    script.onerror = () => setMode('fallback')
    document.body.appendChild(script)
  }, [open, mode])

  // Échap ferme le panneau (la souris est déjà libre : l'écran de pause prend le relais).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && gameStore.get().radioOpen) gameStore.set({ radioOpen: false })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={`radio-panel ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="radio-card" role="dialog" aria-label="Radio">
        <header className="radio-header">
          <div>
            <p className="radio-kicker">Radio de la chambre</p>
            <h2 className="radio-title">La playlist d’Esteban</h2>
          </div>
          <span className={`radio-status ${playing ? 'is-on' : ''}`}>{playing ? 'En lecture' : 'En pause'}</span>
        </header>

        <div className="radio-player" ref={host}>
          {mode === 'loading' && <p className="radio-note">Connexion à Spotify…</p>}
          {mode === 'fallback' && (
            <a className="radio-fallback" href={PLAYLIST.url} target="_blank" rel="noreferrer">
              <span className="radio-vinyl" aria-hidden="true" />
              <span>
                <strong>Écouter sur Spotify</strong>
                <small>Le lecteur intégré n’est pas disponible ici : la playlist s’ouvre dans un nouvel onglet.</small>
              </span>
            </a>
          )}
        </div>

        {mode === 'api' && (
          <p className="radio-note">
            <a href={PLAYLIST.url} target="_blank" rel="noreferrer">
              Ouvrir la playlist dans Spotify
            </a>
          </p>
        )}

        <div className="radio-actions">
          {mode === 'api' && (
            <button className="radio-button is-secondary" onClick={() => controller.current?.togglePlay()}>
              {playing ? 'Pause' : 'Lecture'}
            </button>
          )}
          <button className="radio-button lock-trigger">Retour dans la chambre</button>
        </div>
        <p className="radio-hint">{IS_TOUCH ? 'La musique continue pendant la visite' : 'Échap pour fermer · la musique continue pendant la visite'}</p>
      </div>
    </div>
  )
}
