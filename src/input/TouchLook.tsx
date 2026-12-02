import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gameStore, SENSITIVITY } from '@/state/gameStore'
import { touchInput } from './touchInput'

const euler = new THREE.Euler(0, 0, 0, 'YXZ')
const PITCH_LIMIT = Math.PI / 2 - 0.1

/**
 * Mobile : oriente la caméra selon le glissement du doigt (équivalent tactile
 * de PointerLockControls). La sensibilité réglée sur l'écran d'accueil
 * s'applique aussi ici.
 */
export function TouchLook() {
  const camera = useThree((s) => s.camera)

  useFrame(() => {
    const { x, y } = touchInput.look
    if (x === 0 && y === 0) return
    touchInput.look.x = 0
    touchInput.look.y = 0
    const { isPlaying, cameraLocked, sensitivity } = gameStore.get()
    if (!isPlaying || cameraLocked) return

    const speed = 0.006 * (sensitivity / SENSITIVITY.default)
    euler.setFromQuaternion(camera.quaternion)
    euler.y -= x * speed
    euler.x = THREE.MathUtils.clamp(euler.x - y * speed, -PITCH_LIMIT, PITCH_LIMIT)
    camera.quaternion.setFromEuler(euler)
  })

  return null
}
