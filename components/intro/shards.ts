import * as THREE from 'three'

export function createShardField(
  halfW: number,
  halfH: number,
  map: THREE.Texture,
  uvScale: THREE.Vector2,
) {
  const cols = Math.max(8, Math.round((halfW / halfH) * 9))
  const rows = 9
  const grid: THREE.Vector2[][] = []
  for (let r = 0; r <= rows; r++) {
    grid[r] = []
    for (let c = 0; c <= cols; c++) {
      const edge = r === 0 || r === rows || c === 0 || c === cols
      const jx = edge ? 0 : (Math.random() - 0.5) * 0.7
      const jy = edge ? 0 : (Math.random() - 0.5) * 0.7
      grid[r][c] = new THREE.Vector2(
        ((c + jx) / cols) * 2 * halfW - halfW,
        ((r + jy) / rows) * 2 * halfH - halfH,
      )
    }
  }

  const positions: number[] = []
  const centroids: number[] = []
  const rands: number[] = []
  const barys: number[] = []
  const pushTri = (a: THREE.Vector2, b: THREE.Vector2, c: THREE.Vector2) => {
    const cx = (a.x + b.x + c.x) / 3
    const cy = (a.y + b.y + c.y) / 3
    const rnd = [Math.random(), Math.random(), Math.random()]
    ;[a, b, c].forEach((v, i) => {
      positions.push(v.x, v.y, 0)
      centroids.push(cx, cy, 0)
      rands.push(rnd[0], rnd[1], rnd[2])
      barys.push(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0)
    })
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p00 = grid[r][c]
      const p10 = grid[r][c + 1]
      const p01 = grid[r + 1][c]
      const p11 = grid[r + 1][c + 1]
      if ((r + c) % 2 === 0) {
        pushTri(p00, p10, p11)
        pushTri(p00, p11, p01)
      } else {
        pushTri(p00, p10, p01)
        pushTri(p10, p11, p01)
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('aCentroid', new THREE.Float32BufferAttribute(centroids, 3))
  geometry.setAttribute('aRand', new THREE.Float32BufferAttribute(rands, 3))
  geometry.setAttribute('aBary', new THREE.Float32BufferAttribute(barys, 3))

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uFlash: { value: 0 },
      uMap: { value: map },
      uUvScale: { value: uvScale },
      uHalf: { value: new THREE.Vector2(halfW, halfH) },
      uMaxR: { value: Math.hypot(halfW, halfH) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aCentroid;
      attribute vec3 aRand;
      attribute vec3 aBary;
      uniform float uProgress, uMaxR;
      uniform vec2 uHalf, uUvScale;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vBary;
      varying float vP;
      mat3 rotAxis(vec3 axis, float a){
        float s = sin(a); float c = cos(a); float oc = 1.0 - c;
        return mat3(oc*axis.x*axis.x + c, oc*axis.x*axis.y + axis.z*s, oc*axis.z*axis.x - axis.y*s,
                    oc*axis.x*axis.y - axis.z*s, oc*axis.y*axis.y + c, oc*axis.y*axis.z + axis.x*s,
                    oc*axis.z*axis.x + axis.y*s, oc*axis.y*axis.z - axis.x*s, oc*axis.z*axis.z + c);
      }
      void main(){
        float delay = length(aCentroid.xy) / uMaxR * 0.3;
        float p = clamp((uProgress - delay) / 0.7, 0.0, 1.0);
        vP = p;
        vec3 axis = normalize(aRand - 0.5 + vec3(0.001));
        mat3 R = rotAxis(axis, p * (aRand.x * 5.0 + 1.5));
        vec3 local = R * (position - aCentroid) * (1.0 - p * 0.35);
        vec2 dir = normalize(aCentroid.xy + vec2(0.0001));
        vec3 offset = vec3(dir * pow(p, 1.4) * (1.4 + aRand.y * 2.6), p * (aRand.z * 1.6 - 0.2));
        vec3 pos = aCentroid + local + offset;
        vNormal = normalize(R * vec3(0.0, 0.0, 1.0));
        vUv = 0.5 + 0.5 * (position.xy / uHalf.y) * uUvScale;
        vBary = aBary;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uFlash;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vBary;
      varying float vP;
      void main(){
        vec3 base = texture2D(uMap, clamp(vUv, 0.0, 1.0)).rgb;
        vec3 n = normalize(vNormal);
        float spec = pow(max(dot(reflect(vec3(0.0, 0.0, -1.0), n), normalize(vec3(0.4, 0.6, 1.0))), 0.0), 18.0);
        float fres = pow(1.0 - abs(n.z), 2.0);
        float edge = 1.0 - smoothstep(0.0, 0.035, min(vBary.x, min(vBary.y, vBary.z)));
        vec3 col = base * (1.0 - fres * 0.5);
        col += vec3(0.85, 0.92, 1.0) * spec * 1.4;
        col += vec3(0.45, 0.78, 1.0) * (fres * 0.6 + edge * (0.25 + vP * 0.9));
        col += vec3(0.7, 0.88, 1.0) * uFlash;
        float alpha = 1.0 - smoothstep(0.45, 1.0, vP);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  })

  return new THREE.Mesh(geometry, material)
}
