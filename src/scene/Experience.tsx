import { PerformanceMonitor, PointerLockControls, Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense, useState } from 'react'
import * as THREE from 'three'
import { AudioListenerSync } from '@/audio/AudioListenerSync'
import { FLAGS } from '@/config/flags'
import { IS_TOUCH } from '@/input/device'
import { TouchLook } from '@/input/TouchLook'
import { InteractionSystem } from '@/interaction/InteractionSystem'
import { RoomColliders } from '@/physics/RoomColliders'
import { Player } from '@/player/Player'
import { gameStore } from '@/state/gameStore'
import { DebugProbe } from './environment/DebugProbe'
import { Lighting } from './environment/Lighting'
import { PerformanceSetup } from './environment/Performance'
import { PostFX } from './environment/PostFX'
import { SunBeam } from './environment/SunBeam'
import { Exterior } from './environment/Exterior'
import { ProjectViewer } from './projects/ProjectViewer'
import { Room } from './Room'

/**
 * Racine 3D : canvas, physique, joueur, chambre, lumière et post-process.
 *
 * Le verrouillage du pointeur est déclenché par les boutons `.lock-trigger`
 * de l'interface (« Entrer », « Retour dans la chambre ») ; Échap le libère
 * (comportement natif du navigateur) et l'interface affiche l'écran de pause.
 */
export function Experience() {
  const isPlaying = gameStore.use((s) => s.isPlaying)
  const sensitivity = gameStore.use((s) => s.sensitivity)

  // Qualité adaptative : si le framerate passe sous 50 FPS, on réduit la
  // résolution de rendu et on coupe l'occlusion ambiante ; on remonte dès que
  // la machine suit. Après plusieurs oscillations, on reste en mode léger.
  // Sur mobile, on démarre directement en mode léger.
  const [degraded, setDegraded] = useState(FLAGS.quality === 'low' || IS_TOUCH)

  const handleLock = () => gameStore.set({ isPlaying: true, hasEntered: true, radioOpen: false, viewingProject: null, infoPanel: null })
  const handleUnlock = () => gameStore.set({ isPlaying: false, focused: null })

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={degraded ? 1 : [1, 1.5]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ fov: 68, near: 0.05, far: 300 }}
    >
      <color attach="background" args={['#1b130f']} />
      <PerformanceMonitor
        bounds={(refreshRate) => (refreshRate > 90 ? [55, 90] : [50, 58])}
        flipflops={3}
        onDecline={() => setDegraded(true)}
        onIncline={() => setDegraded(FLAGS.quality === 'low')}
        onFallback={() => setDegraded(true)}
      />

      <Lighting />
      <Exterior />
      <SunBeam />

      <Suspense fallback={null}>
        {/* Gravité nulle : le joueur est kinématique et tout le décor est fixe. */}
        <Physics gravity={[0, 0, 0]} debug={FLAGS.debug}>
          <RoomColliders />
          <Player enabled={isPlaying || FLAGS.autostart} />
          <Room />
        </Physics>
        <PerformanceSetup />
      </Suspense>

      <InteractionSystem />
      <AudioListenerSync />
      <ProjectViewer />
      {/* pointerSpeed : sensibilité de la souris, réglable depuis l'écran de pause */}
      {IS_TOUCH ? (
        <TouchLook />
      ) : (
        <PointerLockControls selector=".lock-trigger" pointerSpeed={sensitivity} onLock={handleLock} onUnlock={handleUnlock} />
      )}
      <PostFX quality={degraded ? 'low' : 'high'} />
      {FLAGS.debug && <Stats />}
      {FLAGS.debug && <DebugProbe />}
    </Canvas>
  )
}
