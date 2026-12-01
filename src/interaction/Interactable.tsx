import { useEffect, useRef, type ReactNode } from 'react'
import type * as THREE from 'three'
import { interactables, type InteractAction } from './registry'

interface InteractableProps {
  id: string
  /** Actions disponibles quand l'objet est visé (la première est l'action principale, E). */
  actions: InteractAction[]
  children: ReactNode
}

/**
 * Rend ses enfants interactifs : quand le visiteur les vise, le HUD affiche
 * les actions possibles et la touche correspondante les déclenche.
 * Servira aussi aux cadres de projets.
 */
export function Interactable({ id, actions, children }: InteractableProps) {
  const group = useRef<THREE.Group>(null)
  // Signature des libellés : on ne ré-enregistre que si le texte change.
  const signature = actions.map((a) => `${a.code}:${a.label}`).join('|')
  const latest = useRef(actions)
  latest.current = actions

  useEffect(() => {
    interactables.set(id, {
      id,
      object: group.current!,
      // Les `run` délèguent toujours à la version la plus récente des actions.
      actions: latest.current.map((a, i) => ({ ...a, run: () => latest.current[i]?.run() })),
    })
    return () => {
      interactables.delete(id)
    }
  }, [id, signature])

  return <group ref={group}>{children}</group>
}
