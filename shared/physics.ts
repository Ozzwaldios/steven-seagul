import {
  ARENA_GROWTH_PER_PLAYER,
  BASE_ARENA_H,
  BASE_ARENA_W,
  CRASH_STUN,
  DIVE_DURATION,
  HIT_RADIUS,
  SEAGUL_ASCENT_SPEED,
  SEAGUL_DIVE_SPEED,
  SEAGUL_FLY_SPEED,
  SEAGUL_RADIUS,
  STEVEN_RADIUS,
  STEVEN_SPEED,
  TICK_MS,
} from './constants.js'
import { beachZone, clampSeagulSky, clampSteven, skyZone } from './layout.js'
import type { PlayerState, Role } from './types.js'

export function arenaSize(playerCount: number): { w: number; h: number } {
  const extra = Math.max(0, playerCount - 2) * ARENA_GROWTH_PER_PLAYER
  return { w: BASE_ARENA_W + extra, h: BASE_ARENA_H + extra * 0.8 }
}

export function pickBalancedRole(players: PlayerState[]): Role {
  let stevens = 0
  let seaguls = 0
  for (const p of players) {
    if (p.role === 'steven') stevens++
    else seaguls++
  }
  if (stevens === seaguls) return Math.random() < 0.5 ? 'steven' : 'seagul'
  return stevens < seaguls ? 'steven' : 'seagul'
}

function stickDir(stickX: number, stickY: number): { x: number; y: number; mag: number } {
  const mag = Math.hypot(stickX, stickY)
  if (mag < 0.08) return { x: 0, y: 0, mag: 0 }
  return { x: stickX / mag, y: stickY / mag, mag: Math.min(1, mag) }
}

export interface ScoreEvent {
  stevenId: string
  seagulId: string
  pointsTo: 'steven' | 'seagul'
  reason: 'hit' | 'crash'
}

/** Dive in the direction of the stick (or toward a Steven). Always has downward momentum. */
export function beginDive(p: PlayerState, arenaH: number, stevens: PlayerState[] = []) {
  let ax = p.stickX
  let ay = p.stickY
  let mag = Math.hypot(ax, ay)

  if (mag < 0.22) {
    const target = nearestSteven(stevens, p.x, p.y)
    if (target) {
      ax = target.x - p.x
      ay = target.y - p.y + 50
      mag = Math.hypot(ax, ay)
    }
  }

  if (mag < 0.15) {
    ax = p.vx !== 0 ? Math.sign(p.vx) * 0.5 : 0.25
    ay = 0.85
    mag = Math.hypot(ax, ay)
  }

  ax /= mag
  ay /= mag

  const minDown = 0.32
  if (ay < minDown) {
    const nx = ax * Math.sqrt(1 - minDown * minDown)
    ax = nx
    ay = minDown
    const n = Math.hypot(ax, ay) || 1
    ax /= n
    ay /= n
  }

  p.vx = ax * SEAGUL_DIVE_SPEED
  p.vy = ay * SEAGUL_DIVE_SPEED
  p.angle = Math.atan2(p.vy, p.vx)
  p.phase = 'dive'
  p.diveTimer = DIVE_DURATION
  p.active = false
}

function nearestSteven(stevens: PlayerState[], x: number, y: number): PlayerState | null {
  let best: PlayerState | null = null
  let d = Infinity
  for (const s of stevens) {
    const dist = Math.hypot(s.x - x, s.y - y)
    if (dist < d) {
      d = dist
      best = s
    }
  }
  return best
}

/** Where a diving seagul will hit the beach plane (for shadows / telegraph). */
export function diveLandingPoint(g: PlayerState, arenaH: number): { x: number; y: number } {
  const beach = beachZone(arenaH)
  const targetY = beach.center
  if (Math.abs(g.vy) < 1) return { x: g.x, y: targetY }
  const t = (targetY - g.y) / g.vy
  const clampT = Math.max(0, Math.min(t, 2))
  return { x: g.x + g.vx * clampT, y: targetY }
}

