import * as THREE from 'three'
import {
  canvasTexture,
  cssFont,
  easeInExpo,
  easeInOutCubic,
  easeOutCubic,
  range,
  smooth,
  type WorldFactory,
} from './runtime'

const W = 2.4
const H = 3.2
const BLOCK_DEPTH = 0.42
const COVER_T = 0.06
const FRONT_Z = BLOCK_DEPTH / 2

function coverTexture(serif: string, mono: string) {
  return canvasTexture(768, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 768, 1024)
    g.addColorStop(0, '#0d1d36')
    g.addColorStop(1, '#050b17')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 1024)
    c.strokeStyle = 'rgba(190,215,240,0.55)'
    c.lineWidth = 3
    c.strokeRect(40, 40, 688, 944)
    c.lineWidth = 1
    c.strokeRect(58, 58, 652, 908)
    c.save()
    c.translate(384, 430)
    for (let r = 0; r < 4; r++) {
      c.beginPath()
      c.arc(0, 0, 70 + r * 38, 0, Math.PI * 2)
      c.stroke()
    }
    c.rotate(Math.PI / 4)
    c.strokeRect(-60, -60, 120, 120)
    c.rotate(-Math.PI / 4)
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2
      c.beginPath()
      c.moveTo(Math.cos(a) * 184, Math.sin(a) * 184)
      c.lineTo(Math.cos(a) * (i % 4 === 0 ? 210 : 196), Math.sin(a) * (i % 4 === 0 ? 210 : 196))
      c.stroke()
    }
    c.restore()
    c.fillStyle = '#cfe0f2'
    c.textAlign = 'center'
    c.font = `500 72px ${serif}`
    c.fillText('The Archive', 384, 780)
    c.font = `400 20px ${mono}`
    c.fillStyle = 'rgba(160,190,220,0.8)'
    c.fillText('N A I Y Y A . O S   ·   V O L .  0 4', 384, 830)
  })
}

function pageTexture(serif: string, mono: string, heading: boolean) {
  return canvasTexture(768, 1024, (c) => {
    c.fillStyle = '#e8eef6'
    c.fillRect(0, 0, 768, 1024)
    c.fillStyle = 'rgba(20,40,70,0.08)'
    for (let y = 0; y < 1024; y += 4) c.fillRect(0, y, 768, 1)
    c.fillStyle = '#16283f'
    c.textAlign = 'left'
    if (heading) {
      c.font = `400 22px ${mono}`
      c.fillText('CHAMBER 04 — THE WRITTEN RECORD', 80, 140)
      c.font = `500 110px ${serif}`
      c.fillText('Archive', 76, 280)
    }
    c.font = `400 26px ${serif}`
    c.fillStyle = 'rgba(22,40,63,0.55)'
    const start = heading ? 380 : 120
    for (let y = start; y < 930; y += 38) {
      const w = 420 + ((y * 37) % 190)
      c.fillRect(80, y, w, 3)
    }
  })
}

function wingTexture() {
  return canvasTexture(256, 256, (c) => {
    const draw = (path: () => void, fill: string | CanvasGradient) => {
      c.beginPath()
      path()
      c.fillStyle = fill
      c.fill()
    }
    const g = c.createRadialGradient(20, 128, 10, 60, 128, 240)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.35, 'rgba(160,215,255,0.95)')
    g.addColorStop(1, 'rgba(40,110,200,0.15)')
    draw(() => {
      c.moveTo(8, 128)
      c.bezierCurveTo(60, 10, 230, -10, 246, 70)
      c.bezierCurveTo(250, 110, 170, 126, 8, 128)
    }, g)
    draw(() => {
      c.moveTo(8, 132)
      c.bezierCurveTo(120, 140, 210, 170, 190, 220)
      c.bezierCurveTo(160, 256, 60, 210, 8, 132)
    }, g)
    c.strokeStyle = 'rgba(255,255,255,0.7)'
    c.lineWidth = 2
    for (const [x, y] of [
      [230, 60],
      [180, 30],
      [120, 40],
      [170, 205],
      [110, 190],
    ]) {
      c.beginPath()
      c.moveTo(8, 130)
      c.quadraticCurveTo((x + 8) / 2, (y + 130) / 2 + 8, x, y)
      c.stroke()
    }
  })
}

type Butterfly = {
  body: THREE.Group
  left: THREE.Mesh
  right: THREE.Mesh
  start: THREE.Vector3
  vel: THREE.Vector3
  born: number
  freq: number
  phase: number
  wobble: number
}

