'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const STATIONS: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [0, 1, 12], look: [0, 0.5, 0] },
  { pos: [-9, 2, 4], look: [-14, 1, -8] },
  { pos: [9, 3, 2], look: [14, 1.5, -10] },
  { pos: [-4, 6, -12], look: [-8, 2, -24] },
  { pos: [5, 0.5, -16], look: [10, 0.5, -28] },
  { pos: [0, 14, 26], look: [0, 0, -14] },
]

export function RealmBackdrop({ chamber }: { chamber: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const chamberRef = useRef(chamber)
  chamberRef.current = chamber

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#03070f')
    scene.fog = new THREE.FogExp2('#03070f', 0.035)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 140)
    const camPos = new THREE.Vector3(...STATIONS[0].pos)
    const camLook = new THREE.Vector3(...STATIONS[0].look)
    camera.position.copy(camPos)

    const mat = new THREE.MeshPhysicalMaterial({
      color: '#10223d',
      emissive: new THREE.Color('#0d2f5e'),
      emissiveIntensity: 0.22,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1,
      envMapIntensity: 1.2,
      flatShading: true,
    })
    const COUNT = 140
    const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), mat, COUNT)
    const tmp = new THREE.Object3D()
    for (let i = 0; i < COUNT; i++) {
      const x = (Math.random() - 0.5) * 70
      const z = Math.random() * -60 + 14
      const h = 1 + Math.random() * 7
      const w = 0.2 + Math.random() * 0.6
      tmp.position.set(x, -3 + h * 0.45, z)
      tmp.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * Math.PI, (Math.random() - 0.5) * 0.3)
      tmp.scale.set(w, h, w)
      tmp.updateMatrix()
      mesh.setMatrixAt(i, tmp.matrix)
    }
    scene.add(mesh)

    const P = 1400
    const pos = new Float32Array(P * 3)
    for (let i = 0; i < P; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 80
      pos[i * 3 + 1] = Math.random() * 24 - 4
      pos[i * 3 + 2] = Math.random() * -70 + 20
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const points = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ size: 0.06, color: '#9cc8ff', transparent: true, opacity: 0.6, depthWrite: false }),
    )
    scene.add(points)

    const grid = new THREE.GridHelper(160, 120, '#1d3a63', '#0c1a30')
    grid.position.y = -3
    ;(grid.material as THREE.Material).transparent = true
    ;(grid.material as THREE.Material).opacity = 0.35
    scene.add(grid)

    scene.add(new THREE.AmbientLight('#1b2c4a', 0.5))
    const light = new THREE.PointLight('#6cc4ff', 50, 40, 1.5)
    scene.add(light)

    const fit = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false)
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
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
    const target = new THREE.Vector3()
    const look = new THREE.Vector3()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (document.hidden) return
      const now = performance.now()
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = STATIONS[chamberRef.current] ?? STATIONS[0]
      const k = 1 - Math.exp(-1.6 * dt)
      target.set(...s.pos)
      look.set(...s.look)
      camPos.lerp(target, k)
      camLook.lerp(look, k)
      camera.position.set(camPos.x + pointer.x * 0.6, camPos.y - pointer.y * 0.3, camPos.z)
      camera.lookAt(camLook)
      light.position.set(camPos.x, camPos.y + 2, camPos.z - 6)
      points.rotation.y += dt * 0.004
      mat.emissiveIntensity = 0.22 + Math.sin(now * 0.0008) * 0.06
      renderer.render(scene, camera)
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
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 -z-10 block size-full" />
}
