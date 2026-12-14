import * as THREE from 'three'

const SIZE = 1024

function drawGlyphs(ctx: CanvasRenderingContext2D, stroke: string, glow: boolean) {
  const c = SIZE / 2
  ctx.save()
  ctx.strokeStyle = stroke
  ctx.lineCap = 'round'

  const line = (w: number, a: number) => {
    ctx.lineWidth = w
    ctx.globalAlpha = a
  }

  line(6, glow ? 0.9 : 1)
  ctx.strokeRect(40, 40, SIZE - 80, SIZE - 80)
  line(2, glow ? 0.5 : 0.8)
  ctx.strokeRect(78, 78, SIZE - 156, SIZE - 156)

  line(2, glow ? 0.55 : 0.9)
  for (let i = 0; i < 48; i++) {
    const t = 110 + (i / 47) * (SIZE - 220)
    const len = i % 6 === 0 ? 26 : 12
    ctx.beginPath()
    ctx.moveTo(t, 78)
    ctx.lineTo(t, 78 + len)
    ctx.moveTo(t, SIZE - 78)
    ctx.lineTo(t, SIZE - 78 - len)
    ctx.moveTo(78, t)
    ctx.lineTo(78 + len, t)
    ctx.moveTo(SIZE - 78, t)
    ctx.lineTo(SIZE - 78 - len, t)
    ctx.stroke()
  }

  const rings = [330, 250, 168, 64]
  rings.forEach((r, i) => {
    line(i === 0 ? 5 : 2.5, glow ? (i === 3 ? 1 : 0.7) : 1)
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.stroke()
  })

  line(2, glow ? 0.6 : 0.9)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    const r0 = i % 2 === 0 ? 250 : 290
    ctx.beginPath()
    ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0)
    ctx.lineTo(c + Math.cos(a) * 330, c + Math.sin(a) * 330)
    ctx.stroke()
  }

  line(3, glow ? 0.8 : 1)
  ctx.beginPath()
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    const x = c + Math.cos(a) * 168
    const y = c + Math.sin(a) * 168
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.stroke()

  line(2, glow ? 0.5 : 0.85)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(c + Math.cos(a) * 64, c + Math.sin(a) * 64)
    ctx.lineTo(c + Math.cos(a) * 168, c + Math.sin(a) * 168)
    ctx.stroke()
  }

  line(2, glow ? 0.45 : 0.8)
  const corners: [number, number][] = [
    [150, 150],
    [SIZE - 150, 150],
    [150, SIZE - 150],
    [SIZE - 150, SIZE - 150],
  ]
  corners.forEach(([x, y]) => {
    ctx.beginPath()
    ctx.arc(x, y, 28, 0, Math.PI * 2)
    ctx.moveTo(x - 44, y)
    ctx.lineTo(x + 44, y)
    ctx.moveTo(x, y - 44)
    ctx.lineTo(x, y + 44)
    ctx.stroke()
  })

  if (glow) {
    ctx.globalAlpha = 1
    ctx.fillStyle = stroke
    ctx.beginPath()
    ctx.arc(c, c, 14, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function createGlyphTextures() {
  const base = document.createElement('canvas')
  base.width = base.height = SIZE
  const b = base.getContext('2d')!
  const grad = b.createLinearGradient(0, 0, SIZE, SIZE)
  grad.addColorStop(0, '#16243a')
  grad.addColorStop(0.5, '#0b1526')
  grad.addColorStop(1, '#070d19')
  b.fillStyle = grad
  b.fillRect(0, 0, SIZE, SIZE)
  for (let i = 0; i < 14000; i++) {
    b.fillStyle = `rgba(${150 + Math.random() * 80},${180 + Math.random() * 60},255,${Math.random() * 0.05})`
    b.fillRect(Math.random() * SIZE, Math.random() * SIZE, 2, 2)
  }
  b.translate(2, 3)
  drawGlyphs(b, '#02060d', false)
  b.setTransform(1, 0, 0, 1, 0, 0)
  drawGlyphs(b, '#3b5c86', false)

  const glow = document.createElement('canvas')
  glow.width = glow.height = SIZE
  const g = glow.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, SIZE, SIZE)
  drawGlyphs(g, '#ffffff', true)

  const map = new THREE.CanvasTexture(base)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const emissive = new THREE.CanvasTexture(glow)
  emissive.colorSpace = THREE.SRGBColorSpace
  return { map, emissive }
}

export function createDotTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.25, 'rgba(200,230,255,0.6)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
