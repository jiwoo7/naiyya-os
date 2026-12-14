'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { createGlyphTextures } from '../intro/glyph-texture'
import { createEyeMaterial } from '../intro/shaders'
import { telemetry } from './telemetry'

// One landmark per chamber, in the order of lib/chambers.ts. The camera flies to `cam` and frames `at`.
const LANDMARKS: { name: string; at: [number, number, number]; cam: [number, number, number]; shift?: number }[] = [
  { name: 'PRISON REALM · 獄門疆 · GATE CLOSED', at: [0, 2, 0], cam: [0, 2.6, 11] },
  { name: 'LIMITLESS · 4D TESSERACT · 16V 32E', at: [-18, 2, -8], cam: [-9, 2.8, 1] },
  { name: 'CRYSTAL CASE FILES · N=7', at: [18, 1.5, -14], cam: [9, 2.6, -4] },
  { name: 'LORENZ ATTRACTOR · σ=10 ρ=28 β=8/3', at: [-16, 3, -30], cam: [-7, 3.6, -20] },
  { name: 'DATA HELIX · 10 ESSAYS', at: [16, 3, -36], cam: [8, 4, -26] },
  { name: 'TORUS KNOT (3,7) · 9K POINTS', at: [-14, 2.2, -52], cam: [-6, 2.8, -42] },
  { name: 'COUNCIL GRAPH · 1 + 100 NODES', at: [14, 3, -58], cam: [6, 3.6, -48] },
  { name: 'HOLLOW PURPLE · 虚式「茈」', at: [-12, 3, -74], cam: [-4, 3.6, -64], shift: 0.36 },
  { name: 'PANTHEON GATE · ICOSA CORE', at: [8, 5, -92], cam: [4, 6.5, -75] },
  { name: 'SIX EYES · 六眼', at: [0, 3.5, -112], cam: [0, 3.5, -100], shift: 0.16 },
]
const SEALED_NAME = 'PRISON REALM · 獄門疆 · SEALED'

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

type Props = { chamber: number; matrix: boolean; sealed: boolean }

