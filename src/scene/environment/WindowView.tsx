import { BOUNDS, WINDOW } from '@/config/room'
import { windowViewTexture } from '@/textures/sky'

/**
 * Décor extérieur peint, placé à quelques mètres derrière la fenêtre.
 * Matériau non éclairé : il « émet » sa propre lumière de coucher de soleil.
 */
export function WindowView() {
  return (
    <mesh position={[WINDOW.centerX + 0.6, 1.2, BOUNDS.minZ - 5]}>
      <planeGeometry args={[20, 10]} />
      <meshBasicMaterial map={windowViewTexture()} />
    </mesh>
  )
}
