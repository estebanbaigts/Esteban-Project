import { FLAGS } from './config/flags'
import { useFontsReady } from './hooks/useFontsReady'
import { Experience } from './scene/Experience'
import { gameStore } from './state/gameStore'
import { Hud } from './ui/Hud'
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

  return (
    <>
      {fontsReady && <Experience />}
      <Hud visible={isPlaying || (FLAGS.autostart && !radioOpen)} />
      <RadioPanel />
      {!FLAGS.autostart && <StartScreen visible={!isPlaying && !radioOpen} paused={hasEntered} loading={!fontsReady} />}
    </>
  )
}
