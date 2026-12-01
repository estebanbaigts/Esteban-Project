import { PointerLockControls, Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense } from 'react'
import * as THREE from 'three'
import { FLAGS } from '@/config/flags'
import { RoomColliders } from '@/physics/RoomColliders'
import { Player } from '@/player/Player'
import { Lighting } from './environment/Lighting'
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
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ fov: 68, near: 0.05, far: 60 }}
      onCreated={onReady}
    >
      <color attach="background" args={['#1b130f']} />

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
      </Suspense>

      <PointerLockControls selector="#enter-room" onLock={() => onLockChange(true)} onUnlock={() => onLockChange(false)} />
      <PostFX quality={FLAGS.quality} />
      {FLAGS.debug && <Stats />}
    </Canvas>
  )
}