export function stepPlayers(
  players: PlayerState[],
  arenaW: number,
  arenaH: number,
  dt: number,
): ScoreEvent[] {
  const events: ScoreEvent[] = []
  const beach = beachZone(arenaH)

  for (const p of players) {
    if (p.role === 'steven') {
      stepSteven(p, dt, arenaW, arenaH)
      continue
    }
    stepSeagul(p, dt, arenaW, arenaH)
  }

  const seaguls = players.filter((p) => p.role === 'seagul')
  const stevens = players.filter((p) => p.role === 'steven')

  for (const g of seaguls) {
    if (g.phase !== 'dive') continue

    let hit: PlayerState | null = null
    for (const s of stevens) {
      const d = Math.hypot(g.x - s.x, g.y - s.y)
      const atBeach = g.y >= beach.yMin - 12
      if (d < HIT_RADIUS && atBeach) {
        hit = s
        break
      }
    }

    if (hit) {
      events.push({
        stevenId: hit.id,
        seagulId: g.id,
        pointsTo: 'seagul',
        reason: 'hit',
      })
      g.phase = 'cruise'
      g.diveTimer = 0
      g.vx = 0
      g.vy = 0
      clampSeagulSky(g, arenaW, arenaH, SEAGUL_RADIUS)
      continue
    }

    if (g.diveTimer <= 0 || g.y >= beach.yMax - 20) {
      if (stevens.length === 0) {
        g.phase = 'crashed'
        g.diveTimer = CRASH_STUN
        g.vx = 0
        g.vy = 0
        continue
      }
      let nearestSteven = stevens[0]!
      let best = Infinity
      for (const s of stevens) {
        const d = Math.hypot(g.x - s.x, g.y - s.y)
        if (d < best) {
          best = d
          nearestSteven = s
        }
      }
      events.push({
        stevenId: nearestSteven.id,
        seagulId: g.id,
        pointsTo: 'steven',
        reason: 'crash',
      })
      g.phase = 'crashed'
      g.diveTimer = CRASH_STUN
      g.vx = 0
      g.vy = 0
      g.y = Math.min(beach.yMax - 30, g.y)
    }
  }

  return events
}

function stepSteven(p: PlayerState, dt: number, arenaW: number, arenaH: number) {
  const { x, mag } = stickDir(p.stickX, p.stickY)
  if (p.active && mag > 0) {
    const speed = STEVEN_SPEED * (0.35 + 0.65 * mag)
    p.vx = x * speed
    p.vy = 0
    p.angle = p.vx >= 0 ? 0 : Math.PI
  } else {
    p.vx = 0
    p.vy = 0
  }

  p.x += p.vx * dt
  clampSteven(p, arenaW, arenaH, STEVEN_RADIUS)
}

function stepSeagul(p: PlayerState, dt: number, arenaW: number, arenaH: number) {
  if (p.phase === 'crashed') {
    p.diveTimer -= dt
    if (p.diveTimer > CRASH_STUN * 0.45) return

    p.vy = -SEAGUL_ASCENT_SPEED
    p.vx = 0
    p.y += p.vy * dt
    p.angle = -Math.PI / 2

    const sky = skyZone(arenaH)
    if (p.y <= sky.yMax) {
      p.phase = 'cruise'
      p.vy = 0
      clampSeagulSky(p, arenaW, arenaH, SEAGUL_RADIUS)
    }
    return
  }

  if (p.phase === 'dive') {
    p.diveTimer -= dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.angle = Math.atan2(p.vy, p.vx)
    p.x = Math.max(SEAGUL_RADIUS, Math.min(arenaW - SEAGUL_RADIUS, p.x))
    return
  }

  const { x, y, mag } = stickDir(p.stickX, p.stickY)
  if (p.active && mag > 0) {
    const speed = SEAGUL_FLY_SPEED * (0.4 + 0.6 * mag)
    p.vx = x * speed
    p.vy = y * speed * 0.35
    p.angle = Math.atan2(p.vy, p.vx)
  } else {
    p.vx *= 0.85
    p.vy *= 0.85
  }

  p.x += p.vx * dt
  p.y += p.vy * dt
  clampSeagulSky(p, arenaW, arenaH, SEAGUL_RADIUS)
}

export function applyScore(events: ScoreEvent[], players: PlayerState[]) {
  for (const e of events) {
    const scorer =
      e.pointsTo === 'steven'
        ? players.find((p) => p.id === e.stevenId)
        : players.find((p) => p.id === e.seagulId)
    if (scorer) scorer.score += 1
  }
}

export { TICK_MS }
