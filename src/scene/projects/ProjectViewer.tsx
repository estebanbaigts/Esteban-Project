import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { projectById, type ProjectId } from '@/config/projects'
import { gameStore } from '@/state/gameStore'
import { projectFrames } from './projectFrames'

/**
 * Chorégraphie de caméra pour la visite des projets.
 *
 *  - ouverture : on mémorise la pose du joueur, puis la caméra glisse
 *    jusqu'en face du cadre ;
 *  - projet suivant/précédent : elle glisse de cadre en cadre ;
 *  - fermeture : elle revient exactement à la pose mémorisée, puis rend la
 *    main au joueur.
 *
 * Le cadrage tient compte de la fiche HTML : sur écran large, l'œuvre est
 * décalée vers la gauche (la fiche occupe la droite) ; sur écran étroit,
 * elle est remontée (la fiche occupe le bas). La caméra reste parfaitement
 * face au mur (on la décale au lieu de la tourner) : l'œuvre n'est pas
 * déformée par la perspective.
 *
 * La durée des transitions est garantie même sur une machine lente : le
 * « lag smoothing » de GSAP (qui ralentit les animations quand une frame
 * dépasse 500 ms) est désactivé.
 */

gsap.ticker.lagSmoothing(0)

const UP = new THREE.Vector3(0, 1, 0)
const DURATION = 1.1

interface Pose {
  position: THREE.Vector3
  quaternion: THREE.Quaternion
}

/** Calcule la pose de caméra qui présente un cadre. */
function framePose(id: ProjectId, camera: THREE.PerspectiveCamera): Pose {
  const anchor = projectFrames.get(id)!
  const [w, h] = projectById(id).size
  anchor.updateWorldMatrix(true, false)

  const center = anchor.getWorldPosition(new THREE.Vector3())
  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(anchor.getWorldQuaternion(new THREE.Quaternion()))

  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)
  const tanH = tanV * camera.aspect
  const wide = camera.aspect >= 1

  // Distance pour que l'œuvre (et son cadre) tienne dans la zone laissée libre par la fiche.
  // Marge autour de l'objet, proportionnelle à sa taille (petit écran = caméra proche).
  const margin = 0.06 + Math.max(w, h) * 0.14
  const fitWidth = (w / 2 + margin) / (tanH * (wide ? 0.42 : 0.85))
  const fitHeight = (h / 2 + margin) / (tanV * (wide ? 0.8 : 0.4))
  const distance = Math.max(fitWidth, fitHeight, 0.42)

  const right = normal.clone().negate().cross(UP).normalize()

  // Caméra décalée parallèlement au mur : l'œuvre apparaît à gauche (écran
  // large) ou en haut (écran étroit), toujours vue de face.
  const position = center.clone().addScaledVector(normal, distance)
  if (wide) position.addScaledVector(right, distance * tanH * 0.38)
  else position.addScaledVector(UP, -distance * tanV * 0.42)
  const target = position.clone().sub(normal)

  const m = new THREE.Matrix4().lookAt(position, target, UP)
  return { position, quaternion: new THREE.Quaternion().setFromRotationMatrix(m) }
}

export function ProjectViewer() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const saved = useRef<Pose | null>(null)
  const tween = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    /** Anime la caméra de sa pose actuelle vers `to`. */
    const flyTo = (to: Pose, onComplete?: () => void) => {
      tween.current?.kill()
      const fromPosition = camera.position.clone()
      const fromQuaternion = camera.quaternion.clone()
      const progress = { t: 0 }
      tween.current = gsap.to(progress, {
        t: 1,
        duration: DURATION,
        ease: 'power3.inOut',
        onUpdate: () => {
          camera.position.lerpVectors(fromPosition, to.position, progress.t)
          camera.quaternion.slerpQuaternions(fromQuaternion, to.quaternion, progress.t)
        },
        onComplete,
      })
    }

    let previous = gameStore.get().viewingProject
    return gameStore.subscribe(() => {
      const current = gameStore.get().viewingProject
      if (current === previous) return

      if (current && !previous) {
        // Ouverture : on retient où était le joueur.
        saved.current = { position: camera.position.clone(), quaternion: camera.quaternion.clone() }
        flyTo(framePose(current, camera))
      } else if (current && previous) {
        flyTo(framePose(current, camera))
      } else if (!current && saved.current) {
        // Fermeture : retour à la pose du joueur, puis il reprend la main.
        const back = saved.current
        flyTo(back, () => gameStore.set({ cameraLocked: false }))
      }
      previous = current
    })
  }, [camera])

  // Si la fenêtre change de taille pendant la visite, on recadre.
  const size = useThree((s) => s.size)
  useEffect(() => {
    const id = gameStore.get().viewingProject
    if (!id || tween.current?.isActive()) return
    const pose = framePose(id, camera)
    camera.position.copy(pose.position)
    camera.quaternion.copy(pose.quaternion)
  }, [size, camera])

  return null
}
