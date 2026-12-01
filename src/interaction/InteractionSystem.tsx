import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FLAGS } from '@/config/flags'
import { gameStore, type FocusTarget } from '@/state/gameStore'
import { interactables } from './registry'

/** Distance maximale d'interaction (m). */
const REACH = 2.6
/** Fréquence du test de visée : 10 fois par seconde suffit largement. */
const INTERVAL = 0.1

const CENTER = new THREE.Vector2(0, 0)

const signature = (f: FocusTarget | null) => (f ? `${f.id}:${f.actions.map((a) => a.label).join('|')}` : '')

/**
 * Détecte l'objet interactif au centre de l'écran (point de visée) et
 * déclenche ses actions avec les touches correspondantes (E, R, F…).
 */
export function InteractionSystem() {
  const camera = useThree((s) => s.camera)
  const raycaster = useMemo(() => {
    const r = new THREE.Raycaster()
    r.far = REACH
    return r
  }, [])
  const elapsed = useRef(0)

  useFrame((_, dt) => {
    elapsed.current += dt
    if (elapsed.current < INTERVAL) return
    elapsed.current = 0

    const { focused } = gameStore.get()
    // Pas de visée pendant la visite d'un projet (la caméra est animée).
    const isPlaying = (gameStore.get().isPlaying || FLAGS.autostart) && !gameStore.get().cameraLocked
    let next: FocusTarget | null = null

    if (isPlaying && interactables.size > 0) {
      raycaster.setFromCamera(CENTER, camera)
      const targets = [...interactables.values()]
      const hit = raycaster.intersectObjects(targets.map((t) => t.object), true)[0]
      if (hit) {
        // Remonte la hiérarchie jusqu'au groupe enregistré.
        const entry = targets.find((t) => {
          let o: THREE.Object3D | null = hit.object
          while (o) {
            if (o === t.object) return true
            o = o.parent
          }
          return false
        })
        if (entry) next = { id: entry.id, actions: entry.actions.map(({ keyLabel, label }) => ({ keyLabel, label })) }
      }
    }

    // Mise à jour si la cible OU ses libellés changent (ex. « Allumer » → « Éteindre »).
    if (signature(next) !== signature(focused)) gameStore.set({ focused: next })
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      const { isPlaying, focused } = gameStore.get()
      if (!(isPlaying || FLAGS.autostart) || !focused) return
      const action = interactables.get(focused.id)?.actions.find((a) => a.code === e.code)
      if (action) {
        e.preventDefault()
        action.run()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return null
}
