'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { telemetry } from './telemetry'

// One landmark per chamber. The camera flies to `cam` and frames `at`.
const LANDMARKS: { name: string; at: [number, number, number]; cam: [number, number, number] }[] = [
  { name: 'TESSERACT · 4D HYPERCUBE · 16V 32E', at: [0, 2, 0], cam: [0, 2.6, 11] },
  { name: 'CRYSTAL CASE FILES · N=7', at: [-18, 1.5, -10], cam: [-9, 2.6, -1] },
  { name: 'LORENZ ATTRACTOR · σ=10 ρ=28 β=8/3', at: [18, 3, -14], cam: [9, 3.6, -4] },
  { name: 'DATA HELIX · 0x4E4149595941', at: [-12, 3, -32], cam: [-4, 4, -22] },
  { name: 'TORUS KNOT (3,7) · 9K POINTS', at: [14, 2.2, -36], cam: [6, 2.8, -26] },
  { name: 'PANTHEON GATE · ICOSA CORE', at: [0, 5, -56], cam: [0, 6.5, -39] },
]

const BLUE = new THREE.Color('#6cc4ff')
const GREEN = new THREE.Color('#17b860')
const VOID = new THREE.Color('#03070f')
const VOID_GREEN = new THREE.Color('#010a05')

// Colors above 1.0 survive tone mapping as glow and feed the bloom pass.
const hdr = (c: THREE.Color, k: number) => c.clone().multiplyScalar(k)

function dotTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.3, 'rgba(255,255,255,0.6)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

type Props = { chamber: number; matrix: boolean }

