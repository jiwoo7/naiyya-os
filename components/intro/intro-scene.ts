import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createDotTexture, createGlyphTextures } from './glyph-texture'
import { createShardField } from './shards'
import {
  createEyeMaterial,
  createFloorMaterial,
  createShaftMaterial,
  createShellMaterial,
} from './shaders'

export const T = {
  cube: 2.4,
  fall: 6.0,
  impact: 6.9,
  realm: 7.1,
  eyes: 9.4,
  recognition: 14.0,
  transition: 18.2,
  shatter: 19.6,
  end: 21.6,
} as const

export type IntroPhase =
  | 'void'
  | 'cube'
  | 'fall'
  | 'realm'
  | 'eyes'
  | 'recognition'
  | 'transition'
  | 'shatter'

export const RECOGNITION_LINES = [
  { at: T.recognition + 0.5, text: 'PRESENCE DETECTED.' },
  { at: T.recognition + 1.5, text: 'IDENTITY: NAIYYA.' },
  { at: T.recognition + 2.6, text: 'ACCESS GRANTED.' },
]

const VOID = new THREE.Color('#03070f')
const FLOOR_Y = -2.2
const CUBE_SIZE = 2.2
const FOV = 45
const FACE_END_DISTANCE = 0.55

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const range = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const smooth = (v: number) => v * v * (3 - 2 * v)
const easeOutExpo = (v: number) => (v >= 1 ? 1 : 1 - Math.pow(2, -10 * v))
const easeInExpo = (v: number) => (v <= 0 ? 0 : Math.pow(2, 10 * v - 10))
const easeInCubic = (v: number) => v * v * v
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.lerp(cur, target, 1 - Math.exp(-lambda * dt))

export function phaseAt(t: number): IntroPhase {
  if (t >= T.shatter) return 'shatter'
  if (t >= T.transition) return 'transition'
  if (t >= T.recognition) return 'recognition'
  if (t >= T.eyes) return 'eyes'
  if (t >= T.realm) return 'realm'
  if (t >= T.fall) return 'fall'
  if (t >= T.cube) return 'cube'
  return 'void'
}

type Callbacks = {
  onTime: (t: number) => void
  onReveal: () => void
  onComplete: () => void
}

