import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

export type WorldContext = {
  aspect: number
  isMobile: boolean
}

export type World = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  duration: number
  revealAt: number
  bloom: { strength: number; radius: number; threshold: number }
  bloomAt?: (t: number) => number
  exposureAt?: (t: number) => number
  update: (t: number, dt: number, pointer: THREE.Vector2) => void
  readout?: (t: number) => string
}

export type WorldFactory = (ctx: WorldContext) => World

type Callbacks = {
  onReveal: () => void
  onComplete: () => void
  onReadout?: (text: string) => void
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const range = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const smooth = (v: number) => v * v * (3 - 2 * v)
export const easeInOutCubic = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2)
export const easeOutCubic = (v: number) => 1 - Math.pow(1 - v, 3)
export const easeInExpo = (v: number) => (v <= 0 ? 0 : Math.pow(2, 10 * v - 10))
export const easeOutBack = (v: number) => {
  const c = 1.70158
  return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2)
}

export function cssFont(variable: string, fallback: string) {
  if (typeof document === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  return value || fallback
}

export function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    mesh.geometry?.dispose()
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
    for (const m of materials) {
      for (const value of Object.values(m)) {
        if (value instanceof THREE.Texture) value.dispose()
      }
      const uniforms = (m as THREE.ShaderMaterial).uniforms
      if (uniforms) {
        for (const u of Object.values(uniforms)) if (u.value instanceof THREE.Texture) u.value.dispose()
      }
      m.dispose()
    }
  })
}

export function runWorld(canvas: HTMLCanvasElement, factory: WorldFactory, callbacks: Callbacks) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  renderer.setPixelRatio(dpr)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.outputColorSpace = THREE.SRGBColorSpace

  let width = canvas.clientWidth || window.innerWidth
  let height = canvas.clientHeight || window.innerHeight
  renderer.setSize(width, height, false)

  const world = factory({ aspect: width / height, isMobile: width < 768 })
  world.camera.aspect = width / height
  world.camera.updateProjectionMatrix()

  const composer = new EffectComposer(renderer)
  composer.setPixelRatio(dpr)
  composer.setSize(width, height)
  composer.addPass(new RenderPass(world.scene, world.camera))
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    world.bloom.strength,
    world.bloom.radius,
    world.bloom.threshold,
  )
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  const pointer = new THREE.Vector2()
  const onPointer = (e: PointerEvent) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
  }
  const onResize = () => {
    width = canvas.clientWidth || window.innerWidth
    height = canvas.clientHeight || window.innerHeight
    renderer.setSize(width, height, false)
    composer.setSize(width, height)
    world.camera.aspect = width / height
    world.camera.updateProjectionMatrix()
  }
  window.addEventListener('pointermove', onPointer)
  window.addEventListener('resize', onResize)

  const start = performance.now()
  let last = start
  let raf = 0
  let revealed = false
  let completed = false
  let lastReadout = ''

  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    // Wall-clock time keeps every world the same length on slow and fast devices.
    const t = (now - start) / 1000
    world.update(Math.min(t, world.duration), dt, pointer)
    if (world.bloomAt) bloom.strength = world.bloomAt(t)
    if (world.exposureAt) renderer.toneMappingExposure = world.exposureAt(t)
    composer.render()

    if (callbacks.onReadout && world.readout) {
      const text = world.readout(t)
      if (text !== lastReadout) {
        lastReadout = text
        callbacks.onReadout(text)
      }
    }
    if (!revealed && t >= world.revealAt) {
      revealed = true
      callbacks.onReveal()
    }
    if (!completed && t >= world.duration) {
      completed = true
      callbacks.onComplete()
      return
    }
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)

  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('resize', onResize)
    disposeScene(world.scene)
    composer.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
