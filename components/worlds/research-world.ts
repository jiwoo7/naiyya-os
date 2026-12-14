import * as THREE from 'three'
import {
  canvasTexture,
  cssFont,
  easeInExpo,
  easeInOutCubic,
  easeOutBack,
  range,
  smooth,
  type WorldFactory,
} from './runtime'

const FLOOR = -1.6
const TOP = 3.4
const TARGET = new THREE.Vector3(0.9, FLOOR + 0.06, 0.4)
const PAGE_W = 1.2
const PAGE_H = 1.6

function tornEdge(c: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  let s = seed
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  c.beginPath()
  c.moveTo(0, 0)
  for (let x = 0; x <= w; x += 14) c.lineTo(x, rnd() * 10)
  for (let y = 0; y <= h; y += 18) c.lineTo(w - rnd() * 34 - (y > h * 0.55 && y < h * 0.8 ? 40 : 0), y)
  for (let x = w; x >= 0; x -= 12) c.lineTo(x, h - rnd() * 26)
  c.lineTo(rnd() * 8, h)
  c.closePath()
}

function specimenTexture(serif: string, mono: string) {
  return canvasTexture(768, 1024, (c) => {
    c.save()
    tornEdge(c, 768, 1024, 7)
    c.clip()
    c.fillStyle = '#e6edf5'
    c.fillRect(0, 0, 768, 1024)
    c.fillStyle = 'rgba(30,60,100,0.07)'
    for (let y = 0; y < 1024; y += 3) c.fillRect(0, y, 768, 1)
    c.fillStyle = '#163050'
    c.font = `400 22px ${mono}`
    c.fillText('SPECIMEN 03 // FIELD NOTES', 70, 120)
    c.font = `600 92px ${serif}`
    c.fillText('Affective', 64, 250)
    c.fillText('Computing', 64, 345)
    c.strokeStyle = '#2b6cb0'
    c.lineWidth = 2
    c.beginPath()
    c.arc(384, 620, 170, 0, Math.PI * 2)
    c.moveTo(214, 620)
    c.lineTo(554, 620)
    c.moveTo(384, 450)
    c.lineTo(384, 790)
    c.stroke()
    c.fillStyle = '#2b6cb0'
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + 0.3
      const r = 60 + ((i * 53) % 100)
      c.beginPath()
      c.arc(384 + Math.cos(a) * r, 620 + Math.sin(a) * r, 8, 0, Math.PI * 2)
      c.fill()
    }
    c.font = `400 20px ${mono}`
    c.fillText('VALENCE →', 560, 612)
    c.fillText('↑ AROUSAL', 394, 444)
    c.fillStyle = 'rgba(22,48,80,0.5)'
    for (let y = 860; y < 980; y += 30) c.fillRect(70, y, 380 + ((y * 13) % 200), 3)
    c.restore()
  })
}

function scrapTexture() {
  return canvasTexture(256, 256, (c) => {
    tornEdge(c, 256, 256, 3)
    c.fillStyle = '#9fb0c6'
    c.fill()
    c.fillStyle = 'rgba(20,40,70,0.35)'
    for (let y = 40; y < 230; y += 22) c.fillRect(24, y, 120 + ((y * 7) % 90), 3)
  })
}

function makeClaw(metal: THREE.Material, glow: THREE.Material) {
  const claw = new THREE.Group()
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.32, 24), metal)
  claw.add(hub)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.018, 8, 48), glow)
  ring.rotation.x = Math.PI / 2
  ring.position.y = -0.1
  claw.add(ring)
  const prongs: { upper: THREE.Group; lower: THREE.Group }[] = []
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    const mount = new THREE.Group()
    mount.position.set(Math.cos(a) * 0.2, -0.14, Math.sin(a) * 0.2)
    mount.rotation.y = -a
    claw.add(mount)
    const upper = new THREE.Group()
    mount.add(upper)
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.08), metal)
    upperArm.position.y = -0.275
    upper.add(upperArm)
    const lower = new THREE.Group()
    lower.position.y = -0.55
    upper.add(lower)
    const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.07), metal)
    lowerArm.position.y = -0.2
    lower.add(lowerArm)
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), glow)
    tip.position.y = -0.4
    lower.add(tip)
    prongs.push({ upper, lower })
  }
  return { claw, prongs }
}

