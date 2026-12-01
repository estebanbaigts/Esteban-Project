import { RoundedBox } from '@react-three/drei'
import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { LAYOUT } from '@/config/room'
import { materials } from '@/materials/library'
import { Prop } from '@/physics/Prop'

/**
 * Radiateur en fonte sous la fenêtre : les éléments (colonnes) sont un
 * `InstancedMesh` → 1 seul draw call pour 16 colonnes.
 */
const COLUMNS = 16
const SPACING = 0.062
const HEIGHT = 0.56

export function Radiator() {
  const M = materials()
  const columns = useRef<THREE.InstancedMesh>(null)
  const width = COLUMNS * SPACING

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    for (let i = 0; i < COLUMNS; i++) {
      dummy.position.set(-width / 2 + SPACING / 2 + i * SPACING, 0.13 + HEIGHT / 2, 0)
      dummy.updateMatrix()
      columns.current!.setMatrixAt(i, dummy.matrix)
    }
    columns.current!.instanceMatrix.needsUpdate = true
  }, [width])

  return (
    <Prop position={LAYOUT.radiator.position} colliders={[{ size: [width + 0.1, 0.75, 0.2], position: [0, 0.37, 0.05] }]}>
      <group position={[0, 0, 0.06]}>
        <instancedMesh ref={columns} args={[undefined, undefined, COLUMNS]} material={M.paintWhite} castShadow receiveShadow>
          <capsuleGeometry args={[0.024, HEIGHT - 0.05, 4, 10]} />
        </instancedMesh>
        {/* Collecteurs haut et bas */}
        {[0.16, 0.13 + HEIGHT - 0.03].map((y) => (
          <RoundedBox key={y} args={[width, 0.05, 0.06]} radius={0.02} position={[0, y, 0]} material={M.paintWhite} castShadow />
        ))}
        {/* Pieds + robinet thermostatique */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[(s * width) / 2.4, 0.07, 0]} material={M.paintWhite}>
            <cylinderGeometry args={[0.018, 0.022, 0.14, 10]} />
          </mesh>
        ))}
        <mesh position={[width / 2 + 0.05, 0.18, 0]} rotation={[0, 0, Math.PI / 2]} material={M.metal}>
          <cylinderGeometry args={[0.025, 0.025, 0.08, 14]} />
        </mesh>
      </group>
    </Prop>
  )
}
