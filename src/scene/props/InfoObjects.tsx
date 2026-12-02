import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { PROFILE } from '@/config/profile'
import type { Vec3 } from '@/config/room'
import { releaseControls } from '@/input/device'
import { Interactable } from '@/interaction/Interactable'
import { materials, printMaterial } from '@/materials/library'
import { gameStore } from '@/state/gameStore'
import { displayFont, paintTexture, uiFont } from '@/textures/canvas'
import { palette } from '@/theme/palette'

/**
 * Objets « À propos » et « Contact » :
 *  - un porte-documents avec le CV, posé sur le bureau → fiche parcours ;
 *  - un téléphone rétro sur la table de nuit → fiche contact.
 */

function openInfo(kind: 'about' | 'contact') {
  gameStore.set({ infoPanel: kind, focused: null })
  releaseControls()
}

/** Feuille de CV stylisée (texture peinte). */
function cvTexture() {
  return paintTexture('cv-sheet', 420, 594, (ctx, w, h) => {
    ctx.fillStyle = '#fffaf2'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = palette.burnt
    ctx.fillRect(0, 0, w, 14)
    ctx.fillStyle = palette.ink
    ctx.font = displayFont(44)
    ctx.fillText(PROFILE.name, 36, 92)
    ctx.font = uiFont(15, 700)
    ctx.fillStyle = palette.burnt
    ctx.fillText(PROFILE.role.toUpperCase(), 38, 130)
    // Blocs de texte simulés : titres + lignes.
    let y = 190
    for (let block = 0; block < 4; block++) {
      ctx.fillStyle = palette.ink
      ctx.fillRect(38, y, 120, 12)
      y += 30
      for (let line = 0; line < 4; line++) {
        ctx.fillStyle = '#cfc4b4'
        ctx.fillRect(38, y, w - 76 - ((line * 37) % 90), 7)
        y += 18
      }
      y += 22
    }
  })
}

/** Porte-documents en bois avec pince métallique et CV. */
export function CvClipboard({ position, rotationY = 0 }: { position?: Vec3; rotationY?: number }) {
  const M = materials()
  const paper = useMemo(() => printMaterial(cvTexture()), [])
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable id="about" actions={[{ code: 'KeyE', keyLabel: 'E', label: 'Lire mon parcours', run: () => openInfo('about') }]}>
        {/* Légèrement relevé, comme posé sur un livre */}
        <group rotation={[-Math.PI / 2 + 0.12, 0, 0]} position={[0, 0.02, 0]}>
          <RoundedBox args={[0.24, 0.33, 0.008]} radius={0.004} material={M.woodLight} castShadow receiveShadow />
          <mesh position={[0, -0.01, 0.0045]} material={paper}>
            <planeGeometry args={[0.21, 0.297]} />
          </mesh>
          <RoundedBox args={[0.09, 0.03, 0.014]} radius={0.004} position={[0, 0.15, 0.006]} material={M.metal} />
        </group>
      </Interactable>
    </group>
  )
}

/** Téléphone rétro à cadran : base, combiné sur sa fourche, cadran. */
export function RotaryPhone({ position, rotationY = 0 }: { position?: Vec3; rotationY?: number }) {
  const M = materials()
  const dialHoles = useMemo(
    () => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 1.6 + 0.5),
    [],
  )
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable id="contact" actions={[{ code: 'KeyE', keyLabel: 'E', label: 'Me contacter', run: () => openInfo('contact') }]}>
        {/* Base trapézoïdale */}
        <mesh position={[0, 0.035, 0]} scale={[1, 1, 0.85]} material={M.plasticRed} castShadow>
          <cylinderGeometry args={[0.065, 0.085, 0.07, 4, 1]} />
        </mesh>
        {/* Cadran */}
        <group position={[0, 0.06, 0.045]} rotation={[-0.75, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={M.plasticCream}>
            <cylinderGeometry args={[0.032, 0.032, 0.006, 24]} />
          </mesh>
          {dialHoles.map((a) => (
            <mesh key={a} position={[Math.cos(a) * 0.022, Math.sin(a) * 0.022, 0.004]} material={M.ink}>
              <circleGeometry args={[0.004, 8]} />
            </mesh>
          ))}
        </group>
        {/* Combiné : poignée + écouteur + micro */}
        <group position={[0, 0.088, -0.005]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={M.plasticRed} castShadow>
            <capsuleGeometry args={[0.012, 0.11, 4, 10]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.07, -0.008, 0]} scale={[1, 0.7, 1]} material={M.plasticRed} castShadow>
              <sphereGeometry args={[0.024, 14, 10]} />
            </mesh>
          ))}
        </group>
        {/* Cordon en spirale stylisé */}
        <mesh position={[-0.075, 0.03, -0.03]} rotation={[0.3, 0, 0.4]} material={M.ink}>
          <torusGeometry args={[0.025, 0.003, 4, 20]} />
        </mesh>
      </Interactable>
    </group>
  )
}

