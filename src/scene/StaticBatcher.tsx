import { useLayoutEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Fusion automatique du décor statique — l'optimisation n°1 de la scène.
 *
 * La chambre compte ~700 meshes : dessinés un par un, cela fait ~700 « draw
 * calls » par frame, ce qui limite le framerate sur les GPU modestes bien
 * avant le nombre de triangles. Une fois la chambre montée, ce composant :
 *
 *  1. parcourt tous les meshes de ses enfants ;
 *  2. ignore ceux qui doivent rester indépendants : objets animés (sous un
 *     groupe marqué `userData.dynamic`), meshes instanciés (déjà optimisés),
 *     matériaux transparents ou multiples ;
 *  3. regroupe les autres par matériau (+ réglages d'ombre), « cuit » leur
 *     position dans la géométrie et fusionne chaque groupe en UN mesh ;
 *  4. masque les originaux (toujours présents dans React, donc le code des
 *     composants reste simple et lisible).
 *
 * Résultat : quelques dizaines de draw calls au lieu de plusieurs centaines.
 */

/** Marque un sous-arbre comme animé : il ne sera pas fusionné. */
export const DYNAMIC = { dynamic: true } as const

function isDynamic(object: THREE.Object3D, root: THREE.Object3D) {
  let o: THREE.Object3D | null = object
  while (o && o !== root) {
    if (o.userData.dynamic) return true
    o = o.parent
  }
  return false
}

export function StaticBatcher({ children }: { children: ReactNode }) {
  const root = useRef<THREE.Group>(null)
  const batches = useRef<THREE.Group>(null)

  // useLayoutEffect du parent : s'exécute après ceux des enfants, donc quand
  // toutes les géométries (y compris celles construites dans des effets) existent.
  useLayoutEffect(() => {
    const source = root.current!
    const target = batches.current!
    source.updateWorldMatrix(true, true)
    const toLocal = new THREE.Matrix4().copy(source.matrixWorld).invert()

    const groups = new Map<string, { material: THREE.Material; cast: boolean; receive: boolean; meshes: THREE.Mesh[] }>()
    source.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh) return
      if (Array.isArray(mesh.material) || mesh.material.transparent) return
      if (!mesh.visible || isDynamic(mesh, source)) return
      const g = mesh.geometry
      if (!g.attributes.position || !g.attributes.normal || !g.attributes.uv) return
      const key = `${mesh.material.uuid}|${mesh.castShadow}|${mesh.receiveShadow}|${g.index ? 'i' : 'n'}`
      if (!groups.has(key)) groups.set(key, { material: mesh.material, cast: mesh.castShadow, receive: mesh.receiveShadow, meshes: [] })
      groups.get(key)!.meshes.push(mesh)
    })

    const created: THREE.Mesh[] = []
    const hidden: THREE.Mesh[] = []
    const matrix = new THREE.Matrix4()

    for (const { material, cast, receive, meshes } of groups.values()) {
      if (meshes.length < 2) continue // rien à gagner
      const geometries = meshes.map((m) => {
        // On ne garde que les attributs communs à tous (position, normale, UV).
        const g = new THREE.BufferGeometry()
        g.setAttribute('position', m.geometry.attributes.position.clone())
        g.setAttribute('normal', m.geometry.attributes.normal.clone())
        g.setAttribute('uv', m.geometry.attributes.uv.clone())
        if (m.geometry.index) g.setIndex(m.geometry.index.clone())
        g.applyMatrix4(matrix.multiplyMatrices(toLocal, m.matrixWorld))
        return g
      })
      const merged = mergeGeometries(geometries)
      geometries.forEach((g) => g.dispose())
      if (!merged) continue // attributs incompatibles : on laisse les originaux

      merged.computeBoundingSphere()
      const batch = new THREE.Mesh(merged, material)
      batch.castShadow = cast
      batch.receiveShadow = receive
      target.add(batch)
      created.push(batch)
      meshes.forEach((m) => {
        m.visible = false
        hidden.push(m)
      })
    }

    return () => {
      created.forEach((m) => {
        target.remove(m)
        m.geometry.dispose()
      })
      hidden.forEach((m) => (m.visible = true))
    }
  }, [])

  return (
    <>
      <group ref={root}>{children}</group>
      <group ref={batches} />
    </>
  )
}
