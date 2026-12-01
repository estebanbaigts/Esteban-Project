import { Preload } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { gameStore } from '@/state/gameStore'

/**
 * Optimisations de fluidité, à placer DANS le Suspense (après la chambre)
 * pour qu'elles s'exécutent une fois tout le décor monté.
 *
 * 1. Ombres statiques : le soleil et le décor ne bougent pas, la carte
 *    d'ombres est donc calculée une fois au lieu de 60 fois par seconde
 *    (cela divise presque par deux le nombre de draw calls par frame).
 * 2. Préchargement : tous les shaders sont compilés et toutes les textures
 *    envoyées au GPU dès le chargement. Sans ça, chaque objet compile son
 *    shader la première fois qu'il entre dans le champ de vision → micro-freeze
 *    en tournant la tête.
 * 3. Signal « scène prête » : le bouton d'entrée reste désactivé tant que
 *    les premières frames complètes n'ont pas été rendues.
 */
export function PerformanceSetup() {
  const gl = useThree((s) => s.gl)
  const frames = useRef(0)

  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    return () => {
      gl.shadowMap.autoUpdate = true
    }
  }, [gl])

  // Recalcule les ombres sur les toutes premières frames : les InstancedMesh
  // et géométries posées dans des effets sont alors garantis en place.
  useFrame(() => {
    if (frames.current < 3) {
      frames.current++
      gl.shadowMap.needsUpdate = true
      if (frames.current === 3) gameStore.set({ sceneReady: true })
    }
  })

  return <Preload all />
}