export function RealmBackdrop({ chamber, matrix, sealed }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const state = useRef({ chamber, matrix, sealed })
  state.current = { chamber, matrix, sealed }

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
    const first = LANDMARKS[state.current.chamber] ?? LANDMARKS[0]
    const camPos = new THREE.Vector3(...first.cam)
    const camLook = new THREE.Vector3(...first.at)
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
      const z = Math.random() * -135 + 14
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
    const P = 2400
    const starPos = new Float32Array(P * 3)
    for (let i = 0; i < P; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 100
      starPos[i * 3 + 1] = Math.random() * 30 - 4
      starPos[i * 3 + 2] = Math.random() * -150 + 24
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    const starMat = new THREE.PointsMaterial({
      size: 0.12, map: dot, color: '#9cc8ff', transparent: true, opacity: 0.7,
      depthWrite: false, blending: THREE.AdditiveBlending,
    })
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    const grid = new THREE.GridHelper(300, 220, '#1d3a63', '#0c1a30')
    grid.position.set(0, -3, -55)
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

    // ——— 00 Prison Realm: the cubic stone from the opening, with an eye on every face
    const glyphs = createGlyphTextures()
    const prison = new THREE.Group()
    prison.position.set(...LANDMARKS[0].at)
    const prisonMat = new THREE.MeshPhysicalMaterial({
      map: glyphs.map,
      emissiveMap: glyphs.emissive,
      emissive: new THREE.Color('#6cc4ff'),
      emissiveIntensity: 1.1,
      roughness: 0.35,
      metalness: 0.2,
      clearcoat: 0.7,
      envMapIntensity: 1.2,
    })
    const prisonCube = new THREE.Mesh(new RoundedBoxGeometry(2.6, 2.6, 2.6, 4, 0.12), prisonMat)
    prison.add(prisonCube)
    const faceEye = new THREE.PlaneGeometry(2, 1)
    const FACES: [number, number, number, number, number, number][] = [
      [0, 0, 1, 0, 0, 0],
      [0, 0, -1, 0, Math.PI, 0],
      [1, 0, 0, 0, Math.PI / 2, 0],
      [-1, 0, 0, 0, -Math.PI / 2, 0],
      [0, 1, 0, -Math.PI / 2, 0, 0],
      [0, -1, 0, Math.PI / 2, 0, 0],
    ]
    const prisonEyes = FACES.map(([x, y, z, rx, ry, rz], i) => {
      const m = createEyeMaterial(i % 2 ? 1 : -1)
      const e = new THREE.Mesh(faceEye, m)
      e.position.set(x * 1.315, y * 1.315, z * 1.315)
      e.rotation.set(rx, ry, rz)
      prisonCube.add(e)
      return m
    })
    // Talismans orbiting the seal
    const talismans = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.6, 0.02), accent(new THREE.MeshBasicMaterial(), 1.6), 10)
    prison.add(talismans)
    const prisonRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.015, 8, 200), accent(new THREE.MeshBasicMaterial(), 2))
    prisonRing.rotation.x = Math.PI / 2
    prison.add(prisonRing)
    scene.add(prison)
    let sealAmt = 0
    const gaze = new THREE.Vector2()

    // ——— 06 Council graph: one node at the center linked to ~100 student leaders
    const CN = 100
    const nodes: THREE.Vector3[] = [new THREE.Vector3()]
    for (let i = 0; i < CN; i++) {
      const y = 1 - (i / (CN - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const a = i * 2.39996
      nodes.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(3.4 + (Math.random() - 0.5) * 0.8))
    }
    const council = new THREE.Group()
    council.position.set(...LANDMARKS[6].at)
    const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes)
    council.add(
      new THREE.Points(
        nodeGeo,
        new THREE.PointsMaterial({ size: 0.32, map: dot, color: hdr(new THREE.Color('#dff0ff'), 2.4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      ),
    )
    const links: THREE.Vector3[] = []
    for (let i = 1; i <= CN; i++) {
      links.push(nodes[0], nodes[i])
      const near = nodes
        .map((n, j) => ({ j, d: j && j !== i ? n.distanceTo(nodes[i]) : Infinity }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 2)
      for (const { j } of near) links.push(nodes[i], nodes[j])
    }
    council.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(links), accent(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.32 }), 1.6)))
    const packetGeo = new THREE.BufferGeometry()
    packetGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CN * 3), 3))
    council.add(
      new THREE.Points(
        packetGeo,
        accent(new THREE.PointsMaterial({ size: 0.22, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 3),
      ),
    )
    council.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), accent(new THREE.MeshBasicMaterial(), 3.2)))
    scene.add(council)

    // ——— 07 Hollow Purple: Blue (attraction) and Red (repulsion) collide into purple
    const hp = new THREE.Group()
    hp.position.set(...LANDMARKS[7].at)
    const orbGeo = new THREE.SphereGeometry(0.45, 32, 32)
    const red = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: hdr(new THREE.Color('#ff2a3a'), 3.4) }))
    const blue = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: hdr(new THREE.Color('#2f7bff'), 3.4) }))
    const haloRed = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#ff3048', blending: THREE.AdditiveBlending, depthWrite: false }))
    const haloBlue = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#3d86ff', blending: THREE.AdditiveBlending, depthWrite: false }))
    haloRed.scale.setScalar(3)
    haloBlue.scale.setScalar(3)
    red.add(haloRed)
    blue.add(haloBlue)
    const purpleMat = new THREE.MeshBasicMaterial({ color: hdr(new THREE.Color('#a64dff'), 4), transparent: true })
    const purpleCore = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), purpleMat)
    const purpleHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#b45cff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
    purpleCore.add(purpleHalo)
    purpleHalo.scale.setScalar(4)
    const SW = 700
    const swirlPos = new Float32Array(SW * 3)
    const swirlCol = new Float32Array(SW * 3)
    for (let i = 0; i < SW; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 0.6 + Math.pow(Math.random(), 0.6) * 4
      swirlPos.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.4, Math.sin(a) * r], i * 3)
      const c = new THREE.Color(Math.cos(a) > 0 ? '#ff4060' : '#4a8cff').multiplyScalar(1.6)
      swirlCol.set([c.r, c.g, c.b], i * 3)
    }
    const swirlGeo = new THREE.BufferGeometry()
    swirlGeo.setAttribute('position', new THREE.BufferAttribute(swirlPos, 3))
    swirlGeo.setAttribute('color', new THREE.BufferAttribute(swirlCol, 3))
    const swirl = new THREE.Points(swirlGeo, new THREE.PointsMaterial({ size: 0.09, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
    swirl.rotation.x = 0.35
    hp.add(red, blue, purpleCore, swirl)
    // Raised into the page header's open space, where the collision is not hidden by cards.
    hp.position.y += 2.3
    hp.scale.setScalar(0.8)
    scene.add(hp)

    // ——— 09 Six Eyes: two vast eyes that follow the visitor
    const six = new THREE.Group()
    six.position.set(...LANDMARKS[9].at)
    const sixEyes = [createEyeMaterial(-1), createEyeMaterial(1)]
    const sixGeo = new THREE.PlaneGeometry(6.4, 3.2)
    sixEyes.forEach((m, i) => {
      const e = new THREE.Mesh(sixGeo, m)
      e.position.x = i ? 3.7 : -3.7
      six.add(e)
    })
    const sixRing = new THREE.Mesh(new THREE.TorusGeometry(8, 0.03, 8, 240), accent(new THREE.MeshBasicMaterial(), 1.8))
    const sixMarks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.25, 0), accent(new THREE.MeshBasicMaterial(), 2.6), 6)
    six.add(sixRing, sixMarks)
    // Sit above the frame's center so the eyes peek over the page content.
    six.position.y += 2.6
    six.scale.setScalar(0.72)
    scene.add(six)
    let blinkAt = 3

    // ——— 01 Tesseract: a 4D hypercube rotated in the XW and ZW planes, then projected to 3D
    const tesseract = new THREE.Group()
    tesseract.position.set(...LANDMARKS[1].at)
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
    cluster.position.set(...LANDMARKS[2].at)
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
    lorenz.position.set(...LANDMARKS[3].at)
    lorenz.add(new THREE.Line(lorenzGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9 })))
    const tracer = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: hdr(new THREE.Color('#ffffff'), 6) }))
    lorenz.add(tracer)
    scene.add(lorenz)

    // ——— 04 Data helix: two strands of bits with base-pair rungs
    const HN = 64
    const helix = new THREE.Group()
    helix.position.set(...LANDMARKS[4].at)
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
    knot.position.set(...LANDMARKS[5].at)
    scene.add(knot)

    // ——— 06 Pantheon gate: counter-rotating rings, tick marks, crystal core, orbiting moons
    const gate = new THREE.Group()
    gate.position.set(...LANDMARKS[8].at)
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

      const { chamber: ci, matrix: mx, sealed: sl } = state.current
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
        look.addScaledVector(right, -target.distanceTo(look) * (L.shift ?? 0.42))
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
      tesseract.position.y = LANDMARKS[1].at[1] + Math.sin(t * 0.9) * 0.25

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

      // Prison Realm: slit eyes watch; once sealed they open wide and the stone stops turning
      gaze.set(pointer.x, -pointer.y)
      sealAmt += ((sl ? 1 : 0) - sealAmt) * (1 - Math.exp(-2 * dt))
      prisonCube.rotation.y = t * 0.25 * (1 - sealAmt)
      prisonCube.rotation.x = Math.sin(t * 0.4) * 0.15 * (1 - sealAmt)
      prison.position.y = LANDMARKS[0].at[1] + Math.sin(t * 0.8) * 0.2
      prisonMat.emissiveIntensity = 1.1 - sealAmt * (0.75 + Math.sin(t * 6) * 0.15)
      const prisonBlink = Math.max(0, Math.sin(t * 0.9) - 0.96) * 25
      prisonEyes.forEach((m, i) => {
        m.uniforms.uTime.value = t
        m.uniforms.uOpen.value = THREE.MathUtils.lerp(0.22 + 0.06 * Math.sin(t * 1.3 + i), 1, sealAmt) * (1 - Math.min(1, prisonBlink))
        m.uniforms.uIntensity.value = 1 + sealAmt * 0.8
        m.uniforms.uGaze.value.copy(gaze)
        m.uniforms.uDilate.value = 1 - sealAmt * 0.35
        m.uniforms.uPulse.value = sealAmt * (0.5 + 0.5 * Math.sin(t * 6))
      })
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + t * 0.3
        tmp.position.set(Math.cos(a) * 2.6, Math.sin(a * 2 + t) * 0.15, Math.sin(a) * 2.6)
        tmp.rotation.set(0, -a + Math.PI / 2, 0)
        tmp.scale.setScalar(1)
        tmp.updateMatrix()
        talismans.setMatrixAt(i, tmp.matrix)
      }
      talismans.instanceMatrix.needsUpdate = true

      // Council graph: packets travel from the center to every node
      council.rotation.y = t * 0.1
      const pk = packetGeo.attributes.position.array as Float32Array
      for (let i = 0; i < CN; i++) {
        const f = (t * 0.35 + i * 0.618) % 1
        pk[i * 3] = nodes[i + 1].x * f
        pk[i * 3 + 1] = nodes[i + 1].y * f
        pk[i * 3 + 2] = nodes[i + 1].z * f
      }
      packetGeo.attributes.position.needsUpdate = true

      // Hollow Purple: a 9-second cycle of orbit, collision, bloom and fade
      const hpT = t % 9
      const close = Math.min(1, hpT / 5.5)
      const orbiting = hpT < 5.5
      const orbitR = 3.2 * (1 - close * close * (3 - 2 * close))
      const orbitA = hpT * (1.2 + hpT * 0.55)
      red.visible = blue.visible = orbiting
      red.position.set(Math.cos(orbitA) * orbitR, Math.sin(orbitA * 0.5) * 0.3, Math.sin(orbitA) * orbitR)
      blue.position.set(-red.position.x, -red.position.y, -red.position.z)
      const burst = hpT < 5.5 ? 0 : hpT < 7.5 ? 1 - Math.pow(1 - (hpT - 5.5) / 2, 3) : 1 - (hpT - 7.5) / 1.5
      purpleCore.visible = burst > 0.001
      purpleCore.scale.setScalar(Math.max(0.001, burst * 2.2))
      purpleMat.opacity = Math.min(1, burst * 1.5)
      ;(purpleHalo.material as THREE.SpriteMaterial).opacity = burst
      swirl.rotation.y = t * (0.6 + close * 2)
      swirl.scale.setScalar(1 - close * 0.6 + burst * 0.8)
      if (ci === 7) bloom.strength += burst * 0.8

      // Six Eyes: follow the pointer, blink now and then
      const sixBlink = t > blinkAt ? Math.sin(Math.min(1, (t - blinkAt) / 0.3) * Math.PI) : 0
      if (t > blinkAt + 0.3) blinkAt = t + 2.5 + Math.random() * 4
      sixEyes.forEach((m) => {
        m.uniforms.uTime.value = t
        m.uniforms.uOpen.value = 1 - sixBlink
        m.uniforms.uIntensity.value = 1.15
        m.uniforms.uGaze.value.copy(gaze)
        m.uniforms.uDilate.value = 0.9 + Math.sin(t * 1.1) * 0.08
        m.uniforms.uPulse.value = 0
      })
      sixRing.rotation.z = t * 0.08
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - t * 0.2
        tmp.position.set(Math.cos(a) * 8, Math.sin(a) * 8, 0)
        tmp.rotation.set(t, t * 0.7, 0)
        tmp.scale.setScalar(1)
        tmp.updateMatrix()
        sixMarks.setMatrixAt(i, tmp.matrix)
      }
      sixMarks.instanceMatrix.needsUpdate = true

      composer.render(dt)

      telemetry.fps += (1 / Math.max(raw, 1e-3) - telemetry.fps) * 0.05
      telemetry.frame++
      telemetry.cam.x = camera.position.x
      telemetry.cam.y = camera.position.y
      telemetry.cam.z = camera.position.z
      telemetry.landmark = ci === 0 && sl ? SEALED_NAME : L.name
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
      glyphs.map.dispose()
      glyphs.emissive.dispose()
      env.dispose()
      pmrem.dispose()
      composer.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 -z-10 block size-full" />
}
