import { useFrame, useThree } from '@react-three/fiber'
import { getAudio } from '@/audio/sound'

/**
 * Mode `?debug` : expose les statistiques de rendu de la frame précédente sur
 * `window.__renderInfo` (draw calls, triangles, lumières) pour profiler la
 * scène depuis la console ou un test automatisé, ainsi que le cœur audio sur
 * `window.__audio` (pour mesurer le signal produit).
 */
export function DebugProbe() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  // Cumule toutes les passes (scène, ombres, post-process) sur une frame entière.
  gl.info.autoReset = false
  useFrame(() => {
    let lights = 0
    let meshes = 0
    scene.traverseVisible((o) => {
      if ((o as { isLight?: boolean }).isLight) lights++
      if ((o as { isMesh?: boolean }).isMesh) meshes++
    })
    ;(window as unknown as { __renderInfo: object }).__renderInfo = {
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      programs: gl.info.programs?.length,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      lights,
      meshes,
      shadowAutoUpdate: gl.shadowMap.autoUpdate,
    }
    ;(window as unknown as { __scene: object }).__scene = scene
    ;(window as unknown as { __audio: typeof getAudio }).__audio = getAudio
    gl.info.reset()
  })
  return null
}
