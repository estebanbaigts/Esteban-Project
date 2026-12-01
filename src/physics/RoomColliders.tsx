import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { BOUNDS, ROOM } from '@/config/room'

/**
 * Colliders des murs de la pièce : quatre boîtes épaisses placées juste
 * derrière les faces intérieures. (La porte est fermée et la fenêtre est
 * au-dessus de l'allège : pas besoin de les percer côté physique.)
 */
export function RoomColliders() {
  const t = 0.5 // épaisseur généreuse : impossible de « traverser » même à grande vitesse
  const h = ROOM.height / 2
  const halfW = ROOM.width / 2 + t
  const halfD = ROOM.depth / 2 + t

  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[halfW, h, t / 2]} position={[0, h, BOUNDS.minZ - t / 2]} />
      <CuboidCollider args={[halfW, h, t / 2]} position={[0, h, BOUNDS.maxZ + t / 2]} />
      <CuboidCollider args={[t / 2, h, halfD]} position={[BOUNDS.minX - t / 2, h, 0]} />
      <CuboidCollider args={[t / 2, h, halfD]} position={[BOUNDS.maxX + t / 2, h, 0]} />
    </RigidBody>
  )
}
