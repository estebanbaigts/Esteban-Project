import { PLAYER } from './room'

/**
 * Options de lancement lues dans l'URL — pratiques pour développer et
 * pour vérifier la scène sous un angle précis.
 *
 *   ?debug                       → affiche les colliders Rapier + stats FPS
 *   ?quality=low                 → désactive l'occlusion ambiante (machines modestes)
 *   ?spawn=x,z,yaw,pitch         → position (m) et orientation (degrés) de départ
 *   ?autostart                   → saute l'écran d'accueil et autorise le déplacement
 *                                  sans verrouiller la souris (captures, tests automatisés)
 *
 * Exemple : /?spawn=-1.5,0.5,90,-5
 */
const params = new URLSearchParams(window.location.search)

function parseSpawn() {
  const raw = params.get('spawn')?.split(',').map(Number)
  const [x, z, yaw, pitch] = raw && raw.every(Number.isFinite) ? raw : []
  return {
    x: x ?? PLAYER.spawn[0],
    z: z ?? PLAYER.spawn[1],
    yaw: yaw ?? PLAYER.spawnYaw,
    pitch: pitch ?? PLAYER.spawnPitch,
  }
}

export const FLAGS = {
  debug: params.has('debug'),
  quality: params.get('quality') === 'low' ? ('low' as const) : ('high' as const),
  spawn: parseSpawn(),
  autostart: params.has('autostart'),
}
