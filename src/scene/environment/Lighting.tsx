import { Environment, Lightformer } from '@react-three/drei'
import { palette } from '@/theme/palette'
import { SUN_COLOR, SUN_OFFSET } from './sun'

/**
 * Éclairage global « golden hour ».
 *
 * 1. Soleil (seule lumière qui projette des ombres → coût maîtrisé).
 * 2. Hémisphère : ciel bleuté en haut, rebond chaud du parquet en bas.
 * 3. Environnement local fait de Lightformers : reflets doux sur les vernis
 *    et éclairage indirect, sans télécharger la moindre HDR.
 *
 * Les lumières « pratiques » (lampes) vivent dans les composants des lampes.
 */
export function Lighting() {
  return (
    <>
      <directionalLight
        position={SUN_OFFSET.toArray()}
        color={SUN_COLOR}
        intensity={4.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-radius={4}
        shadow-normalBias={0.025}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={2}
        shadow-camera-far={30}
      />

      <hemisphereLight args={['#c9d6ee', palette.woodMid, 0.75]} />
      <ambientLight color={palette.lampGlow} intensity={0.12} />

      <Environment resolution={128} frames={1} environmentIntensity={0.45}>
        {/* Grande source chaude côté fenêtre (nord) */}
        <Lightformer form="rect" intensity={3} color="#ffc48a" position={[1, 2, -6]} scale={[6, 3, 1]} />
        {/* Bleu de ciel au zénith */}
        <Lightformer form="rect" intensity={1.2} color="#9fb6dd" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
        {/* Rebond chaud du sol et des murs */}
        <Lightformer form="rect" intensity={1} color="#e2b083" position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[8, 8, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffd9a8" position={[-4, 2, 3]} scale={2} />
      </Environment>
    </>
  )
}
