import { useState } from 'react'
import { FLAGS } from './config/flags'
import { useFontsReady } from './hooks/useFontsReady'
import { Experience } from './scene/Experience'
import { Hud } from './ui/Hud'
import { StartScreen } from './ui/StartScreen'
import './ui/ui.css'

/**
 * Point d'entrée de l'application.
 *
 * États :
 *  - `isPlaying`  : la souris est verrouillée, le visiteur explore ;
 *  - `hasEntered` : il est déjà entré une fois (l'écran devient « pause ») ;
 *  - `sceneReady` : le contexte WebGL est créé.
 */
export function App() {
  const fontsReady = useFontsReady()
  const [isPlaying, setPlaying] = useState(false)
  const [hasEntered, setEntered] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)

  const handleLockChange = (locked: boolean) => {
    setPlaying(locked)
    if (locked) setEntered(true)
  }

  return (
    <>
      {fontsReady && <Experience isPlaying={isPlaying} onLockChange={handleLockChange} onReady={() => setSceneReady(true)} />}
      <Hud visible={isPlaying} />
      {!FLAGS.autostart && <StartScreen visible={!isPlaying} paused={hasEntered} loading={!sceneReady} />}
    </>
  )
}