export function RealmBackdrop({ chamber, matrix }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const state = useRef({ chamber, matrix })
  state.current = { chamber, matrix }

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    } catch {
      return
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 1
    const dpr = Math.min(window.devicePixelRatio, 1.25)
    renderer.setPixelRatio(dpr)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    scene.background = VOID.clone()
    scene.fog = new THREE.FogExp2(VOID.clone(), 0.028)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    const dot = dotTexture()

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 160)
    const camPos = new THREE.Vector3(...LANDMARKS[0].cam)
    const camLook = new THREE.Vector3(...LANDMARKS[0].at)
    camera.position.copy(camPos)

    // Accent materials recolor together when Matrix mode toggles.
    const accents: { set: (c: THREE.Color) => void; k: number }[] = []
    const accent = <M extends { color: THREE.Color }>(m: M, k: number) => {
      accents.push({ set: (c) => m.color.copy(c).multiplyScalar(k), k })
      m.color.copy(hdr(BLUE, k))
      return m
    }

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: '#10223d',
      emissive: new THREE.Color('#0d2f5e'),
      emissiveIntensity: 0.3,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1,
      envMapIntensity: 1.3,
      flatShading: true,
    })

    // ——— Ambient crystal field, kept clear of the landmarks
    const COUNT = 160
    const field = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), crystalMat, COUNT)
    const tmp = new THREE.Object3D()
    for (let i = 0, placed = 0; placed < COUNT && i < 4000; i++) {
      const x = (Math.random() - 0.5) * 80
      const z = Math.random() * -80 + 14
      if (LANDMARKS.some((l) => Math.hypot(l.at[0] - x, l.at[2] - z) < 6 || Math.hypot(l.cam[0] - x, l.cam[2] - z) < 4)) continue
      const h = 1 + Math.random() * 7
      const w = 0.2 + Math.random() * 0.6
      tmp.position.set(x, -3 + h * 0.45, z)
      tmp.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * Math.PI, (Math.random() - 0.5) * 0.3)
      tmp.scale.set(w, h, w)
      tmp.updateMatrix()
      field.setMatrixAt(placed++, tmp.matrix)
    }
    scene.add(field)

    // ——— Starfield
    const P = 1800
    const starPos = new Float32Array(P * 3)
    for (let i = 0; i < P; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 100
      starPos[i * 3 + 1] = Math.random() * 30 - 4
      starPos[i * 3 + 2] = Math.random() * -100 + 24
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    const starMat = new THREE.PointsMaterial({
      size: 0.12, map: dot, color: '#9cc8ff', transparent: true, opacity: 0.7,
      depthWrite: false, blending: THREE.AdditiveBlending,
    })
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    const grid = new THREE.GridHelper(200, 150, '#1d3a63', '#0c1a30')
    grid.position.y = -3
    ;(grid.material as THREE.Material).transparent = true
    ;(grid.material as THREE.Material).opacity = 0.4
    scene.add(grid)

    // ——— Floor scan pulse under the active landmark
    const pulseMat = accent(
      new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
      2.2,
    )
    const pulse = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 160), pulseMat)
    pulse.rotation.x = -Math.PI / 2
    pulse.position.y = -2.98
    scene.add(pulse)

    // ——— 01 Tesseract: a 4D hypercube rotated in the XW and ZW planes, then projected to 3D
    const tesseract = new THREE.Group()
    tesseract.position.set(...LANDMARKS[0].at)
    const v4: number[][] = []
    for (let i = 0; i < 16; i++) v4.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1])
    const edges: [number, number][] = []
    for (let i = 0; i < 16; i++) for (const b of [1, 2, 4, 8]) if (!(i & b)) edges.push([i, i | b])
    const tLineGeo = new THREE.BufferGeometry()
    tLineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3))
    const tLines = new THREE.LineSegments(tLineGeo, accent(new THREE.LineBasicMaterial({ transparent: true }), 2.6))
    const tPointGeo = new THREE.BufferGeometry()
    tPointGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 3), 3))
    const tPoints = new THREE.Points(
      tPointGeo,
      new THREE.PointsMaterial({ size: 0.5, map: dot, color: hdr(new THREE.Color('#e6f4ff'), 3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    )
    const tCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), accent(new THREE.MeshBasicMaterial(), 3.5))
    tesseract.add(tLines, tPoints, tCore)
    scene.add(tesseract)
    const p3 = new Float32Array(16 * 3)
    const updateTesseract = (t: number) => {
      const a = t * 0.45, b = t * 0.29, c = t * 0.13
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c)
      for (let i = 0; i < 16; i++) {
        let [x, y, z, w] = v4[i]
        ;[x, w] = [x * ca - w * sa, x * sa + w * ca]
        ;[z, w] = [z * cb - w * sb, z * sb + w * cb]
        ;[x, y] = [x * cc - y * sc, x * sc + y * cc]
        const k = (2.4 / (3 - w)) * 1.7
        p3[i * 3] = x * k
        p3[i * 3 + 1] = y * k
        p3[i * 3 + 2] = z * k
      }
      const lp = tLineGeo.attributes.position.array as Float32Array
      edges.forEach(([i, j], e) => {
        lp.set(p3.subarray(i * 3, i * 3 + 3), e * 6)
        lp.set(p3.subarray(j * 3, j * 3 + 3), e * 6 + 3)
      })
      tLineGeo.attributes.position.needsUpdate = true
      ;(tPointGeo.attributes.position.array as Float32Array).set(p3)
      tPointGeo.attributes.position.needsUpdate = true
      tCore.rotation.set(t * 0.7, t * 0.5, 0)
    }

    // ——— 02 Crystal case files: a slow ring of monoliths around a core
    const cluster = new THREE.Group()
    cluster.position.set(...LANDMARKS[1].at)
    const clusterEdge = accent(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.9 }), 1.8)
    const monolithGeo = new THREE.OctahedronGeometry(1, 0)
    const monolithEdges = new THREE.EdgesGeometry(monolithGeo)
    const addMonolith = (x: number, y: number, z: number, sx: number, sy: number) => {
      const m = new THREE.Mesh(monolithGeo, crystalMat)
      m.position.set(x, y, z)
      m.scale.set(sx, sy, sx)
      m.add(new THREE.LineSegments(monolithEdges, clusterEdge))
      cluster.add(m)
      return m
    }
    const core = addMonolith(0, 0.8, 0, 1.1, 3.2)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      addMonolith(Math.cos(a) * 3.4, -0.6 + (i % 2) * 0.6, Math.sin(a) * 3.4, 0.45, 1.6 + (i % 3) * 0.5)
    }
    scene.add(cluster)

    // ——— 03 Lorenz attractor, integrated once, drawn progressively with a tracer
    const LN = 9000
    const lorenzPos = new Float32Array(LN * 3)
    const lorenzCol = new Float32Array(LN * 3)
    {
      let x = 0.1, y = 0, z = 0
      const s = 0.15, h = 0.006
      const c1 = new THREE.Color('#6cc4ff'), c2 = new THREE.Color('#c38bff'), cc = new THREE.Color()
      for (let i = 0; i < LN; i++) {
        const dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - (8 / 3) * z
        x += dx * h; y += dy * h; z += dz * h
        lorenzPos.set([x * s, (z - 25) * s, y * s], i * 3)
        cc.copy(c1).lerp(c2, 0.5 + 0.5 * Math.sin(i * 0.004)).multiplyScalar(1.8)
        lorenzCol.set([cc.r, cc.g, cc.b], i * 3)
      }
    }
    const lorenzGeo = new THREE.BufferGeometry()
    lorenzGeo.setAttribute('position', new THREE.BufferAttribute(lorenzPos, 3))
    lorenzGeo.setAttribute('color', new THREE.BufferAttribute(lorenzCol, 3))
    const lorenz = new THREE.Group()
    lorenz.position.set(...LANDMARKS[2].at)
    lorenz.add(new THREE.Line(lorenzGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9 })))
    const tracer = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: hdr(new THREE.Color('#ffffff'), 6) }))
    lorenz.add(tracer)
    scene.add(lorenz)

    // ——— 04 Data helix: two strands of bits with base-pair rungs
    const HN = 64
    const helix = new THREE.Group()
    helix.position.set(...LANDMARKS[3].at)
    const helixMat = new THREE.MeshBasicMaterial({ color: '#ffffff' })
    const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), helixMat, HN * 2 + HN / 2)
    const silver = hdr(new THREE.Color('#c9d8ec'), 1.6)
    let bi = 0
    for (let i = 0; i < HN; i++) {
      const a = i * 0.32, y = (i - HN / 2) * 0.15
      for (const off of [0, Math.PI]) {
        tmp.position.set(Math.cos(a + off) * 1.6, y, Math.sin(a + off) * 1.6)
        tmp.rotation.set(a, a, 0)
        tmp.scale.setScalar(Math.random() > 0.5 ? 1 : 0.55)
        tmp.updateMatrix()
        bits.setMatrixAt(bi, tmp.matrix)
        bits.setColorAt(bi++, off ? silver : hdr(BLUE, 2.4))
      }
      if (i % 2 === 0) {
        tmp.position.set(0, y, 0)
        tmp.rotation.set(0, -a, 0)
        tmp.scale.set(14, 0.12, 0.12)
        tmp.updateMatrix()
        bits.setMatrixAt(bi, tmp.matrix)
        bits.setColorAt(bi++, new THREE.Color('#1d3a63'))
      }
    }
    helix.add(bits)
    scene.add(helix)

    // ——— 05 Torus knot as a point cloud with a pulse running along the tube
    const knotGeo = new THREE.TorusKnotGeometry(2.4, 0.6, 380, 22, 3, 7)
    knotGeo.deleteAttribute('normal')
    knotGeo.deleteAttribute('uv')
    knotGeo.setIndex(null)
    const vCount = knotGeo.attributes.position.count
    const along = new Float32Array(vCount)
    for (let i = 0; i < vCount; i++) along[i] = Math.floor(i / 23) / 380
    knotGeo.setAttribute('aAlong', new THREE.BufferAttribute(along, 1))
    const knotMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: BLUE.clone() } },
      vertexShader: /* glsl */ `
        attribute float aAlong;
        uniform float uTime;
        varying float vI;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float p = pow(0.5 + 0.5 * sin(aAlong * 62.83 - uTime * 2.4), 10.0);
          vI = 0.18 + p * 1.4;
          gl_PointSize = (1.0 + p * 2.6) * (26.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vI;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor * vI * 1.6, smoothstep(0.5, 0.0, d) * min(1.0, vI) * 0.7);
        }`,
    })
    accents.push({ set: (c) => knotMat.uniforms.uColor.value.copy(c), k: 1 })
    const knot = new THREE.Points(knotGeo, knotMat)
    knot.position.set(...LANDMARKS[4].at)
    scene.add(knot)

    // ——— 06 Pantheon gate: counter-rotating rings, tick marks, crystal core, orbiting moons
    const gate = new THREE.Group()
    gate.position.set(...LANDMARKS[5].at)
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(6, 0.07, 12, 240), accent(new THREE.MeshBasicMaterial(), 2.4))
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.03, 8, 240), accent(new THREE.MeshBasicMaterial(), 1.6))
    const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), accent(new THREE.MeshBasicMaterial(), 1.8), 96)
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2
      tmp.position.set(Math.cos(a) * 7.4, Math.sin(a) * 7.4, 0)
      tmp.rotation.set(0, 0, a - Math.PI / 2)
      tmp.scale.set(1, i % 8 === 0 ? 2.2 : 1, 1)
      tmp.updateMatrix()
      ticks.setMatrixAt(i, tmp.matrix)
    }
    const icoGeo = new THREE.IcosahedronGeometry(2, 0)
    const ico = new THREE.Mesh(icoGeo, crystalMat)
    ico.add(new THREE.LineSegments(new THREE.EdgesGeometry(icoGeo), accent(new THREE.LineBasicMaterial(), 2.8)))
    const moons = [0, 1, 2].map((i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.22 - i * 0.04, 20, 20), new THREE.MeshBasicMaterial({ color: hdr(new THREE.Color('#e6f0ff'), 3) }))
      gate.add(m)
      return m
    })
    gate.add(ringA, ringB, ticks, ico)
    scene.add(gate)

    scene.add(new THREE.AmbientLight('#1b2c4a', 0.6))
    const light = new THREE.PointLight('#6cc4ff', 70, 45, 1.5)
    scene.add(light)

    const composer = new EffectComposer(renderer)
    composer.setPixelRatio(dpr)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.6, 0.55)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())

    let wide = true
    const fit = () => {
      const w = window.innerWidth, h = window.innerHeight
      renderer.setSize(w, h, false)
      composer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      wide = w >= 1024
    }
    fit()
    window.addEventListener('resize', fit)
    const pointer = new THREE.Vector2()
    const onPointer = (e: PointerEvent) => {
      pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    let raf = 0
    let last = performance.now()
    let t = 0
    let warp = 0
    let prevChamber = state.current.chamber
    let tint = 0
    const target = new THREE.Vector3()
    const look = new THREE.Vector3()
    const dir = new THREE.Vector3()
    const right = new THREE.Vector3()
    const up = new THREE.Vector3(0, 1, 0)
    const tintColor = new THREE.Color()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (document.hidden) return
      const now = performance.now()
      const raw = (now - last) / 1000
      const dt = Math.min(0.05, raw)
      last = now
      t += dt * motion

      const { chamber: ci, matrix: mx } = state.current
      if (ci !== prevChamber) {
        prevChamber = ci
        warp = 1
      }
      warp *= Math.exp(-2.2 * dt)
      const L = LANDMARKS[ci] ?? LANDMARKS[0]

      // Frame the landmark right of center on wide screens so the content column stays readable.
      target.set(...L.cam)
      look.set(...L.at)
      if (wide) {
        dir.subVectors(look, target).normalize()
        right.crossVectors(dir, up).normalize()
        look.addScaledVector(right, -target.distanceTo(look) * 0.42)
      }
      const k = 1 - Math.exp(-1.5 * dt)
      camPos.lerp(target, k)
      camLook.lerp(look, k)
      camera.position.set(camPos.x + pointer.x * 0.8, camPos.y - pointer.y * 0.4, camPos.z)
      camera.lookAt(camLook)
      camera.fov = 50 + warp * 24
      camera.updateProjectionMatrix()
      light.position.set(camPos.x, camPos.y + 2, camPos.z - 6)
      bloom.strength = 0.9 + warp * 1.4

      // Matrix mode tint
      const tintTarget = mx ? 1 : 0
      if (Math.abs(tint - tintTarget) > 0.001) {
        tint += (tintTarget - tint) * (1 - Math.exp(-3 * dt))
        tintColor.copy(BLUE).lerp(GREEN, tint)
        for (const a of accents) a.set(tintColor.clone().multiplyScalar(a.k))
        ;(scene.background as THREE.Color).copy(VOID).lerp(VOID_GREEN, tint)
        scene.fog!.color.copy(scene.background as THREE.Color)
        starMat.color.set('#9cc8ff').lerp(GREEN, tint)
        crystalMat.emissive.set('#0d2f5e').lerp(new THREE.Color('#0b4a26'), tint)
      }

      stars.rotation.y += dt * 0.004 * motion
      crystalMat.emissiveIntensity = 0.3 + Math.sin(t * 0.8) * 0.08

      const pp = (t % 3.2) / 3.2
      pulse.position.x = THREE.MathUtils.lerp(pulse.position.x, L.at[0], k * 3)
      pulse.position.z = THREE.MathUtils.lerp(pulse.position.z, L.at[2], k * 3)
      pulse.scale.setScalar(0.5 + pp * 14)
      pulseMat.opacity = (1 - pp) * 0.8

      updateTesseract(t)
      tesseract.position.y = LANDMARKS[0].at[1] + Math.sin(t * 0.9) * 0.25

      cluster.rotation.y = t * 0.12
      core.rotation.y = -t * 0.5
      core.position.y = 0.8 + Math.sin(t * 1.1) * 0.2

      lorenz.rotation.y = t * 0.15
      const head = Math.floor((t * 520) % LN)
      lorenzGeo.setDrawRange(0, Math.min(LN, Math.floor(t * 900)))
      tracer.position.set(lorenzPos[head * 3], lorenzPos[head * 3 + 1], lorenzPos[head * 3 + 2])

      helix.rotation.y = t * 0.4

      knot.rotation.set(t * 0.1, t * 0.18, 0)
      knotMat.uniforms.uTime.value = t

      ringA.rotation.z = t * 0.2
      ringB.rotation.z = -t * 0.14
      ticks.rotation.z = t * 0.05
      ico.rotation.set(t * 0.3, t * 0.45, 0)
      moons.forEach((m, i) => {
        const a = t * (0.5 + i * 0.22) + i * 2.1
        const r = 3.4 + i * 0.9
        m.position.set(Math.cos(a) * r, Math.sin(a * 0.7) * 1.2, Math.sin(a) * r)
      })

      composer.render(dt)

      telemetry.fps += (1 / Math.max(raw, 1e-3) - telemetry.fps) * 0.05
      telemetry.frame++
      telemetry.cam.x = camera.position.x
      telemetry.cam.y = camera.position.y
      telemetry.cam.z = camera.position.z
      telemetry.landmark = L.name
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', onPointer)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        ;(m.material as THREE.Material | undefined)?.dispose?.()
      })
      dot.dispose()
      env.dispose()
      pmrem.dispose()
      composer.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 -z-10 block size-full" />
}
