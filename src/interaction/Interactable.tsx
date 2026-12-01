import { useEffect, useRef, type ReactNode } from 'react'
import type * as THREE from 'three'
import { interactables } from './registry'

interface InteractableProps {
  id: string
  /** Action affichée dans le HUD quand l'objet est visé. */
  label: string
  onInteract: () => void
  children: ReactNode
}

/**
 * Rend ses enfants interactifs : quand le visiteur les vise et appuie sur E,
 * `onInteract` est appelé. Servira aussi aux cadres de projets.
 */
export function Interactable({ id, label, onInteract, children }: InteractableProps) {
  const group = useRef<THREE.Group>(null)
  // L'action la plus récente est toujours appelée, sans ré-enregistrer l'objet.
  const action = useRef(onInteract)
  action.current = onInteract

  useEffect(() => {
    interactables.set(id, { id, label, object: group.current!, onInteract: () => action.current() })
    return () => {
      interactables.delete(id)
    }
  }, [id, label])

  return <group ref={group}>{children}</group>
}
