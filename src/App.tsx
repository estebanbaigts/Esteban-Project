import { useEffect } from 'react'
import { unlockAudio } from './audio/sound'
import { FLAGS } from './config/flags'
import { useFontsReady } from './hooks/useFontsReady'
import { Experience } from './scene/Experience'
import { gameStore } from './state/gameStore'
import { Hud } from './ui/Hud'
import { ProjectPanel } from './ui/ProjectPanel'
import { RadioPanel } from './ui/RadioPanel'
import { StartScreen } from './ui/StartScreen'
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

  useEffect(() => {
    // Le son ne peut démarrer qu'après un geste de l'utilisateur.
    const onPointer = () => unlockAudio()
    // M : couper / remettre les bruitages.
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' && !e.repeat) gameStore.set((s) => ({ soundOn: !s.soundOn }))
    }
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <>
      {fontsReady && <Experience />}
      <Hud visible={(isPlaying || (FLAGS.autostart && !radioOpen)) && !viewing} />
      <RadioPanel />
      <ProjectPanel />
      {!FLAGS.autostart && <StartScreen visible={!isPlaying && !radioOpen && !viewing} paused={hasEntered} loading={!fontsReady || !sceneReady} />}
    </>
  )
}
