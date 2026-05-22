import { SEAGUL_COLORS, STEVEN_COLORS } from '../shared/constants.js'
import { beachZone, skyZone } from '../shared/layout.js'
import { beginDive } from '../shared/physics.js'
import type { PlayerState } from '../shared/types.js'

const BOT_PREFIX = 'bot-'
const MIN_PER_TEAM = 2

export function isBotId(id: string) {
  return id.startsWith(BOT_PREFIX)
}

export function syncPracticeBots(
  humans: PlayerState[],
  bots: Map<string, PlayerState>,
  arenaW: number,
  arenaH: number,
): PlayerState[] {
  if (humans.length === 0) {
    bots.clear()
    return []
  }

  const hSteven = humans.filter((p) => p.role === 'steven').length
  const hSeagul = humans.filter((p) => p.role === 'seagul').length
  const needSteven = Math.max(0, MIN_PER_TEAM - hSteven)
  const needSeagul = Math.max(0, MIN_PER_TEAM - hSeagul)

  const stevenBots = [...bots.entries()].filter(([, b]) => b.role === 'steven')
  const seagulBots = [...bots.entries()].filter(([, b]) => b.role === 'seagul')

  while (stevenBots.length > needSteven) {
    const [id] = stevenBots.pop()!
    bots.delete(id)
  }
  while (seagulBots.length > needSeagul) {
    const [id] = seagulBots.pop()!
    bots.delete(id)
  }

  while ([...bots.values()].filter((b) => b.role === 'steven').length < needSteven) {
    const i = [...bots.values()].filter((b) => b.role === 'steven').length
    const id = `${BOT_PREFIX}steven-${i}`
    bots.set(id, makeBot(id, 'steven', `Steven ${i + 1}`, i, arenaW, arenaH))
  }
  while ([...bots.values()].filter((b) => b.role === 'seagul').length < needSeagul) {
    const i = [...bots.values()].filter((b) => b.role === 'seagul').length
    const id = `${BOT_PREFIX}seagul-${i}`
    bots.set(id, makeBot(id, 'seagul', `Seagul ${i + 1}`, i, arenaW, arenaH))
  }

  return [...humans, ...bots.values()]
}

function makeBot(
  id: string,
  role: 'steven' | 'seagul',
  name: string,
  index: number,
  w: number,
  h: number,
): PlayerState {
  const palette = role === 'steven' ? STEVEN_COLORS : SEAGUL_COLORS
  const beach = beachZone(h)
  const sky = skyZone(h)
  return {
    id,
    name,
    bot: true,
    role,
    x: 120 + index * 80 + (role === 'steven' ? 0 : w * 0.15),
    y: role === 'steven' ? beach.center : sky.center,
    vx: 0,
    vy: 0,
    angle: role === 'steven' ? 0 : -Math.PI / 2,
    active: false,
    stickX: 0,
    stickY: 0,
    phase: 'cruise',
    diveTimer: 0,
    score: 0,
    color: palette[index % palette.length]!,
  }
}

export function tickBots(all: PlayerState[], arenaH: number) {
  const stevensAll = all.filter((p) => p.role === 'steven')
  const seagulBots = all.filter((p) => p.role === 'seagul' && p.bot)
  const stevenBots = all.filter((p) => p.role === 'steven' && p.bot)
  const diving = all.filter((p) => p.role === 'seagul' && p.phase === 'dive')

  for (const g of seagulBots) {
    if (g.phase === 'crashed' || g.phase === 'dive') continue
    const target = nearest(stevensAll, g.x)
    if (!target) continue
    const dx = target.x - g.x
    const xAlign = Math.abs(dx) < 48
    if (xAlign && Math.random() < 0.06) {
      const len = Math.hypot(dx, target.y - g.y + 40) || 1
      g.stickX = dx / len
      g.stickY = Math.max((target.y - g.y + 40) / len, 0.35)
      beginDive(g, arenaH, stevensAll)
      continue
    }
    if (Math.abs(dx) > 20) {
      g.active = true
      g.stickX = Math.sign(dx)
      g.stickY = 0
    } else {
      g.active = false
    }
  }

  for (const s of stevenBots) {
    const threat = nearestByX(diving, s.x)
    if (threat) {
      s.active = true
      s.stickX = s.x < threat.x ? -1 : 1
      s.stickY = 0
    } else if (Math.random() < 0.03) {
      s.active = Math.random() > 0.4
      s.stickX = Math.random() > 0.5 ? 1 : -1
      s.stickY = 0
    }
  }
}

function nearest(list: PlayerState[], x: number): PlayerState | null {
  let best: PlayerState | null = null
  let d = Infinity
  for (const p of list) {
    const dist = Math.abs(p.x - x)
    if (dist < d) {
      d = dist
      best = p
    }
  }
  return best
}

function nearestByX(list: PlayerState[], x: number): PlayerState | null {
  return nearest(list, x)
}
