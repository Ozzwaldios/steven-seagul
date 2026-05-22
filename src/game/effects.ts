export interface Burst {
  x: number
  y: number
  color: string
  life: number
  maxLife: number
  vx: number
  vy: number
  size: number
}

export class EffectSystem {
  bursts: Burst[] = []

  spawnArena(x: number, y: number, kind: 'hit' | 'crash', scale: number) {
    const count = kind === 'hit' ? 18 : 24
    const colors = kind === 'hit' ? ['#ffd43b', '#ff8787', '#fff'] : ['#868e96', '#495057', '#ffe066']
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = (kind === 'hit' ? 120 : 200) * (0.4 + Math.random())
      this.bursts.push({
        x: x * scale,
        y: y * scale,
        color: colors[i % colors.length]!,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 4 + Math.random() * 6,
      })
    }
  }

  tick(dt: number) {
    for (const b of this.bursts) {
      b.life -= dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.vx *= 0.92
      b.vy *= 0.92
    }
    this.bursts = this.bursts.filter((b) => b.life > 0)
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const b of this.bursts) {
      const t = b.life / b.maxLife
      ctx.globalAlpha = Math.min(1, t)
      ctx.fillStyle = b.color
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.size * t, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
}
