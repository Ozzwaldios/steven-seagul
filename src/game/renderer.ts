import type { GameState, PlayerState, Role } from '../../shared/types'
import { HIT_RADIUS, SEAGUL_RADIUS, STEVEN_RADIUS } from '../../shared/constants'
import { beachShadowY, beachZone, horizonY, skyZone } from '../../shared/layout'
import type { EffectSystem } from './effects'
import { drawSeagul, drawSteven } from './characters'
import { drawSeasideTown } from './townscape'
import { diveLandingPoint } from '../../shared/physics'

export class ArenaRenderer {
  readonly canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private dpr = 1

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('No 2d context')
    this.ctx = ctx
    this.resize()
    window.addEventListener('resize', () => this.resize())
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = this.canvas.getBoundingClientRect()
    this.canvas.width = rect.width * this.dpr
    this.canvas.height = rect.height * this.dpr
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
  }

  draw(state: GameState, selfId: string, selfRole: Role, effects?: EffectSystem | null) {
    const { ctx } = this
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    ctx.clearRect(0, 0, w, h)

    const self = state.players.find((p) => p.id === selfId)
    const camY =
      selfRole === 'steven'
        ? beachZone(state.arenaH).center
        : self?.phase === 'dive'
          ? (self.y + beachZone(state.arenaH).center) / 2
          : skyZone(state.arenaH).center
    const cam = self ? { x: self.x, y: camY } : { x: state.arenaW / 2, y: camY }

    const scale = Math.min(w / state.arenaW, h / state.arenaH) * 0.94
    const ox = w / 2 - cam.x * scale
    const oy = h / 2 - cam.y * scale

    ctx.save()
    ctx.translate(ox, oy)
    ctx.scale(scale, scale)

    this.drawArena(state.arenaW, state.arenaH)

    const stevens = state.players.filter((p) => p.role === 'steven')
    const seaguls = state.players.filter((p) => p.role === 'seagul')

    for (const g of seaguls) {
      if (g.phase === 'dive' || g.phase === 'cruise') {
        this.drawSeagulShadow(g, state.arenaH)
      }
    }
    for (const s of stevens) this.drawStevenShadow(s, state.arenaH)

    for (const g of seaguls) {
      if (g.phase === 'dive') this.drawDiveLine(g, state.arenaH)
    }

    for (const s of stevens) this.drawPlayer(s, s.id === selfId, selfRole)
    for (const g of seaguls) this.drawPlayer(g, g.id === selfId, selfRole)

    ctx.restore()

    effects?.draw(ctx)
    this.drawZoneLabels(w, h, state.arenaH, selfRole)
    this.drawMinimap(state, selfId, w, h)
    this.drawPopulation(state, w, h)
  }

  private drawArena(aw: number, ah: number) {
    const { ctx } = this
    const line = horizonY(ah)
    const beach = beachZone(ah)

    const skyGrad = ctx.createLinearGradient(0, 0, 0, line)
    skyGrad.addColorStop(0, '#74c0fc')
    skyGrad.addColorStop(0.55, '#a5d8ff')
    skyGrad.addColorStop(1, '#d0ebff')
    ctx.fillStyle = skyGrad
    ctx.fillRect(0, 0, aw, line + 8)

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    for (let i = 0; i < 6; i++) {
      const cx = (aw / 6) * i + 40
      const cy = 50 + (i % 3) * 35
      ctx.beginPath()
      ctx.ellipse(cx, cy, 48 + i * 6, 18, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    const sandGrad = ctx.createLinearGradient(0, beach.yMin, 0, ah)
    sandGrad.addColorStop(0, '#ffe066')
    sandGrad.addColorStop(0.35, '#f9e076')
    sandGrad.addColorStop(1, '#e8b923')
    ctx.fillStyle = sandGrad
    ctx.fillRect(0, beach.yMin - 4, aw, ah - beach.yMin + 4)

    drawSeasideTown(ctx, aw, ah)

    ctx.strokeStyle = '#1a1a2e'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(0, line)
    for (let x = 0; x <= aw; x += 40) {
      ctx.lineTo(x, line + Math.sin(x * 0.04) * 6)
    }
    ctx.stroke()

    ctx.fillStyle = 'rgba(26,26,46,0.08)'
    ctx.font = '600 14px Outfit'
    ctx.textAlign = 'left'
    ctx.fillText('SKY — Seaguls', 16, 36)
    ctx.fillText('BEACH — Stevens 🍦', 16, beach.yMin + 28)

    ctx.strokeStyle = 'rgba(26,26,46,0.12)'
    ctx.lineWidth = 2
    const step = 80
    for (let x = step; x < aw; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, beach.yMin)
      ctx.lineTo(x, ah)
      ctx.stroke()
    }
  }

  private drawStevenShadow(p: PlayerState, arenaH: number) {
    const { ctx } = this
    const y = beachShadowY(arenaH)
    ctx.fillStyle = 'rgba(26,26,46,0.15)'
    ctx.beginPath()
    ctx.ellipse(p.x, y + 8, STEVEN_RADIUS * 0.95, 8, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawSeagulShadow(p: PlayerState, arenaH: number) {
    const { ctx } = this
    const y = beachShadowY(arenaH)
    const land = p.phase === 'dive' ? diveLandingPoint(p, arenaH) : { x: p.x, y }
    const spread = p.phase === 'dive' ? 0.95 : 0.35
    const rx = SEAGUL_RADIUS * (0.5 + spread * 0.9)
    const alpha = 0.08 + spread * 0.22
    ctx.fillStyle = `rgba(26,26,46,${alpha})`
    ctx.beginPath()
    ctx.ellipse(land.x, y + 6, rx, 6 + spread * 4, 0, 0, Math.PI * 2)
    ctx.fill()
    if (p.phase === 'dive') {
      ctx.strokeStyle = 'rgba(253,126,20,0.5)'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 6])
      ctx.beginPath()
      ctx.ellipse(land.x, y + 6, HIT_RADIUS, HIT_RADIUS * 0.35, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }

  private drawDiveLine(g: PlayerState, arenaH: number) {
    const { ctx } = this
    const land = diveLandingPoint(g, arenaH)
    ctx.save()
    ctx.strokeStyle = 'rgba(253,126,20,0.45)'
    ctx.lineWidth = 3
    ctx.setLineDash([10, 8])
    ctx.beginPath()
    ctx.moveTo(g.x, g.y)
    ctx.lineTo(land.x, land.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = 'rgba(255,212,59,0.3)'
    ctx.beginPath()
    ctx.arc(land.x, land.y, HIT_RADIUS * 0.85, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  private drawPlayer(p: PlayerState, isSelf: boolean, selfRole: Role) {
    const { ctx } = this
    const r = p.role === 'steven' ? STEVEN_RADIUS : SEAGUL_RADIUS
    const depth = p.role === 'seagul' ? 0.88 + (p.y / 400) * 0.12 : 1

    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.scale(depth, depth)
    if (p.role === 'steven') {
      ctx.scale(p.angle === Math.PI ? -1 : 1, 1)
      drawSteven(ctx, p, r)
    } else {
      const rot = p.phase === 'dive' ? p.angle : p.angle
      ctx.rotate(rot)
      drawSeagul(ctx, p, r)
      if (p.phase === 'crashed') {
        ctx.rotate(-rot)
        ctx.font = 'bold 13px Bangers, cursive'
        ctx.fillStyle = '#c92a2a'
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 3
        ctx.textAlign = 'center'
        ctx.strokeText('SPLAT!', 0, r + 22)
        ctx.fillText('SPLAT!', 0, r + 22)
      }
    }
    ctx.restore()

    if (isSelf) {
      ctx.strokeStyle = '#1a1a2e'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 4])
      ctx.beginPath()
      ctx.arc(p.x, p.y, (r + 12) * depth, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }

    ctx.font = '600 11px Outfit'
    ctx.fillStyle = '#1a1a2e'
    ctx.textAlign = 'center'
    const name = p.bot ? `${p.name} (bot)` : p.name.slice(0, 10)
    const labelY = p.role === 'steven' ? -r * 2.15 : -r * 1.9
    ctx.fillText(isSelf ? 'YOU' : name, p.x, p.y + labelY * depth)
    if (!isSelf && p.role === 'steven' && selfRole === 'seagul') {
      ctx.fillStyle = '#e8590c'
      ctx.fillText('🍦', p.x, p.y - r * 2.5)
    }
  }

  private drawZoneLabels(screenW: number, screenH: number, arenaH: number, role: Role) {
    const { ctx } = this
    ctx.font = '600 11px Outfit'
    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(26,26,46,0.5)'
    const hint =
      role === 'steven'
        ? 'You\'re on the beach — dodge dives!'
        : 'Aim with the stick, release to dive at an angle'
    ctx.fillText(hint, screenW - 12, screenH - 28)
  }

  private drawPopulation(state: GameState, _screenW: number, screenH: number) {
    const stevens = state.players.filter((p) => p.role === 'steven').length
    const seaguls = state.players.filter((p) => p.role === 'seagul').length
    const { ctx } = this
    ctx.font = '600 12px Outfit'
    ctx.fillStyle = 'rgba(26,26,46,0.75)'
    ctx.textAlign = 'left'
    ctx.fillText(`${stevens} Steven · ${seaguls} Seagul`, 12, screenH - 12)
  }

  private drawMinimap(state: GameState, selfId: string, w: number, h: number) {
    const { ctx } = this
    const mw = 110
    const mh = (state.arenaH / state.arenaW) * mw
    const mx = w - mw - 12
    const my = 12
    const line = horizonY(state.arenaH)

    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    ctx.strokeStyle = '#1a1a2e'
    ctx.lineWidth = 2
    ctx.fillRect(mx, my, mw, mh)
    ctx.strokeRect(mx, my, mw, mh)

    ctx.fillStyle = '#a5d8ff'
    ctx.fillRect(mx, my, mw, (line / state.arenaH) * mh)
    ctx.fillStyle = '#f9e076'
    ctx.fillRect(mx, my + (line / state.arenaH) * mh, mw, mh - (line / state.arenaH) * mh)

    const sx = mw / state.arenaW
    const sy = mh / state.arenaH
    for (const p of state.players) {
      ctx.fillStyle = p.role === 'steven' ? p.color : '#495057'
      ctx.beginPath()
      ctx.arc(mx + p.x * sx, my + p.y * sy, p.id === selfId ? 5 : 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
