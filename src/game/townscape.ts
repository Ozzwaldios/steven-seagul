import { beachZone, horizonY } from '../../shared/layout'

const INK = '#1a1a2e'

/** Boardwalk, pier, shops, and beach props along the promenade. */
export function drawSeasideTown(ctx: CanvasRenderingContext2D, aw: number, ah: number) {
  const line = horizonY(ah)
  const beach = beachZone(ah)

  drawPromenadeBuildings(ctx, aw, line)
  drawPier(ctx, aw, line)
  drawBoardwalk(ctx, aw, beach.yMin)
  drawBeachProps(ctx, aw, ah, beach.yMin)
  drawDistantHills(ctx, aw, line)
}

function drawDistantHills(ctx: CanvasRenderingContext2D, aw: number, line: number) {
  ctx.fillStyle = 'rgba(116,192,252,0.35)'
  ctx.beginPath()
  ctx.moveTo(0, line - 20)
  for (let x = 0; x <= aw; x += 60) {
    ctx.lineTo(x, line - 40 - Math.sin(x * 0.008) * 25)
  }
  ctx.lineTo(aw, line)
  ctx.lineTo(0, line)
  ctx.fill()
}

function drawPromenadeBuildings(ctx: CanvasRenderingContext2D, aw: number, line: number) {
  const facades = [
    { x: 40, w: 95, h: 72, color: '#ff6b6b', trim: '#fff', sign: 'SCOOPS' },
    { x: 150, w: 88, h: 68, color: '#4dabf7', trim: '#ffe066', sign: 'ARCADE' },
    { x: 260, w: 102, h: 78, color: '#69db7c', trim: '#fff', sign: 'TACKLE' },
    { x: 380, w: 90, h: 65, color: '#ffa94d', trim: '#fff', sign: 'CAFE' },
    { x: 490, w: 110, h: 80, color: '#da77f2', trim: '#fff', sign: 'PIER SHOP' },
    { x: 620, w: 85, h: 70, color: '#63e6be', trim: '#1a1a2e', sign: 'RENTALS' },
    { x: 720, w: 98, h: 74, color: '#ff8787', trim: '#fff', sign: 'SUN HUT' },
  ]

  for (const f of facades) {
    if (f.x + f.w > aw - 120) continue
    const baseY = line - 6
    ctx.fillStyle = f.color
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.5
    ctx.fillRect(f.x, baseY - f.h, f.w, f.h)
    ctx.strokeRect(f.x, baseY - f.h, f.w, f.h)

    ctx.fillStyle = f.trim
    const winRows = 2
    const winCols = 3
    for (let row = 0; row < winRows; row++) {
      for (let col = 0; col < winCols; col++) {
        ctx.fillRect(f.x + 12 + col * 24, baseY - f.h + 14 + row * 22, 14, 16)
      }
    }

    ctx.fillStyle = '#fff9db'
    ctx.fillRect(f.x + 8, baseY - 28, f.w - 16, 22)
    ctx.strokeRect(f.x + 8, baseY - 28, f.w - 16, 22)
    ctx.font = 'bold 11px Outfit'
    ctx.fillStyle = INK
    ctx.textAlign = 'center'
    ctx.fillText(f.sign, f.x + f.w / 2, baseY - 12)

    ctx.fillStyle = '#495057'
    ctx.fillRect(f.x + f.w * 0.35, baseY - 8, f.w * 0.3, 8)
  }

  ctx.fillStyle = INK
  ctx.font = 'bold 18px Bangers, cursive'
  ctx.textAlign = 'left'
  ctx.fillText('SEASIDE PROMENADE', 24, line - 88)
}

function drawPier(ctx: CanvasRenderingContext2D, aw: number, line: number) {
  const px = aw - 200
  const py = line - 4
  ctx.fillStyle = '#8d6e63'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  for (let i = 0; i < 8; i++) {
    const x = px + i * 22
    ctx.fillRect(x, py, 18, 55)
    ctx.strokeRect(x, py, 18, 55)
  }
  ctx.fillStyle = '#6d4c41'
  ctx.fillRect(px - 10, py + 50, 190, 12)
  ctx.strokeRect(px - 10, py + 50, 190, 12)

  ctx.fillStyle = '#4dabf7'
  ctx.beginPath()
  ctx.moveTo(px + 85, py + 10)
  ctx.lineTo(px + 120, py + 45)
  ctx.lineTo(px + 50, py + 45)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = INK
  ctx.font = '600 10px Outfit'
  ctx.textAlign = 'center'
  ctx.fillText('PIER', px + 85, py + 72)
}

function drawBoardwalk(ctx: CanvasRenderingContext2D, aw: number, beachTop: number) {
  const y = beachTop - 8
  ctx.fillStyle = '#c69c6d'
  ctx.fillRect(0, y, aw, 14)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.strokeRect(0, y, aw, 14)
  ctx.strokeStyle = 'rgba(92,64,51,0.4)'
  ctx.lineWidth = 1
  for (let x = 0; x < aw; x += 28) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 14, y + 14)
    ctx.stroke()
  }

  for (let i = 0; i < 5; i++) {
    const lx = 60 + i * (aw / 5.5)
    drawLampPost(ctx, lx, y - 4)
  }
}

function drawLampPost(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y - 42)
  ctx.stroke()
  ctx.fillStyle = '#ffe066'
  ctx.beginPath()
  ctx.arc(x, y - 46, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
}

function drawBeachProps(ctx: CanvasRenderingContext2D, aw: number, ah: number, beachTop: number) {
  const umbrellas = [
    { x: 90, color: '#ff6b6b' },
    { x: 220, color: '#4dabf7' },
    { x: aw * 0.45, color: '#ffd43b' },
    { x: aw * 0.62, color: '#69db7c' },
    { x: aw - 280, color: '#da77f2' },
  ]

  for (const u of umbrellas) {
    drawUmbrella(ctx, u.x, beachTop + 55 + (u.x % 30), u.color)
  }

  ctx.fillStyle = '#228be6'
  for (let i = 0; i < 4; i++) {
    const wx = 180 + i * 140
    const wy = beachTop + 90 + Math.sin(i) * 15
    ctx.beginPath()
    ctx.moveTo(wx, wy)
    ctx.quadraticCurveTo(wx + 8, wy - 6, wx + 16, wy)
    ctx.quadraticCurveTo(wx + 8, wy + 4, wx, wy)
    ctx.fill()
  }

  drawSandcastle(ctx, aw * 0.78, beachTop + 100)
}

function drawUmbrella(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y + 36)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, 26, Math.PI, 0)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

function drawSandcastle(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#f4d03f'
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.5
  ctx.fillRect(x, y, 40, 22)
  ctx.strokeRect(x, y, 40, 22)
  ctx.fillRect(x + 8, y - 14, 24, 14)
  ctx.strokeRect(x + 8, y - 14, 24, 14)
  ctx.fillRect(x + 14, y - 26, 12, 12)
  ctx.strokeRect(x + 14, y - 26, 12, 12)
}
