import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FLAGS } from '@/config/flags'
import { gameStore, type FocusTarget } from '@/state/gameStore'
import { touchInput } from '@/input/touchInput'
import { interactables } from './registry'

/** Distance maximale d'interaction (m). */
const REACH = 2.6
/** Fréquence du test de visée : 10 fois par seconde suffit largement. */
const INTERVAL = 0.1

const CENTER = new THREE.Vector2(0, 0)

/** Premier objet interactif touché par le rayon (en remontant jusqu'au groupe enregistré). */
function findEntry(raycaster: THREE.Raycaster) {
  const targets = [...interactables.values()]
  const hit = raycaster.intersectObjects(targets.map((t) => t.object), true)[0]
  if (!hit) return null
  return (
    targets.find((t) => {
      let o: THREE.Object3D | null = hit.object
      while (o) {
        if (o === t.object) return true
        o = o.parent
      }
      return false
    }) ?? null
  )
}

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
    // Mobile : un tap sur un objet interactif déclenche son action principale.
    const tap = touchInput.tap
    if (tap) {
      touchInput.tap = null
      if (gameStore.get().isPlaying && !gameStore.get().cameraLocked) {
        raycaster.far = REACH * 1.6
        raycaster.setFromCamera(new THREE.Vector2(tap.x, tap.y), camera)
        const entry = findEntry(raycaster)
        raycaster.far = REACH
        entry?.actions[0]?.run()
      }
    }

    elapsed.current += dt
    if (elapsed.current < INTERVAL) return
    elapsed.current = 0

    const { focused } = gameStore.get()
    // Pas de visée pendant la visite d'un projet (la caméra est animée).
    const isPlaying = (gameStore.get().isPlaying || FLAGS.autostart) && !gameStore.get().cameraLocked
    let next: FocusTarget | null = null

    if (isPlaying && interactables.size > 0) {
      raycaster.setFromCamera(CENTER, camera)
      const entry = findEntry(raycaster)
      if (entry) next = { id: entry.id, actions: entry.actions.map(({ keyLabel, label }) => ({ keyLabel, label })) }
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
