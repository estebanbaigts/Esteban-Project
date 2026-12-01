import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

/**
 * Chaîne de post-traitement.
 *
 * - N8AO : occlusion ambiante → ancre les objets au sol et dans les angles,
 *   c'est l'effet qui fait le plus pour la lisibilité d'une scène stylisée.
 * - Bloom : uniquement sur ce qui dépasse 1.0 en luminance (écrans, ampoules,
 *   guirlande) grâce au seuil élevé.
 * - Tone mapping ACES : courbe filmique chaude, adaptée au coucher de soleil.
 * - Vignette légère : recentre le regard.
 * - SMAA : anti-aliasing bon marché (le MSAA est désactivé pour l'AO).
 */
export function PostFX({ quality }: { quality: 'high' | 'low' }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {quality === 'high' ? (
        <N8AO aoRadius={0.55} distanceFalloff={0.6} intensity={2.4} color="#3a2015" halfRes />
      ) : (
        <></>
      )}
      <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.92} luminanceSmoothing={0.2} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.5} />
      <SMAA />
    </EffectComposer>
  )
}
