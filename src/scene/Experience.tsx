import { PerformanceMonitor, PointerLockControls, Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense, useState } from 'react'
import * as THREE from 'three'
import { FLAGS } from '@/config/flags'
import { RoomColliders } from '@/physics/RoomColliders'
import { Player } from '@/player/Player'
import { DebugProbe } from './environment/DebugProbe'
import { Lighting } from './environment/Lighting'
import { PerformanceSetup } from './environment/Performance'
import { PostFX } from './environment/PostFX'
import { SunBeam } from './environment/SunBeam'
import { WindowView } from './environment/WindowView'
import { Room } from './Room'

interface ExperienceProps {
  /** Le pointeur est verrouillé : le joueur contrôle la caméra. */
  isPlaying: boolean
  onLockChange: (locked: boolean) => void
  onReady: () => void
}

/**
 * Racine 3D : canvas, physique, joueur, chambre, lumière et post-process.
 *
 * Le verrouillage du pointeur est déclenché par le bouton « Entrer » de
 * l'interface (sélecteur `#enter-room`) ; Échap le libère (comportement
 * natif du navigateur) et l'interface affiche alors l'écran de pause.
 */
export function Experience({ isPlaying, onLockChange, onReady }: ExperienceProps) {
  // Qualité adaptative : si le framerate passe sous 50 FPS, on réduit la
  // résolution de rendu et on coupe l'occlusion ambiante ; on remonte dès que
  // la machine suit. Après plusieurs oscillations, on reste en mode léger.
  const [degraded, setDegraded] = useState(FLAGS.quality === 'low')

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={degraded ? 1 : [1, 1.5]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ fov: 68, near: 0.05, far: 60 }}
      onCreated={onReady}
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
      <WindowView />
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

      <PointerLockControls selector="#enter-room" onLock={() => onLockChange(true)} onUnlock={() => onLockChange(false)} />
      <PostFX quality={degraded ? 'low' : 'high'} />
      {FLAGS.debug && <Stats />}
      {FLAGS.debug && <DebugProbe />}
    </Canvas>
  )
}
