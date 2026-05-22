import type { PlayerState } from '../../shared/types'

const INK = '#1a1a2e'

/** Steven — chunky dad on the beach, cone out front like a shield */
export function drawSteven(ctx: CanvasRenderingContext2D, p: PlayerState, r: number) {
  const moving = p.active && (Math.abs(p.vx) > 8 || Math.abs(p.vy) > 8)
  const stride = moving ? Math.sin(Date.now() * 0.018 + p.x * 0.05) * 5 : 0
  const shirt = p.color
  const shorts = shade(shirt, -35)

  // Shadow on sand
  ctx.fillStyle = 'rgba(26,26,46,0.12)'
  ctx.beginPath()
  ctx.ellipse(2, r * 0.55, r * 0.9, r * 0.35, 0, 0, Math.PI * 2)
  ctx.fill()

  // Legs
  strokeLine(ctx, INK, 2.5)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-6, r * 0.15)
  ctx.lineTo(-8 - stride, r * 0.75)
  ctx.moveTo(6, r * 0.15)
  ctx.lineTo(8 + stride, r * 0.75)
  ctx.stroke()

  // Shorts
  ctx.fillStyle = shorts
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  roundRect(ctx, -r * 0.55, -2, r * 1.1, r * 0.42, 6)
  ctx.fill()
  ctx.stroke()

  // Torso / shirt
  ctx.fillStyle = shirt
  roundRect(ctx, -r * 0.5, -r * 0.95, r, r * 0.95, 8)
  ctx.fill()
  ctx.stroke()

  // Arm holding cone (front side = +x)
  ctx.strokeStyle = '#ffd8a8'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(r * 0.35, -r * 0.1)
  ctx.lineTo(r * 0.95, -r * 0.35)
  ctx.stroke()

  drawIceCream(ctx, r * 1.05, -r * 0.55)

  // Head
  ctx.fillStyle = '#ffd8a8'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(0, -r * 1.05, r * 0.52, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Hair (receding Steven cut)
  ctx.fillStyle = '#5c4033'
  ctx.beginPath()
  ctx.arc(0, -r * 1.18, r * 0.5, Math.PI * 1.05, Math.PI * 1.95)
  ctx.fill()

  // Face
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(-r * 0.18, -r * 1.02, 2.5, 0, Math.PI * 2)
  ctx.arc(r * 0.18, -r * 1.02, 2.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, -r * 0.88, r * 0.12, 0.1, Math.PI - 0.1)
  ctx.stroke()

  // Tourist sunglasses
  ctx.fillStyle = '#212529'
  ctx.fillRect(-r * 0.38, -r * 1.08, r * 0.32, r * 0.18)
  ctx.fillRect(r * 0.06, -r * 1.08, r * 0.32, r * 0.18)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(-r * 0.06, -r * 0.99)
  ctx.lineTo(r * 0.06, -r * 0.99)
  ctx.stroke()
}

function drawIceCream(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Waffle cone
  ctx.fillStyle = '#e8a838'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y + 22)
  ctx.lineTo(x - 10, y)
  ctx.lineTo(x + 10, y)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.strokeStyle = 'rgba(92,64,51,0.5)'
  ctx.lineWidth = 1
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(x - 8 + i * 4, y + 4)
    ctx.lineTo(x - 4 + i * 3, y + 18)
    ctx.stroke()
  }

  // Scoops
  const scoops = ['#ff6b9d', '#69db7c', '#ffd43b'] as const
  scoops.forEach((color, i) => {
    ctx.fillStyle = color
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y - 8 - i * 14, 11 - i * 1.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  })

  // Cherry
  ctx.fillStyle = '#e03131'
  ctx.beginPath()
  ctx.arc(x, y - 52, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.5
  ctx.stroke()
}