export const createArchiveWorld: WorldFactory = ({ isMobile }) => {
  const serif = cssFont('--font-cormorant', 'Georgia, serif')
  const mono = cssFont('--font-jetbrains', 'monospace')

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#02060d')
  scene.fog = new THREE.FogExp2('#02060d', 0.045)

  const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 200)

  scene.add(new THREE.AmbientLight('#4a6a9a', 0.6))
  const key = new THREE.DirectionalLight('#cfe4ff', 2.2)
  key.position.set(3, 4, 6)
  scene.add(key)
  const inner = new THREE.PointLight('#8fd0ff', 0, 8, 1.6)
  inner.position.set(0, 0, FRONT_Z + 0.6)
  scene.add(inner)

  const book = new THREE.Group()
  scene.add(book)

  const leather = new THREE.MeshStandardMaterial({ color: '#0b1a30', roughness: 0.45, metalness: 0.35 })
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, COVER_T), leather)
  back.position.z = -FRONT_Z - COVER_T / 2
  book.add(back)
  const spine = new THREE.Mesh(new THREE.BoxGeometry(COVER_T, H, BLOCK_DEPTH + COVER_T * 2), leather)
  spine.position.x = -W / 2 - COVER_T / 2
  book.add(spine)

  const block = new THREE.Mesh(
    new THREE.BoxGeometry(W * 0.97, H * 0.97, BLOCK_DEPTH),
    new THREE.MeshStandardMaterial({ color: '#d4dde9', roughness: 0.9 }),
  )
  book.add(block)

  const glowPage = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.97, H * 0.97),
    new THREE.MeshBasicMaterial({ map: pageTexture(serif, mono, true), toneMapped: true }),
  )
  glowPage.position.z = FRONT_Z + 0.002
  book.add(glowPage)

  const coverHinge = new THREE.Group()
  coverHinge.position.set(-W / 2, 0, FRONT_Z + COVER_T / 2)
  book.add(coverHinge)
  const coverMats = [leather, leather, leather, leather, new THREE.MeshStandardMaterial({
    map: coverTexture(serif, mono),
    roughness: 0.4,
    metalness: 0.3,
    emissive: new THREE.Color('#6cc4ff'),
    emissiveIntensity: 0,
  }), new THREE.MeshStandardMaterial({ color: '#c9d4e2', roughness: 0.9 })]
  const cover = new THREE.Mesh(new THREE.BoxGeometry(W, H, COVER_T), coverMats)
  cover.position.x = W / 2
  coverHinge.add(cover)
  const coverFace = coverMats[4] as THREE.MeshStandardMaterial

  const pageMat = new THREE.MeshStandardMaterial({ map: pageTexture(serif, mono, false), side: THREE.DoubleSide, roughness: 0.9 })
  const flipping: THREE.Group[] = []
  for (let i = 0; i < 5; i++) {
    const hinge = new THREE.Group()
    hinge.position.set(-W / 2 + 0.02, 0, FRONT_Z + 0.004 + i * 0.002)
    const page = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, H * 0.96), pageMat)
    page.position.x = (W * 0.96) / 2
    hinge.add(page)
    book.add(hinge)
    flipping.push(hinge)
  }

  const dust = new THREE.BufferGeometry()
  const dustCount = 500
  const dustPos = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 18
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 12
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2
  }
  dust.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  scene.add(
    new THREE.Points(
      dust,
      new THREE.PointsMaterial({ color: '#8fb8e0', size: 0.025, transparent: true, opacity: 0.7, depthWrite: false }),
    ),
  )

  const wingTex = wingTexture()
  const wingGeo = new THREE.PlaneGeometry(0.34, 0.34)
  wingGeo.translate(0.17, 0, 0)
  wingGeo.rotateX(-Math.PI / 2)
  const palette = ['#bfe6ff', '#6cc4ff', '#e6eef8', '#3f8fe0']
  const butterflies: Butterfly[] = []
  const count = isMobile ? 46 : 84
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: wingTex,
      color: palette[i % palette.length],
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const body = new THREE.Group()
    const right = new THREE.Mesh(wingGeo, mat)
    const left = new THREE.Mesh(wingGeo, mat)
    left.scale.x = -1
    body.add(left, right)
    const s = 0.55 + Math.random() * 0.75
    body.scale.setScalar(s)
    body.visible = false
    scene.add(body)
    butterflies.push({
      body,
      left,
      right,
      start: new THREE.Vector3((Math.random() - 0.5) * W * 0.7, (Math.random() - 0.5) * H * 0.6, FRONT_Z + 0.05),
      vel: new THREE.Vector3((Math.random() - 0.5) * 3.2, 0.6 + Math.random() * 1.8, 1.2 + Math.random() * 2.4),
      born: 2.25 + Math.random() * 1.9,
      freq: 14 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
      wobble: 0.6 + Math.random() * 1.2,
    })
  }

  const tmp = new THREE.Vector3()
  const next = new THREE.Vector3()
  const pathAt = (b: Butterfly, age: number, out: THREE.Vector3) => {
    out.copy(b.start).addScaledVector(b.vel, age)
    out.x += Math.sin(age * 1.7 + b.phase) * b.wobble * 0.6
    out.y += Math.sin(age * 2.3 + b.phase * 1.3) * 0.35 + age * age * 0.18
    out.z += Math.cos(age * 1.3 + b.phase) * b.wobble * 0.4
    return out
  }

  const camTarget = new THREE.Vector3()
  const duration = 7.4
  const revealAt = 6.3

  return {
    scene,
    camera,
    duration,
    revealAt,
    bloom: { strength: 0.9, radius: 0.7, threshold: 0.55 },
    bloomAt: (t) => 0.9 + range(t, 1.4, 2.4) * 0.6 + easeInExpo(range(t, 5.2, 6.4)) * 2.4,
    exposureAt: (t) => 1 + easeInExpo(range(t, 5.4, 6.4)) * 2.2,
    update(t, _dt, pointer) {
      const enter = easeOutCubic(range(t, 0, 1.6))
      book.position.y = (1 - enter) * 3.4 + Math.sin(t * 1.2) * 0.05
      book.rotation.y = (1 - enter) * -0.9 + Math.sin(t * 0.6) * 0.04 + pointer.x * 0.05
      book.rotation.x = (1 - enter) * 0.4 + pointer.y * -0.04

      const open = easeInOutCubic(range(t, 1.3, 2.6))
      coverHinge.rotation.y = -open * Math.PI * 0.94
      coverFace.emissiveIntensity = Math.sin(range(t, 0.6, 1.5) * Math.PI) * 0.35
      inner.intensity = smooth(range(t, 1.5, 2.6)) * 9 + range(t, 5, 6.2) * 20

      flipping.forEach((hinge, i) => {
        const p = easeInOutCubic(range(t, 2.9 + i * 0.28, 3.7 + i * 0.28))
        hinge.rotation.y = -p * Math.PI * (0.9 - i * 0.012)
        hinge.children[0].rotation.y = Math.sin(p * Math.PI) * 0.35
      })

      for (const b of butterflies) {
        const age = t - b.born
        if (age < 0) {
          b.body.visible = false
          continue
        }
        b.body.visible = true
        pathAt(b, age, tmp)
        pathAt(b, age + 0.05, next)
        b.body.position.copy(tmp)
        b.body.lookAt(next)
        const flap = Math.sin(t * b.freq + b.phase) * 1.05
        b.right.rotation.z = flap
        b.left.rotation.z = -flap
        const mat = b.right.material as THREE.MeshBasicMaterial
        mat.opacity = Math.min(1, age * 3) * (1 - range(t, 5.6, 6.6))
      }

      const dive = easeInExpo(range(t, 4.6, 6.3))
      const orbit = 1 - smooth(range(t, 3.6, 5))
      camera.position.set(
        Math.sin(t * 0.25) * 1.2 * orbit + pointer.x * 0.2,
        0.4 * orbit + pointer.y * 0.15,
        THREE.MathUtils.lerp(8.6, FRONT_Z + 0.25, dive) - (1 - enter) * -1.5,
      )
      camTarget.set(0.25 * dive, 0.6 * dive, 0)
      camera.lookAt(camTarget)
    },
    readout: (t) => {
      if (t < 1.3) return 'LOCATING VOLUME 04 ...'
      if (t < 2.4) return 'UNSEALING COVER // ARCHIVE.BIN'
      if (t < 4.4) return `RELEASING ${Math.min(count, Math.round(range(t, 2.25, 4.2) * count))} FRAGMENTS OF THOUGHT`
      return 'OPENING THE WRITTEN RECORD'
    },
  }
}
