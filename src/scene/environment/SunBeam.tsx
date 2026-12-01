import { Sparkles } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { BOUNDS, WINDOW } from '@/config/room'
import { SUN_DIRECTION } from './sun'

/**
 * Faisceau de soleil « volumétrique » simulé + poussières en suspension.
 *
 * On extrude le rectangle de la fenêtre le long de la direction du soleil pour
 * obtenir un prisme. Un petit shader additif le rend de plus en plus
 * transparent en s'éloignant de la fenêtre et sur les faces vues de face :
 * on obtient un voile lumineux crédible pour le prix de 12 triangles.
 */

const LENGTH = 5.5

const vertexShader = /* glsl */ `
  attribute float aT;
  varying float vT;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vT = aT;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying float vT;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    // Atténuation avec la distance à la fenêtre.
    float fade = pow(1.0 - vT, 1.6);
    // Faces vues de biais = plus d'épaisseur de « poussière » traversée.
    float grazing = 1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir)));
    float alpha = uIntensity * fade * (0.25 + 0.75 * grazing);
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`

function useBeamGeometry() {
  return useMemo(() => {
    // Rectangle de la fenêtre (légèrement réduit pour rester dans l'ouverture).
    const x0 = WINDOW.centerX - WINDOW.width / 2 + 0.06
    const x1 = WINDOW.centerX + WINDOW.width / 2 - 0.06
    const y0 = WINDOW.sillY + 0.04
    const y1 = WINDOW.topY - 0.06
    const z = BOUNDS.minZ - 0.1
    const near = [
      new THREE.Vector3(x0, y0, z), new THREE.Vector3(x1, y0, z),
      new THREE.Vector3(x1, y1, z), new THREE.Vector3(x0, y1, z),
    ]
    const far = near.map((v) => v.clone().addScaledVector(SUN_DIRECTION, LENGTH))

    // 4 faces latérales du prisme (quads), sans les bouchons.
    const positions: number[] = []
    const ts: number[] = []
    for (let i = 0; i < 4; i++) {
      const a = near[i]
      const b = near[(i + 1) % 4]
      const c = far[(i + 1) % 4]
      const d = far[i]
      ;[a, b, c, a, c, d].forEach((v) => positions.push(v.x, v.y, v.z))
      ts.push(0, 0, 1, 0, 1, 1)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1))
    g.computeVertexNormals()
    return g
  }, [])
}

export function SunBeam() {
  const geometry = useBeamGeometry()
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color('#ffc98f') }, uIntensity: { value: 0.11 } }),
    [],
  )

  // Centre approximatif du faisceau pour y placer les poussières.
  const dustCenter = useMemo(
    () =>
      new THREE.Vector3(WINDOW.centerX, (WINDOW.sillY + WINDOW.topY) / 2, BOUNDS.minZ)
        .addScaledVector(SUN_DIRECTION, 1.9)
        .toArray(),
    [],
  )

  return (
    <group>
      <mesh geometry={geometry} renderOrder={10}>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <Sparkles count={70} scale={[1.5, 1.3, 2.6]} position={dustCenter} size={1.6} speed={0.15} opacity={0.55} color="#ffe1b0" noise={0.6} />
    </group>
  )
}
