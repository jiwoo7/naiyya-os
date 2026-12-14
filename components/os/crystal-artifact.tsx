'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { ArtifactVariant } from '@/content/projects'

function buildVariant(variant: ArtifactVariant, mat: THREE.MeshPhysicalMaterial, wire: THREE.LineBasicMaterial) {
  const group = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, pos?: [number, number, number], scale?: [number, number, number]) => {
    const mesh = new THREE.Mesh(geo, mat)
    if (pos) mesh.position.set(...pos)
    if (scale) mesh.scale.set(...scale)
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), wire))
    group.add(mesh)
    return mesh
  }

  if (variant === 'sense') {
    add(new THREE.IcosahedronGeometry(1, 0), [0, 0, 0], [0.9, 0.9, 0.9])
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.5 + i * 0.32, 0.012, 8, 128),
        new THREE.MeshBasicMaterial({ color: '#6cc4ff', transparent: true, opacity: 0.55 - i * 0.12 }),
      )
      ring.rotation.set(Math.PI / 2 + i * 0.5, i * 0.7, 0)
      group.add(ring)
    }
  } else if (variant === 'glow') {
    add(new THREE.OctahedronGeometry(1, 0), [0, 0.15, 0], [0.75, 1.5, 0.75])
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      add(new THREE.OctahedronGeometry(1, 0), [Math.cos(a) * 1.25, -0.7, Math.sin(a) * 1.25], [0.18, 0.5, 0.18])
    }
  } else if (variant === 'selene') {
    add(new THREE.DodecahedronGeometry(1, 0), [0, 0, 0], [1, 1, 1])
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.01, 8, 200),
      new THREE.MeshBasicMaterial({ color: '#c9d8ec', transparent: true, opacity: 0.6 }),
    )
    halo.rotation.x = Math.PI / 2.4
    group.add(halo)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      add(new THREE.TetrahedronGeometry(0.16, 0), [Math.cos(a) * 1.9, Math.sin(a) * 0.62, Math.sin(a) * 1.6])
    }
  } else {
    add(new THREE.BoxGeometry(1.4, 1.4, 1.4))
  }
  return group
}

type Props = {
  variant: ArtifactVariant
  className?: string
  label: string
}

export function CrystalArtifact({ variant, className, label }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = ref.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
    camera.position.set(0, 0.2, 7)

    const mat = new THREE.MeshPhysicalMaterial({
      color: '#1a3558',
      emissive: new THREE.Color('#0d3a72'),
      emissiveIntensity: 0.35,
      metalness: 0.2,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.8,
      flatShading: true,
    })
    const wire = new THREE.LineBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.6 })
    const object = buildVariant(variant, mat, wire)
    scene.add(object)
    scene.add(new THREE.AmbientLight('#2a4a7a', 0.6))
    const light = new THREE.PointLight('#6cc4ff', 30, 20)
    light.position.set(2, 2, 4)
    scene.add(light)

    const fit = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(host)

    const rot = { x: 0.3, y: 0, vx: 0, vy: 0.004 }
    let dragging = false
    let lx = 0
    let ly = 0
    const down = (e: PointerEvent) => {
      dragging = true
      lx = e.clientX
      ly = e.clientY
      host.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      rot.vy = (e.clientX - lx) * 0.004
      rot.vx = (e.clientY - ly) * 0.004
      lx = e.clientX
      ly = e.clientY
    }
    const up = () => {
      dragging = false
    }
    host.addEventListener('pointerdown', down)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerup', up)
    host.addEventListener('pointercancel', up)

    let visible = true
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(host)

    let raf = 0
    const clock = new THREE.Clock()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const t = clock.getElapsedTime()
      rot.y += rot.vy
      rot.x += rot.vx
      if (!dragging) {
        rot.vy += (0.004 - rot.vy) * 0.04
        rot.vx *= 0.92
      }
      object.rotation.set(rot.x, rot.y, 0)
      object.position.y = Math.sin(t * 0.8) * 0.08
      mat.emissiveIntensity = 0.35 + Math.sin(t * 1.4) * 0.12
      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointerdown', down)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerup', up)
      host.removeEventListener('pointercancel', up)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mm = m.material as THREE.Material | undefined
        mm?.dispose?.()
      })
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [variant])

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={`cursor-grab touch-none active:cursor-grabbing ${className ?? ''}`}
    />
  )
}
