import { useEffect } from 'react'
import { unlockAudio } from './audio/sound'
import { FLAGS } from './config/flags'
import { IS_TOUCH, resumeTouchPlay } from './input/device'
import { useFontsReady } from './hooks/useFontsReady'
import { Experience } from './scene/Experience'
import { gameStore } from './state/gameStore'
import { Hud } from './ui/Hud'
import { InfoPanel } from './ui/InfoPanel'
import { Onboarding } from './ui/Onboarding'
import { ProjectPanel } from './ui/ProjectPanel'
import { RadioPanel } from './ui/RadioPanel'
import { StartScreen } from './ui/StartScreen'
import { TouchControls } from './ui/TouchControls'
import './ui/ui.css'

/**
 * Point d'entrée de l'application : la scène 3D et, par-dessus, l'interface
 * HTML (accueil/pause, HUD, lecteur de la radio). Les deux communiquent via
 * `gameStore` (src/state/gameStore.ts).
 */
export function App() {
  const fontsReady = useFontsReady()
  const isPlaying = gameStore.use((s) => s.isPlaying)
  const hasEntered = gameStore.use((s) => s.hasEntered)
  const radioOpen = gameStore.use((s) => s.radioOpen)
  const sceneReady = gameStore.use((s) => s.sceneReady)
  const viewing = gameStore.use((s) => s.viewingProject)
  const infoOpen = gameStore.use((s) => s.infoPanel !== null)

  useEffect(() => {
    // Le son ne peut démarrer qu'après un geste de l'utilisateur.
    const onPointer = () => unlockAudio()
    // M : couper / remettre les bruitages.
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' && !e.repeat) gameStore.set((s) => ({ soundOn: !s.soundOn }))
    }
    // Mobile : pas de verrouillage de souris, les boutons « Entrer » / « Retour »
    // reprennent directement l'exploration.
    const onClick = (e: MouseEvent) => {
      if (IS_TOUCH && (e.target as HTMLElement).closest('.lock-trigger')) resumeTouchPlay()
    }
    window.addEventListener('click', onClick)
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <>
      {fontsReady && <Experience />}
      <Hud visible={(isPlaying || (FLAGS.autostart && !radioOpen)) && !viewing && !infoOpen} />
      {IS_TOUCH && <TouchControls visible={isPlaying && !viewing && !infoOpen} />}
      <Onboarding />
      <RadioPanel />
      <ProjectPanel />
      <InfoPanel />
      {!FLAGS.autostart && <StartScreen visible={!isPlaying && !radioOpen && !viewing && !infoOpen} paused={hasEntered} loading={!fontsReady || !sceneReady} />}
    </>
  )
}
