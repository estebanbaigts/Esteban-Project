import { useFrame, useThree } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useRapier, type RapierCollider, type RapierRigidBody } from '@react-three/rapier'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { playFootstep } from '@/audio/sound'
import { FLAGS } from '@/config/flags'
import { LAYOUT, PLAYER } from '@/config/room'
import { touchInput } from '@/input/touchInput'
import { gameStore } from '@/state/gameStore'
import { useKeyboard } from './useKeyboard'

/**
 * Contrôleur à la première personne.
 *
 * - Le corps est une capsule *kinématique* pilotée par le
 *   KinematicCharacterController de Rapier : il calcule le déplacement
 *   autorisé en glissant le long des murs et des meubles (pas de rebond,
 *   pas de physique « molle »).
 * - L'orientation de la caméra est gérée par PointerLockControls (souris).
 * - Le déplacement est lissé (accélération / décélération exponentielles)
 *   et accompagné d'un léger balancement de tête.
 */

const CAPSULE_RADIUS = PLAYER.radius
const CAPSULE_HALF_HEIGHT = 0.6
/** Centre de la capsule : son bas flotte à 5 cm du sol (pas besoin de collider de sol). */
const CAPSULE_CENTER_Y = CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS + 0.05

const ACCELERATION = 10 // réactivité au démarrage
const DECELERATION = 12 // freinage au relâchement
const BOB_FREQUENCY = 8.5
const BOB_AMPLITUDE = 0.022

// Vecteurs réutilisés à chaque frame (aucune allocation dans la boucle de rendu).
const forward = new THREE.Vector3()
const right = new THREE.Vector3()
const wish = new THREE.Vector3()
const desired = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)

/** Rayon du tapis rond : au-dessus, les pas sont étouffés. */
const RUG_RADIUS = 1.25

export function Player({ enabled }: { enabled: boolean }) {
  const body = useRef<RapierRigidBody>(null)
  const collider = useRef<RapierCollider>(null)
  const velocity = useRef(new THREE.Vector3())
  const bobPhase = useRef(0)

  const camera = useThree((s) => s.camera)
  const { world } = useRapier()
  const isActive = useKeyboard()

  // Contrôleur de personnage Rapier : glisse le long des obstacles, ne monte
  // sur rien (pas d'autostep → on ne grimpe pas sur le lit).
  // Créé dans un effet (et non un useMemo) pour survivre au double montage
  // du StrictMode : chaque montage crée son contrôleur, chaque démontage le libère.
  const controller = useRef<ReturnType<typeof world.createCharacterController>>(null)
  useEffect(() => {
    const c = world.createCharacterController(0.02)
    c.setSlideEnabled(true)
    c.setApplyImpulsesToDynamicBodies(false)
    controller.current = c
    return () => {
      controller.current = null
      world.removeCharacterController(c)
    }
  }, [world])

  // Orientation initiale de la caméra (ordre YXZ = celui de PointerLockControls).
  useEffect(() => {
    camera.rotation.order = 'YXZ'
    camera.rotation.set(THREE.MathUtils.degToRad(FLAGS.spawn.pitch), THREE.MathUtils.degToRad(FLAGS.spawn.yaw), 0)
    camera.position.set(FLAGS.spawn.x, PLAYER.eyeHeight, FLAGS.spawn.z)
  }, [camera])

  useFrame((_, rawDelta) => {
    if (!body.current || !collider.current || !controller.current) return
    // Pendant la visite d'un projet, la caméra appartient à ProjectViewer.
    if (gameStore.get().cameraLocked) {
      velocity.current.set(0, 0, 0)
      return
    }
    const dt = Math.min(rawDelta, 1 / 30) // évite les « sauts » après un onglet en arrière-plan

    // 1. Intention de déplacement dans le plan horizontal, relative au regard.
    wish.set(0, 0, 0)
    if (enabled) {
      camera.getWorldDirection(forward)
      forward.y = 0
      forward.normalize()
      right.crossVectors(forward, UP)
      if (isActive('forward')) wish.add(forward)
      if (isActive('backward')) wish.sub(forward)
      if (isActive('right')) wish.add(right)
      if (isActive('left')) wish.sub(right)
      // Joystick tactile : la norme du stick règle la vitesse (marche lente → normale).
      const { x: jx, y: jy } = touchInput.move
      const stick = Math.min(Math.hypot(jx, jy), 1)
      if (stick > 0.05) {
        wish.addScaledVector(forward, jy).addScaledVector(right, jx)
        wish.normalize().multiplyScalar(PLAYER.walkSpeed * stick)
      }
      if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(isActive('run') ? PLAYER.runSpeed : PLAYER.walkSpeed)
    }

    // 2. Lissage exponentiel de la vitesse (indépendant du framerate).
    const rate = wish.lengthSq() > 0 ? ACCELERATION : DECELERATION
    velocity.current.lerp(wish, 1 - Math.exp(-rate * dt))

    // 3. Rapier corrige le déplacement souhaité pour respecter les collisions.
    desired.copy(velocity.current).multiplyScalar(dt)
    controller.current.computeColliderMovement(collider.current, desired)
    const move = controller.current.computedMovement()
    const p = body.current.translation()
    const next = { x: p.x + move.x, y: CAPSULE_CENTER_Y, z: p.z + move.z }
    body.current.setNextKinematicTranslation(next)

    // 4. Caméra aux yeux + balancement proportionnel à la vitesse réelle.
    const speedRatio = Math.min(Math.hypot(move.x, move.z) / dt / PLAYER.walkSpeed, 1.4)
    const previousStep = Math.floor(bobPhase.current / Math.PI)
    bobPhase.current += dt * BOB_FREQUENCY * speedRatio
    // Un pas à chaque demi-période du balancement (pied gauche, pied droit).
    if (Math.floor(bobPhase.current / Math.PI) !== previousStep && speedRatio > 0.25) {
      const onRug = Math.hypot(next.x - LAYOUT.rug.position[0], next.z - LAYOUT.rug.position[2]) < RUG_RADIUS
      playFootstep(onRug ? 'rug' : 'wood', Math.min(speedRatio, 1.3))
    }
    const bob = Math.sin(bobPhase.current) * BOB_AMPLITUDE * speedRatio
    camera.position.set(next.x, PLAYER.eyeHeight + bob, next.z)
  })

  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      colliders={false}
      position={[FLAGS.spawn.x, CAPSULE_CENTER_Y, FLAGS.spawn.z]}
      enabledRotations={[false, false, false]}
    >
      <CapsuleCollider ref={collider} args={[CAPSULE_HALF_HEIGHT, CAPSULE_RADIUS]} />
    </RigidBody>
  )
}
