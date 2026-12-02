import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@/config/room'
import { radio } from '@/audio/radio'
import { releaseControls } from '@/input/device'
import { Interactable } from '@/interaction/Interactable'
import { materials } from '@/materials/library'
import { gameStore } from '@/state/gameStore'
import { palette } from '@/theme/palette'
import { DYNAMIC } from '../StaticBatcher'

/**
 * Radio rétro en bois : l'objet qui lance la playlist d'Esteban.
 *
 * Viser + E l'allume : la musique est générée en direct et diffusée depuis
 * la radio elle-même (son spatialisé). R change de station, F ouvre la
 * playlist Spotify. Quand la musique joue, le cadran s'allume, la radio
 * pulse exactement sur les temps et des notes s'envolent.
 * Repère local : façade vers +z.
 */

const NOTE_COUNT = 5

/** Note de musique stylisée : tête ovale + hampe + petit drapeau. */
function Note({ material }: { material: THREE.Material }) {
  return (
    <group>
      <mesh rotation={[0, 0, 0.4]} scale={[1.3, 1, 0.6]} material={material}>
        <sphereGeometry args={[0.014, 10, 8]} />
      </mesh>
      <mesh position={[0.016, 0.03, 0]} material={material}>
        <boxGeometry args={[0.004, 0.06, 0.004]} />
      </mesh>
      <mesh position={[0.026, 0.055, 0]} rotation={[0, 0, -0.6]} material={material}>
        <boxGeometry args={[0.022, 0.006, 0.004]} />
      </mesh>
    </group>
  )
}

export function Radio({ position, rotationY = 0 }: { position?: Vec3; rotationY?: number }) {
  const M = materials()
  const body = useRef<THREE.Group>(null)
  const notes = useRef<THREE.Group>(null)
  const glow = useRef(0)
  const root = useRef<THREE.Group>(null)
  const isOn = gameStore.use((s) => s.radioPlaying)

  // Le son doit partir de la radio : on transmet sa position monde au moteur.
  useLayoutEffect(() => {
    const p = new THREE.Vector3()
    root.current!.updateWorldMatrix(true, false)
    root.current!.getWorldPosition(p)
    radio.setPosition(p.x, p.y + 0.1, p.z)
  }, [])

  // Matériaux propres à la radio : cadran et notes s'allument avec la musique.
  const dial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3a2a1a', emissive: palette.orange, emissiveIntensity: 0, roughness: 0.3 }),
    [],
  )
  const noteMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.mustard).multiplyScalar(1.6), transparent: true, opacity: 0, toneMapped: false }),
    [],
  )
  const grille = useMemo(() => {
    // Toile de haut-parleur : petits trous ronds sur fond beige.
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = palette.beige
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = 'rgba(70, 45, 30, 0.55)'
    for (let y = 6; y < 128; y += 10) {
      for (let x = 6 + ((y - 6) / 10 % 2) * 5; x < 128; x += 10) {
        ctx.beginPath()
        ctx.arc(x, y, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return new THREE.MeshStandardMaterial({ map: texture, roughness: 1 })
  }, [])

  useFrame(({ clock }, dt) => {
    const { radioPlaying, spotifyPlaying } = gameStore.get()
    const playing = radioPlaying || spotifyPlaying
    const t = clock.elapsedTime
    // Transition douce allumé/éteint.
    glow.current = THREE.MathUtils.damp(glow.current, playing ? 1 : 0, 4, dt)
    dial.emissiveIntensity = glow.current * 2.2
    noteMaterial.opacity = glow.current
    if (notes.current) notes.current.visible = glow.current > 0.02

    if (body.current) {
      // Impulsion sur chaque temps de la musique, qui retombe aussitôt.
      const beat = radioPlaying ? Math.exp(-radio.beatPhase() * 7) * 0.03 : spotifyPlaying ? Math.abs(Math.sin(t * 6)) * 0.02 : 0
      body.current.scale.set(1 + beat * 0.5, 1 + beat, 1 + beat * 0.5)
    }
    // Les notes montent en boucle, chacune décalée dans le temps.
    notes.current?.children.forEach((note, i) => {
      const phase = (t * 0.35 + i / NOTE_COUNT) % 1
      note.position.set(Math.sin(phase * 6 + i) * 0.08 + (i - 2) * 0.03, 0.22 + phase * 0.45, 0.02)
      note.rotation.z = Math.sin(phase * 8 + i) * 0.4
      note.scale.setScalar(Math.sin(phase * Math.PI) * 1.2)
    })
  })

  const openSpotify = () => {
    radio.stop()
    gameStore.set({ radioOpen: true })
    // Libère la souris pour pouvoir cliquer dans le lecteur.
    releaseControls()
  }

  const actions = [
    { code: 'KeyE', keyLabel: 'E', label: isOn ? 'Éteindre la radio' : 'Allumer la radio', run: () => radio.toggle() },
    { code: 'KeyR', keyLabel: 'R', label: 'Changer de station', run: () => radio.nextStation() },
    { code: 'KeyF', keyLabel: 'F', label: 'Ma playlist Spotify', run: openSpotify },
  ]

  return (
    <group ref={root} position={position} rotation={[0, rotationY, 0]} userData={DYNAMIC}>
      <Interactable id="radio" actions={actions}>
        <group ref={body}>
          {/* Caisse en bois aux angles très arrondis */}
          <RoundedBox args={[0.34, 0.2, 0.14]} radius={0.04} smoothness={4} position={[0, 0.1, 0]} material={M.woodMid} castShadow receiveShadow />
          {/* Haut-parleur */}
          <mesh position={[-0.07, 0.1, 0.071]} material={grille}>
            <planeGeometry args={[0.15, 0.13]} />
          </mesh>
          {/* Cadran lumineux */}
          <mesh position={[0.08, 0.13, 0.071]} material={dial}>
            <planeGeometry args={[0.11, 0.05]} />
          </mesh>
          <mesh position={[0.07, 0.13, 0.073]} material={M.plasticRed}>
            <planeGeometry args={[0.004, 0.045]} />
          </mesh>
          {/* Boutons */}
          {[0.05, 0.11].map((x) => (
            <mesh key={x} position={[x, 0.06, 0.075]} rotation={[Math.PI / 2, 0, 0]} material={M.plasticCream} castShadow>
              <cylinderGeometry args={[0.016, 0.018, 0.018, 18]} />
            </mesh>
          ))}
          {/* Poignée + antenne télescopique */}
          <mesh position={[0, 0.205, 0]} rotation={[0, 0, Math.PI / 2]} material={M.ink}>
            <torusGeometry args={[0.06, 0.008, 8, 24, Math.PI]} />
          </mesh>
          <mesh position={[0.15, 0.32, -0.04]} rotation={[0, 0, -0.35]} material={M.metal}>
            <cylinderGeometry args={[0.003, 0.004, 0.3, 6]} />
          </mesh>
        </group>
      </Interactable>

      <group ref={notes}>
        {Array.from({ length: NOTE_COUNT }, (_, i) => (
          <Note key={i} material={noteMaterial} />
        ))}
      </group>
    </group>
  )
}
