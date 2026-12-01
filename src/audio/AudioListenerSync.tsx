import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { getAudio } from './sound'

const forward = new THREE.Vector3()
const up = new THREE.Vector3()

/**
 * Place les « oreilles » du visiteur (AudioListener de la Web Audio API) sur
 * la caméra, à chaque frame : les sons spatialisés (la radio) sont ainsi
 * entendus depuis le bon endroit et dans la bonne direction.
 */
export function AudioListenerSync() {
  const camera = useThree((s) => s.camera)

  useFrame(() => {
    const audio = getAudio()
    if (!audio) return
    const { listener, currentTime: t } = audio.ctx
    camera.getWorldDirection(forward)
    up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    const p = camera.position

    if (listener.positionX) {
      // API moderne : paramètres audio lissés (pas de clics quand on tourne vite).
      listener.positionX.setTargetAtTime(p.x, t, 0.02)
      listener.positionY.setTargetAtTime(p.y, t, 0.02)
      listener.positionZ.setTargetAtTime(p.z, t, 0.02)
      listener.forwardX.setTargetAtTime(forward.x, t, 0.02)
      listener.forwardY.setTargetAtTime(forward.y, t, 0.02)
      listener.forwardZ.setTargetAtTime(forward.z, t, 0.02)
      listener.upX.setTargetAtTime(up.x, t, 0.02)
      listener.upY.setTargetAtTime(up.y, t, 0.02)
      listener.upZ.setTargetAtTime(up.z, t, 0.02)
    } else {
      // Ancienne API (Firefox).
      listener.setPosition(p.x, p.y, p.z)
      listener.setOrientation(forward.x, forward.y, forward.z, up.x, up.y, up.z)
    }
  })

  return null
}
