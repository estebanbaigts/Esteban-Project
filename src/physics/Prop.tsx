import { CuboidCollider, RigidBody } from '@react-three/rapier'
import type { ReactNode } from 'react'
import type { Vec3 } from '@/config/room'

/**
 * Enveloppe d'un meuble ou d'un ensemble d'objets.
 *
 * - Positionne/oriente le groupe dans la pièce.
 * - Déclare des colliders « boîte » simples (Rapier) dans le repère local du
 *   meuble : on ne génère jamais de collider à partir du maillage (trimesh),
 *   bien trop coûteux et inutilement précis pour se cogner dans un lit.
 */

export interface BoxCollider {
  /** Taille de la boîte [largeur, hauteur, profondeur] en mètres. */
  size: Vec3
  /** Centre de la boîte dans le repère local du meuble. */
  position: Vec3
}

interface PropProps {
  position?: Vec3
  rotationY?: number
  colliders?: BoxCollider[]
  children: ReactNode
}

export function Prop({ position = [0, 0, 0], rotationY = 0, colliders = [], children }: PropProps) {
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={[0, rotationY, 0]}>
      {colliders.map(({ size, position: p }, i) => (
        <CuboidCollider key={i} args={[size[0] / 2, size[1] / 2, size[2] / 2]} position={p} />
      ))}
      {children}
    </RigidBody>
  )
}