/** Seagul — classic beach gull, wings read at a glance */
export function drawSeagul(ctx: CanvasRenderingContext2D, p: PlayerState, r: number) {
  const diving = p.phase === 'dive'
  const crashed = p.phase === 'crashed'
  const flying = p.active && !diving && !crashed

  ctx.fillStyle = 'rgba(26,26,46,0.1)'
  ctx.beginPath()
  ctx.ellipse(0, r * 0.5, r * 1.1, r * 0.3, 0, 0, Math.PI * 2)
  ctx.fill()

  if (crashed) {
    drawCrashedSeagul(ctx, r)
    return
  }

  const wingFlap = flying ? Math.sin(Date.now() * 0.02 + p.y * 0.03) * 0.15 : 0

  // Tail
  ctx.fillStyle = '#dee2e6'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-r * 1.1, 2)
  ctx.lineTo(-r * 1.5, 8)
  ctx.lineTo(-r * 1.05, 6)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Back wing
  drawWing(ctx, -r * 0.15, -4, r, diving ? -0.9 : -1.2 - wingFlap, '#ced4da', true)

  // Body
  ctx.fillStyle = '#f8f9fa'
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 1.05, r * 0.72, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.5
  ctx.stroke()

  // Belly
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.ellipse(r * 0.1, r * 0.08, r * 0.55, r * 0.45, 0, 0, Math.PI * 2)
  ctx.fill()

  // Front wing
  drawWing(ctx, r * 0.1, -2, r, diving ? -0.5 : -0.75 - wingFlap, '#f8f9fa', false)

  // Neck + head
  ctx.fillStyle = '#f8f9fa'
  ctx.beginPath()
  ctx.ellipse(r * 0.75, -r * 0.15, r * 0.42, r * 0.38, diving ? 0.6 : 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Eye
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(r * 0.92, -r * 0.22, 3.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(r * 0.94, -r * 0.24, 1.2, 0, Math.PI * 2)
  ctx.fill()

  // Beak — orange, hungry angle when diving
  ctx.fillStyle = '#fd7e14'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  const beakLen = diving ? r * 0.95 : r * 0.7
  const beakDown = diving ? 0.35 : 0.05
  ctx.moveTo(r * 0.95, -r * 0.05)
  ctx.lineTo(r * 0.95 + beakLen, -r * 0.05 + beakLen * beakDown)
  ctx.lineTo(r * 0.88, r * 0.12)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Red dot on beak (gull lore)
  ctx.fillStyle = '#e8590c'
  ctx.beginPath()
  ctx.arc(r * 1.15, r * 0.02, 2, 0, Math.PI * 2)
  ctx.fill()

  // Legs — tucked when flying, out when diving
  if (diving) {
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-r * 0.1, r * 0.35)
    ctx.lineTo(-r * 0.15, r * 0.75)
    ctx.moveTo(r * 0.2, r * 0.35)
    ctx.lineTo(r * 0.25, r * 0.8)
    ctx.stroke()
  }
}

function drawWing(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  r: number,
  angle: number,
  fill: string,
  behind: boolean,
) {
  ctx.save()
  ctx.translate(ox, oy)
  ctx.rotate(angle)
  ctx.fillStyle = fill
  ctx.strokeStyle = INK
  ctx.lineWidth = behind ? 2 : 2.5
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(r * 0.3, -r * 1.35, r * 1.15, -r * 0.35)
  ctx.quadraticCurveTo(r * 0.55, -r * 0.15, 0, 0)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function drawCrashedSeagul(ctx: CanvasRenderingContext2D, r: number) {
  ctx.save()
  ctx.rotate(0.4)
  ctx.fillStyle = '#dee2e6'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 1.2, r * 0.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#fd7e14'
  ctx.beginPath()
  ctx.moveTo(r * 0.9, 4)
  ctx.lineTo(r * 1.3, 14)
  ctx.lineTo(r * 0.75, 8)
  ctx.closePath()
  ctx.fill()

  // Dizzy eyes
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  for (const sx of [-r * 0.35, r * 0.15]) {
    ctx.beginPath()
    ctx.arc(sx, -r * 0.15, 5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(sx - 4, -r * 0.15)
    ctx.lineTo(sx + 4, -r * 0.15)
    ctx.moveTo(sx, -r * 0.19)
    ctx.lineTo(sx, -r * 0.11)
    ctx.stroke()
  }

  // Feather puff
  ctx.fillStyle = '#fff'
  for (let i = 0; i < 5; i++) {
    const a = -0.8 + i * 0.35
    ctx.beginPath()
    ctx.ellipse(-r * 1.1 + i * 8, -r * 0.5, 4, 9, a, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rad: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad)
  ctx.lineTo(x + w, y + h - rad)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h)
  ctx.lineTo(x + rad, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad)
  ctx.lineTo(x, y + rad)
  ctx.quadraticCurveTo(x, y, x + rad, y)
  ctx.closePath()
}

function strokeLine(ctx: CanvasRenderingContext2D, color: string, width: number) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
}

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount))
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount))
  const b = Math.max(0, Math.min(255, (n & 255) + amount))
  return `rgb(${r},${g},${b})`
}