export const createResearchWorld: WorldFactory = ({ isMobile }) => {
  const serif = cssFont('--font-cormorant', 'Georgia, serif')
  const mono = cssFont('--font-jetbrains', 'monospace')

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#020810')
  scene.fog = new THREE.Fog('#020810', 6, 18)
  const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 100)

  scene.add(new THREE.HemisphereLight('#7aa6dc', '#04101e', 0.7))
  const spot = new THREE.SpotLight('#d7ebff', 60, 14, 0.5, 0.6, 1.4)
  spot.position.set(TARGET.x, TOP + 1.5, TARGET.z)
  spot.target.position.copy(TARGET)
  scene.add(spot, spot.target)
  const rim = new THREE.PointLight('#6cc4ff', 8, 10)
  rim.position.set(-3, 1, 2)
  scene.add(rim)

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ color: '#06101f', roughness: 0.35, metalness: 0.6 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = FLOOR
  scene.add(floor)
  const grid = new THREE.GridHelper(14, 28, '#1d4a7a', '#0c2440')
  grid.position.y = FLOOR + 0.002
  scene.add(grid)

  const glass = new THREE.MeshPhysicalMaterial({
    color: '#9cc8f0',
    transparent: true,
    opacity: 0.08,
    roughness: 0.05,
    metalness: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  for (const [x, z, ry] of [
    [-3.2, 0, Math.PI / 2],
    [3.2, 0, Math.PI / 2],
    [0, -2.6, 0],
  ] as const) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(6.4, TOP - FLOOR + 0.6), glass)
    pane.position.set(x, (TOP + FLOOR) / 2, z)
    pane.rotation.y = ry
    scene.add(pane)
  }

  const metal = new THREE.MeshStandardMaterial({ color: '#b9c7d8', metalness: 1, roughness: 0.22 })
  const glow = new THREE.MeshBasicMaterial({ color: '#8fd6ff' })

  const railMat = new THREE.MeshStandardMaterial({ color: '#33465f', metalness: 0.9, roughness: 0.3 })
  for (const z of [-1.8, 1.8]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 0.08), railMat)
    rail.position.set(0, TOP, z)
    scene.add(rail)
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 3.7), railMat)
  bridge.position.y = TOP
  scene.add(bridge)
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.34), metal)
  scene.add(trolley)

  const { claw, prongs } = makeClaw(metal, glow)
  scene.add(claw)
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), metal)
  scene.add(cable)

  const scrapCount = isMobile ? 120 : 220
  const scraps = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshStandardMaterial({ map: scrapTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }),
    scrapCount,
  )
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const p = new THREE.Vector3()
  const s = new THREE.Vector3()
  for (let i = 0; i < scrapCount; i++) {
    const r = Math.sqrt(Math.random()) * 2.8
    const a = Math.random() * Math.PI * 2
    p.set(Math.cos(a) * r, FLOOR + 0.01 + Math.random() * 0.05 * (3 - r), Math.sin(a) * r * 0.75)
    e.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.6, 0, Math.random() * Math.PI * 2)
    q.setFromEuler(e)
    s.setScalar(0.6 + Math.random() * 0.8)
    scraps.setMatrixAt(i, m.compose(p, q, s))
  }
  scene.add(scraps)

  const pageMat = new THREE.MeshStandardMaterial({
    map: specimenTexture(serif, mono),
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.8,
    emissive: new THREE.Color('#6cc4ff'),
    emissiveIntensity: 0.15,
  })
  const page = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, PAGE_H, 12, 16), pageMat)
  scene.add(page)
  const pageBase = (page.geometry.attributes.position.array as Float32Array).slice()

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.8, 64),
    new THREE.MeshBasicMaterial({ color: '#6cc4ff', transparent: true, opacity: 0, side: THREE.DoubleSide }),
  )
  halo.rotation.x = -Math.PI / 2
  halo.position.set(TARGET.x, FLOOR + 0.02, TARGET.z)
  scene.add(halo)

  const restQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.35))
  const hangQuat = new THREE.Quaternion()
  const faceQuat = new THREE.Quaternion()
  const front = new THREE.Vector3()
  const camLook = new THREE.Vector3()
  const startX = -1.6
  const duration = 7.6
  const revealAt = 6.5

  return {
    scene,
    camera,
    duration,
    revealAt,
    bloom: { strength: 0.85, radius: 0.6, threshold: 0.6 },
    bloomAt: (t) => 0.85 + easeInExpo(range(t, 5.4, 6.6)) * 2.6,
    exposureAt: (t) => 1 + easeInExpo(range(t, 5.6, 6.6)) * 2.4,
    update(t, _dt, pointer) {
      const travel = easeInOutCubic(range(t, 0.5, 2))
      const x = THREE.MathUtils.lerp(startX, TARGET.x, travel)
      const z = THREE.MathUtils.lerp(-0.6, TARGET.z, travel)
      const descend = easeInOutCubic(range(t, 2.1, 3.2))
      const lift = easeInOutCubic(range(t, 3.85, 4.9))
      const lowY = TARGET.y + 1.42
      const highY = TOP - 0.55
      const clawY = THREE.MathUtils.lerp(THREE.MathUtils.lerp(highY, lowY, descend), highY - 0.3, lift)

      const sway = Math.sin(t * 3.2) * 0.04 * (1 - descend + lift)
      claw.position.set(x + sway, clawY, z)
      claw.rotation.y = t * 0.4
      bridge.position.x = x
      trolley.position.set(x, TOP - 0.14, z)
      const cableLen = TOP - 0.24 - (clawY + 0.16)
      cable.scale.y = Math.max(0.01, cableLen)
      cable.position.set(x + sway * 0.5, clawY + 0.16 + cableLen / 2, z)

      const openBefore = range(t, 1.6, 2.6)
      const close = easeOutBack(range(t, 3.25, 3.75))
      const openness = Math.max(0, openBefore - close)
      for (const pr of prongs) {
        pr.upper.rotation.z = 0.12 + openness * 0.55
        pr.lower.rotation.z = -0.5 + openness * 0.25 - close * 0.25
      }

      halo.material.opacity = Math.sin(range(t, 1.2, 3.4) * Math.PI) * 0.8
      halo.scale.setScalar(1 + range(t, 1.2, 3.4) * 0.6)
      pageMat.emissiveIntensity = 0.12 + Math.sin(range(t, 1, 3.4) * Math.PI) * 0.3 + range(t, 5, 6.4) * 1.4

      const grabbed = t >= 3.6
      const fly = easeInExpo(range(t, 4.9, 6.5))
      const pos = page.geometry.attributes.position
      const arr = pos.array as Float32Array
      for (let i = 0; i < arr.length; i += 3) {
        const bx = pageBase[i]
        const by = pageBase[i + 1]
        const curl = grabbed ? (1 - fly) * 0.12 : 0.03
        arr[i + 2] = Math.sin(bx * 2.4 + t * (grabbed ? 4 : 0.6)) * curl + Math.cos(by * 2) * curl * 0.6
      }
      pos.needsUpdate = true

      if (!grabbed) {
        page.position.copy(TARGET)
        page.quaternion.copy(restQuat)
      } else {
        const swing = Math.sin((t - 3.6) * 4.2) * 0.25 * (1 - fly)
        hangQuat.setFromEuler(new THREE.Euler(swing * 0.4, claw.rotation.y * 0.3, swing))
        const hangPos = new THREE.Vector3(claw.position.x, claw.position.y - 0.95 - PAGE_H * 0.28, claw.position.z)
        const settle = smooth(range(t, 3.6, 4.2))
        const basePos = new THREE.Vector3().lerpVectors(TARGET, hangPos, settle)
        const baseQuat = restQuat.clone().slerp(hangQuat, settle)
        camera.getWorldDirection(front)
        const facePos = camera.position.clone().addScaledVector(front, 0.85)
        faceQuat.copy(camera.quaternion)
        page.position.lerpVectors(basePos, facePos, fly)
        page.quaternion.copy(baseQuat).slerp(faceQuat, fly)
      }

      const push = smooth(range(t, 4.2, 5.4))
      camera.position.set(
        THREE.MathUtils.lerp(-2.4, 0.2, smooth(range(t, 0, 4))) + pointer.x * 0.25,
        THREE.MathUtils.lerp(1.9, 1.2, push) + pointer.y * 0.15,
        THREE.MathUtils.lerp(6.2, 3.6, smooth(range(t, 0, 5))),
      )
      camLook.set(
        THREE.MathUtils.lerp(0, claw.position.x, 0.6),
        THREE.MathUtils.lerp(FLOOR + 0.6, claw.position.y - 1, 0.5 + push * 0.3),
        0,
      )
      camera.lookAt(camLook)
    },
    readout: (t) => {
      if (t < 2) return `GANTRY X ${(THREE.MathUtils.lerp(startX, TARGET.x, easeInOutCubic(range(t, 0.5, 2)))).toFixed(3)}  // SCANNING FRAGMENTS`
      if (t < 3.25) return 'TARGET LOCK: SPECIMEN 03 — AFFECTIVE COMPUTING'
      if (t < 3.85) return 'GRIP 0.84 N  // SECURED'
      if (t < 5) return 'EXTRACTING TORN PAGE ...'
      return 'DECODING FIELD NOTES'
    },
  }
}