export function createIntroScene(canvas: HTMLCanvasElement, cb: Callbacks) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  scene.background = VOID.clone()
  scene.fog = new THREE.FogExp2(VOID, 0.04)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.05, 120)
  camera.position.set(0, 0.6, 11)
  scene.add(camera)
  const lookTarget = new THREE.Vector3(0, 0, 0)

  scene.add(new THREE.AmbientLight('#1b2c4a', 0.35))
  const keyLight = new THREE.PointLight('#6cc4ff', 0, 18, 1.6)
  keyLight.position.set(0, 1.5, 3.5)
  scene.add(keyLight)
  const rimLight = new THREE.DirectionalLight('#c9d8ec', 0)
  rimLight.position.set(-6, 8, -4)
  scene.add(rimLight)

  const dot = createDotTexture()
  const { map: glyphMap, emissive: glyphEmissive } = createGlyphTextures()

  // ——— Scene 1: void particles + manifestation filament
  const VOID_COUNT = 1600
  const voidPos = new Float32Array(VOID_COUNT * 3)
  for (let i = 0; i < VOID_COUNT; i++) {
    voidPos[i * 3] = (Math.random() - 0.5) * 44
    voidPos[i * 3 + 1] = Math.random() * 16 - 6
    voidPos[i * 3 + 2] = Math.random() * -36 + 10
  }
  const voidGeo = new THREE.BufferGeometry()
  voidGeo.setAttribute('position', new THREE.BufferAttribute(voidPos, 3))
  const voidMat = new THREE.PointsMaterial({
    size: 0.07,
    map: dot,
    color: '#9cc8ff',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const voidPoints = new THREE.Points(voidGeo, voidMat)
  scene.add(voidPoints)

  const filamentMat = createShaftMaterial()
  const filament = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9, 12, 1, true), filamentMat)
  filament.position.set(0, 1.2, 0)
  scene.add(filament)

  // ——— Scene 2: the cubic stone
  const cubeGroup = new THREE.Group()
  scene.add(cubeGroup)
  const cubeGeo = new RoundedBoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE, 4, 0.06)
  const cubeMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    map: glyphMap,
    emissive: new THREE.Color('#6cc4ff'),
    emissiveMap: glyphEmissive,
    emissiveIntensity: 0,
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.8,
  })
  const cube = new THREE.Mesh(cubeGeo, cubeMat)
  cubeGroup.add(cube)
  const edgeMat = new THREE.LineBasicMaterial({
    color: '#9fd8ff',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  })
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(CUBE_SIZE * 1.002, CUBE_SIZE * 1.002, CUBE_SIZE * 1.002)),
    edgeMat,
  )
  cube.add(edges)
  const shellMat = createShellMaterial()
  const shell = new THREE.Mesh(new THREE.BoxGeometry(CUBE_SIZE * 1.18, CUBE_SIZE * 1.18, CUBE_SIZE * 1.18), shellMat)
  cube.add(shell)

  const ghostMats: THREE.MeshBasicMaterial[] = []
  const ghosts: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const m = new THREE.MeshBasicMaterial({
      color: '#4f8fd6',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const g = new THREE.Mesh(cubeGeo, m)
    ghostMats.push(m)
    ghosts.push(g)
    scene.add(g)
  }

  // ——— Floor, shockwave, dust
  const floorMat = createFloorMaterial()
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = FLOOR_Y
  scene.add(floor)

  const ringMat = new THREE.MeshBasicMaterial({
    color: '#8fd0ff',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  })
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 96), ringMat)
  ring.rotation.x = -Math.PI / 2
  ring.position.y = FLOOR_Y + 0.02
  scene.add(ring)

  const DUST = 700
  const dustPos = new Float32Array(DUST * 3)
  const dustVel = new Float32Array(DUST * 3)
  for (let i = 0; i < DUST; i++) {
    const a = Math.random() * Math.PI * 2
    const r = 1.2 + Math.random() * 0.4
    dustPos[i * 3] = Math.cos(a) * r
    dustPos[i * 3 + 1] = FLOOR_Y + 0.05
    dustPos[i * 3 + 2] = Math.sin(a) * r
    const s = 1.5 + Math.random() * 5
    dustVel[i * 3] = Math.cos(a) * s
    dustVel[i * 3 + 1] = Math.random() * 2.6
    dustVel[i * 3 + 2] = Math.sin(a) * s
  }
  const dustStart = dustPos.slice()
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dustMat = new THREE.PointsMaterial({
    size: 0.08,
    map: dot,
    color: '#b8dcff',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  scene.add(new THREE.Points(dustGeo, dustMat))

  // ——— Scene 4: prism realm
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#132a4a',
    emissive: new THREE.Color('#123e78'),
    emissiveIntensity: 0.25,
    metalness: 0.15,
    roughness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.6,
    flatShading: true,
    transparent: true,
    opacity: 0.92,
  })
  const crystalGeo = new THREE.OctahedronGeometry(1, 0)
  const CRYSTALS = 84
  const crystals = new THREE.InstancedMesh(crystalGeo, crystalMat, CRYSTALS)
  const crystalData: { pos: THREE.Vector3; scale: THREE.Vector3; rotY: number; tilt: number; delay: number }[] = []
  for (let i = 0; i < CRYSTALS; i++) {
    let x = 0
    let z = 0
    do {
      const a = Math.random() * Math.PI * 2
      const r = 4 + Math.pow(Math.random(), 0.8) * 18
      x = Math.cos(a) * r
      z = Math.sin(a) * r - 6
    } while (z > 4 && Math.abs(x) < 6)
    const h = 1.2 + Math.random() * (Math.hypot(x, z) > 10 ? 6.5 : 3)
    const w = 0.25 + Math.random() * 0.55
    crystalData.push({
      pos: new THREE.Vector3(x, FLOOR_Y, z),
      scale: new THREE.Vector3(w, h, w * (0.7 + Math.random() * 0.6)),
      rotY: Math.random() * Math.PI,
      tilt: (Math.random() - 0.5) * 0.35,
      delay: Math.hypot(x, z + 6) * 0.06,
    })
  }
  scene.add(crystals)

  const FLOATERS = 46
  const floaters = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), crystalMat, FLOATERS)
  const floaterData = Array.from({ length: FLOATERS }, () => ({
    pos: new THREE.Vector3((Math.random() - 0.5) * 26, Math.random() * 7 - 0.5, -Math.random() * 22 + 3),
    s: 0.06 + Math.random() * 0.22,
    spin: (Math.random() - 0.5) * 0.8,
    phase: Math.random() * Math.PI * 2,
  }))
  scene.add(floaters)

  const shaftMats: THREE.ShaderMaterial[] = []
  ;[
    [-7, -9, 1.6],
    [6, -12, 2.2],
    [0.5, -16, 2.8],
    [-12, -16, 2],
    [11, -6, 1.4],
  ].forEach(([x, z, r]) => {
    const m = createShaftMaterial()
    shaftMats.push(m)
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r, 22, 24, 1, true), m)
    shaft.position.set(x, 8, z)
    shaft.rotation.z = (Math.random() - 0.5) * 0.18
    scene.add(shaft)
  })

  // ——— Scene 5: the eyes
  const eyesGroup = new THREE.Group()
  eyesGroup.position.set(0, 3.4, -15)
  scene.add(eyesGroup)
  const eyeMats = [createEyeMaterial(-1), createEyeMaterial(1)]
  const eyeGeo = new THREE.PlaneGeometry(9, 4.5)
  eyeMats.forEach((m, i) => {
    const eye = new THREE.Mesh(eyeGeo, m)
    eye.position.x = i === 0 ? -5.6 : 5.6
    eye.renderOrder = 2
    eyesGroup.add(eye)
  })
  const eyeLight = new THREE.PointLight('#4fb0ff', 0, 30, 1.4)
  eyeLight.position.set(0, 3.4, -11)
  scene.add(eyeLight)

  // ——— Composer
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.85, 0.65, 0.18)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  // ——— Shatter field (built lazily at the moment the cube face fills the screen)
  let shards: THREE.Mesh | null = null
  const buildShards = () => {
    const dist = 1
    const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * dist * 1.08
    const halfW = halfH * camera.aspect
    const faceHalfView = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * FACE_END_DISTANCE
    const uvScale = faceHalfView / (CUBE_SIZE / 2) / 1.08
    shards = createShardField(halfW, halfH, glyphMap, new THREE.Vector2(uvScale, uvScale))
    shards.position.z = -dist
    camera.add(shards)
  }

  // ——— Interaction state
  const pointer = new THREE.Vector2()
  const gaze = new THREE.Vector2()
  const onPointer = (e: PointerEvent) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  const fit = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    composer.setSize(w, h)
    bloom.resolution.set(w, h)
    const s = Math.min(1, camera.aspect / 1.5)
    eyesGroup.scale.setScalar(Math.max(0.42, s))
  }
  fit()
  window.addEventListener('resize', fit)

  let t = 0
  let last = performance.now()
  let raf = 0
  let revealed = false
  let completed = false
  let shatterMode = false
  let blinkAt = T.eyes + 4.2
  const tmpObj = new THREE.Object3D()
  const camBase = new THREE.Vector3()
  const cubeFlyFrom = new THREE.Vector3()
  let flyCaptured = false

  const blinkAmount = (time: number) => {
    const d = time - blinkAt
    if (d > 0.32) {
      if (time < T.recognition - 0.6 || (time > T.recognition + 3.4 && time < T.transition)) {
        blinkAt = time + 2.6 + Math.random() * 3
      }
      return 0
    }
    if (d < 0) return 0
    return Math.sin((d / 0.32) * Math.PI)
  }

  const frame = () => {
    raf = requestAnimationFrame(frame)
    const now = performance.now()
    const dt = Math.min(0.12, (now - last) / 1000)
    last = now
    t += dt
    cb.onTime(t)

    // Scene 1 — void
    const voidIn = smooth(range(t, 0.2, 2.6))
    voidMat.opacity = voidIn * 0.75 * (1 - range(t, T.shatter - 0.2, T.shatter))
    voidPoints.rotation.y = t * 0.008
    voidPoints.position.y = Math.sin(t * 0.25) * 0.25
    filamentMat.uniforms.uOpacity.value = smooth(range(t, 0.8, 2.2)) * (1 - smooth(range(t, T.cube, T.cube + 1.2))) * 2.4
    filamentMat.uniforms.uTime.value = t

    // Camera base path
    const dolly = smooth(range(t, 0, T.fall))
    const realmPull = smooth(range(t, T.realm, T.eyes + 2.5))
    const toTransition = smooth(range(t, T.transition - 0.2, T.transition + 0.9))
    camBase.set(
      Math.sin(t * 0.12) * 0.35 * (1 - toTransition),
      THREE.MathUtils.lerp(0.6, 1.5, realmPull),
      THREE.MathUtils.lerp(11, 8.6, dolly) + realmPull * 4.2,
    )
    lookTarget.set(0, THREE.MathUtils.lerp(0, 2.2, realmPull), THREE.MathUtils.lerp(0, -8, realmPull))
    if (toTransition > 0) {
      lookTarget.lerp(new THREE.Vector3(camBase.x, camBase.y, camBase.z - 10), toTransition)
    }
    const parallax = 1 - toTransition
    camBase.x += gaze.x * 0.25 * parallax
    camBase.y += gaze.y * 0.12 * parallax

    // Scene 2 — cube manifests
    const cubeIn = range(t, T.cube, T.cube + 2.2)
    const flicker = cubeIn < 1 ? 0.6 + 0.4 * Math.sin(t * 38) * Math.sin(t * 13) : 1
    cubeGroup.visible = t >= T.cube - 0.05 && !shatterMode
    const appear = easeOutExpo(cubeIn)
    let cubeY = 0.25 + Math.sin(t * 0.9) * 0.08
    let cubeScale = THREE.MathUtils.lerp(0.55, 1, appear)
    cubeMat.emissiveIntensity = appear * 1.25 * flicker
    edgeMat.opacity = appear * 0.55 * flicker
    shellMat.uniforms.uOpacity.value = appear * 0.55
    keyLight.intensity = appear * 22

    // Scene 3 — the fall
    const anticip = smooth(range(t, T.fall, T.fall + 0.45))
    const drop = easeInCubic(range(t, T.fall + 0.45, T.impact))
    const restY = FLOOR_Y + CUBE_SIZE / 2
    if (t >= T.fall) {
      cubeY = THREE.MathUtils.lerp(cubeY + anticip * 0.5, restY, drop)
    }
    if (t >= T.impact) {
      const since = t - T.impact
      cubeY = restY - Math.exp(-since * 9) * Math.sin(since * 30) * 0.05
      cubeScale = 1 + Math.exp(-since * 10) * 0.035
    }
    const settle = smooth(range(t, T.fall, T.impact))
    cube.rotation.x = THREE.MathUtils.lerp(0.45 + Math.sin(t * 0.3) * 0.1, 0, settle)
    cube.rotation.z = THREE.MathUtils.lerp(0.2, 0, settle)
    cube.rotation.y = t * THREE.MathUtils.lerp(0.35, 0.05, settle)

    // Motion trail during the drop
    const vel = t > T.fall + 0.45 && t < T.impact ? drop : 0
    ghosts.forEach((g, i) => {
      g.visible = vel > 0.05
      g.position.set(0, cubeY + (i + 1) * 0.28 * vel * 1.8, 0)
      g.rotation.copy(cube.rotation)
      g.scale.setScalar(cubeScale * (1 - i * 0.02))
      ghostMats[i].opacity = vel * (0.22 - i * 0.045)
    })

    // Impact effects
    const since = t - T.impact
    let shake = 0
    if (since > 0) {
      shake = Math.exp(-since * 5.5) * 0.22
      floorMat.uniforms.uWave.value = since * 11
      floorMat.uniforms.uWaveStrength.value = Math.exp(-since * 1.1)
      const rs = 1 + since * 16
      ring.scale.set(rs, rs, rs)
      ringMat.opacity = Math.exp(-since * 2.2) * 0.9
      dustMat.opacity = Math.exp(-since * 0.9) * 0.9
      for (let i = 0; i < DUST; i++) {
        const k = 1 - Math.exp(-since * 2.2)
        dustPos[i * 3] = dustStart[i * 3] + dustVel[i * 3] * k * 0.6
        dustPos[i * 3 + 2] = dustStart[i * 3 + 2] + dustVel[i * 3 + 2] * k * 0.6
        dustPos[i * 3 + 1] = Math.max(FLOOR_Y + 0.02, dustStart[i * 3 + 1] + dustVel[i * 3 + 1] * since - 1.6 * since * since)
      }
      dustGeo.attributes.position.needsUpdate = since < 5
      if (since < 0.12) cubeMat.emissiveIntensity = 3
    }

    // Scene 4 — prism realm
    const realm = range(t, T.realm, T.realm + 2.6)
    floorMat.uniforms.uReveal.value = smooth(realm)
    floorMat.uniforms.uTime.value = t
    rimLight.intensity = smooth(realm) * 1.6
    for (let i = 0; i < CRYSTALS; i++) {
      const c = crystalData[i]
      const g = easeOutExpo(range(t, T.realm + c.delay, T.realm + c.delay + 1.4))
      tmpObj.position.set(c.pos.x, FLOOR_Y + c.scale.y * g * 0.55 - 0.2, c.pos.z)
      tmpObj.rotation.set(c.tilt, c.rotY, c.tilt * 0.5)
      tmpObj.scale.set(c.scale.x * Math.max(0.001, g), c.scale.y * Math.max(0.001, g), c.scale.z * Math.max(0.001, g))
      tmpObj.updateMatrix()
      crystals.setMatrixAt(i, tmpObj.matrix)
    }
    crystals.instanceMatrix.needsUpdate = true
    const floatIn = smooth(range(t, T.realm + 0.8, T.realm + 3.2))
    for (let i = 0; i < FLOATERS; i++) {
      const f = floaterData[i]
      tmpObj.position.set(f.pos.x, f.pos.y + Math.sin(t * 0.6 + f.phase) * 0.3, f.pos.z)
      tmpObj.rotation.set(t * f.spin, t * f.spin * 1.3, 0)
      tmpObj.scale.set(f.s * floatIn, f.s * 2.2 * floatIn, f.s * floatIn)
      tmpObj.updateMatrix()
      floaters.setMatrixAt(i, tmpObj.matrix)
    }
    floaters.instanceMatrix.needsUpdate = true
    shaftMats.forEach((m, i) => {
      m.uniforms.uOpacity.value = smooth(range(t, T.realm + 0.4 + i * 0.25, T.realm + 2.4 + i * 0.25)) * (1 - toTransition * 0.6)
      m.uniforms.uTime.value = t + i
    })

    // Scene 5 — the eyes
    const recog = t >= T.recognition && t < T.transition
    const target = recog ? new THREE.Vector2(0, 0) : pointer
    const lambda = recog ? 14 : 3.2
    gaze.x = damp(gaze.x, THREE.MathUtils.clamp(target.x, -1, 1), lambda, dt)
    gaze.y = damp(gaze.y, THREE.MathUtils.clamp(target.y, -1, 1), lambda, dt)
    const sacc = recog ? 0 : 1
    const saccX = Math.sin(t * 7.3) * Math.sin(t * 2.1) * 0.025 * sacc
    const saccY = Math.cos(t * 5.7) * Math.sin(t * 1.7) * 0.025 * sacc

    const eyesIn = range(t, T.eyes, T.eyes + 1.6)
    const openBase =
      smooth(range(t, T.eyes + 0.3, T.eyes + 1.6)) * 0.35 + smooth(range(t, T.eyes + 2.2, T.eyes + 3.6)) * 0.65
    const widen = recog ? smooth(range(t, T.recognition, T.recognition + 0.35)) * 0.12 : 0
    const close = smooth(range(t, T.transition, T.transition + 0.55))
    const open = Math.max(0, (openBase + widen) * (1 - blinkAmount(t)) * (1 - close))
    const pulse = Math.max(
      Math.exp(-Math.max(0, t - T.recognition) * 3) * (t >= T.recognition ? 1 : 0),
      Math.exp(-Math.max(0, t - RECOGNITION_LINES[2].at) * 2.5) * (t >= RECOGNITION_LINES[2].at ? 0.8 : 0),
    )
    const dilate = recog
      ? THREE.MathUtils.lerp(1, 0.62, smooth(range(t, T.recognition, T.recognition + 0.4)))
      : 1 + Math.sin(t * 1.3) * 0.08
    eyeMats.forEach((m) => {
      m.uniforms.uTime.value = t
      m.uniforms.uOpen.value = open
      m.uniforms.uIntensity.value = smooth(eyesIn) * (1 - close * 0.8)
      m.uniforms.uGaze.value.set(gaze.x * 0.9 + saccX, gaze.y * 0.9 + saccY)
      m.uniforms.uDilate.value = dilate
      m.uniforms.uPulse.value = pulse * 0.6
    })
    eyeLight.intensity = smooth(eyesIn) * open * 60 * (1 + pulse)
    eyesGroup.position.y = 3.4 + Math.sin(t * 0.5) * 0.06

    // Scene 6 — recognition pulse through the realm
    if (t >= T.recognition) {
      const ps = t - T.recognition
      floorMat.uniforms.uPulse.value = ps * 9
      floorMat.uniforms.uPulseStrength.value = Math.exp(-ps * 0.55) * 0.9
      if (t >= RECOGNITION_LINES[2].at) {
        const ps2 = t - RECOGNITION_LINES[2].at
        floorMat.uniforms.uWave.value = ps2 * 12
        floorMat.uniforms.uWaveStrength.value = Math.exp(-ps2 * 0.8) * 0.8
      }
    }
    crystalMat.emissiveIntensity = 0.25 + pulse * 1.4
    bloom.strength = 0.85 + pulse * 0.6

    // Scene 7 — cube returns and flies into the camera
    if (t >= T.transition) {
      const rise = easeOutExpo(range(t, T.transition + 0.2, T.transition + 0.9))
      const fly = easeInExpo(range(t, T.transition + 0.75, T.shatter))
      if (!flyCaptured) {
        cubeFlyFrom.set(0, restY, 0)
        flyCaptured = true
      }
      const risen = new THREE.Vector3(camBase.x, camBase.y - 0.1, camBase.z - 7.5)
      const pos = cubeFlyFrom.clone().lerp(risen, rise)
      const end = new THREE.Vector3(camBase.x, camBase.y, camBase.z - (FACE_END_DISTANCE + CUBE_SIZE / 2))
      pos.lerp(end, fly)
      cubeY = pos.y
      cubeGroup.position.x = pos.x
      cubeGroup.position.z = pos.z
      cube.rotation.set(
        (1 - fly) * rise * 0.6,
        THREE.MathUtils.lerp(t * 0.05 + rise * Math.PI * 1.5, Math.round((t * 0.05 + Math.PI * 1.5) / (Math.PI / 2)) * (Math.PI / 2), fly),
        0,
      )
      cubeMat.emissiveIntensity = 1.2 + fly * 1.2
      keyLight.position.set(camBase.x, camBase.y + 0.5, camBase.z - 0.3)
    }
    cubeGroup.position.y = cubeY
    cubeGroup.scale.setScalar(cubeScale)

    // Camera with shake
    camera.position.copy(camBase)
    if (shake > 0.001) {
      camera.position.x += (Math.random() - 0.5) * shake
      camera.position.y += (Math.random() - 0.5) * shake
    }
    camera.lookAt(lookTarget)

    // Shatter — the cube face becomes crystalline fragments that expose the portfolio
    if (t >= T.shatter && !shatterMode) {
      shatterMode = true
      camera.position.copy(camBase)
      camera.lookAt(camBase.x, camBase.y, camBase.z - 10)
      scene.background = null
      renderer.setClearColor(0x000000, 0)
      scene.children.forEach((child) => {
        if (child !== camera) child.visible = false
      })
      buildShards()
      if (!revealed) {
        revealed = true
        cb.onReveal()
      }
    }

    if (shatterMode && shards) {
      const p = range(t, T.shatter, T.end)
      const mat = shards.material as THREE.ShaderMaterial
      mat.uniforms.uProgress.value = 1 - Math.pow(1 - p, 2.2)
      mat.uniforms.uFlash.value = Math.exp(-(t - T.shatter) * 7) * 0.9
      renderer.render(scene, camera)
      if (p >= 1 && !completed) {
        completed = true
        cb.onComplete()
      }
      return
    }

    composer.render()
  }
  raf = requestAnimationFrame(frame)

  return {
    skip() {
      if (t < T.transition) {
        t = T.transition
        flyCaptured = false
      }
    },
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('resize', fit)
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else mat?.dispose()
      })
      ;[dot, glyphMap, glyphEmissive, envTex].forEach((tx) => tx.dispose())
      pmrem.dispose()
      composer.dispose()
      renderer.dispose()
    },
  }
}
