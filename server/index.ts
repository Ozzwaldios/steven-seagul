import express from 'express'
import { createServer } from 'http'
import { existsSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { WebSocketServer, WebSocket } from 'ws'
import { randomUUID } from 'crypto'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDev = path.join(__dirname, '../dist')
const distProd = path.join(__dirname, '../../dist')
const DIST = existsSync(path.join(distDev, 'index.html')) ? distDev : distProd
import type { ClientMessage, GameState, PlayerState, ServerMessage } from '../shared/types.js'
import {
  applyScore,
  arenaSize,
  beginDive,
  pickBalancedRole,
  stepPlayers,
  TICK_MS,
} from '../shared/physics.js'
import { beachZone, skyZone } from '../shared/layout.js'
import { SEAGUL_COLORS, STEVEN_COLORS } from '../shared/constants.js'
import { isBotId, syncPracticeBots, tickBots } from './bots.js'

const PORT = Number(process.env.PORT ?? 3847)
const app = express()
const httpServer = createServer(app)
const wss = new WebSocketServer({ server: httpServer, path: '/ws' })

app.get('/health', (_req, res) => res.json({ ok: true, players: humans.size }))

const isProd = process.env.NODE_ENV === 'production'
if (isProd) {
  app.use(express.static(DIST))
  app.get(/^(?!\/ws).*/, (_req, res) => {
    res.sendFile(path.join(DIST, 'index.html'))
  })
}

const humans = new Map<string, PlayerState>()
const bots = new Map<string, PlayerState>()
const sockets = new Map<string, WebSocket>()

function allPlayers(): PlayerState[] {
  return [...humans.values(), ...bots.values()]
}

function colorFor(role: 'steven' | 'seagul', index: number): string {
  const palette = role === 'steven' ? STEVEN_COLORS : SEAGUL_COLORS
  return palette[index % palette.length]
}

function spawnPosition(role: 'steven' | 'seagul', w: number, h: number, existing: PlayerState[]): { x: number; y: number } {
  const zone = role === 'steven' ? beachZone(h) : skyZone(h)
  for (let attempt = 0; attempt < 24; attempt++) {
    const x = 80 + Math.random() * (w - 160)
    const y = zone.yMin + Math.random() * (zone.yMax - zone.yMin)
    const clear = existing.every((p) => Math.hypot(p.x - x, p.y - y) > 70)
    if (clear) return { x, y }
  }
  return { x: w / 2, y: zone.center }
}

function buildState(): GameState {
  const list = allPlayers()
  const { w, h } = arenaSize(list.length)
  let stevenTotal = 0
  let seagulTotal = 0
  for (const p of list) {
    if (p.role === 'steven') stevenTotal += p.score
    else seagulTotal += p.score
  }
  return {
    arenaW: w,
    arenaH: h,
    players: list,
    stevenTotal,
    seagulTotal,
    tick: Date.now(),
  }
}

function broadcast(msg: ServerMessage) {
  const raw = JSON.stringify(msg)
  for (const ws of sockets.values()) {
    if (ws.readyState === WebSocket.OPEN) ws.send(raw)
  }
}

function send(ws: WebSocket, msg: ServerMessage) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg))
}

function applyDiveRelease(p: PlayerState, wasActive: boolean, arenaH: number) {
  if (p.role !== 'seagul' || !wasActive || p.active || p.phase !== 'cruise') return
  const stevens = allPlayers().filter((x) => x.role === 'steven')
  beginDive(p, arenaH, stevens)
}

function addPlayer(id: string, name: string): PlayerState {
  const existing = allPlayers()
  const role = pickBalancedRole(existing)
  const { w, h } = arenaSize(existing.length + 1)
  const pos = spawnPosition(role, w, h, existing)
  const sameRole = existing.filter((p) => p.role === role).length
  const player: PlayerState = {
    id,
    name: name.slice(0, 16) || (role === 'steven' ? 'Steven' : 'Seagul'),
    role,
    x: pos.x,
    y: pos.y,
    vx: 0,
    vy: 0,
    angle: 0,
    active: false,
    stickX: 0,
    stickY: 0,
    phase: 'cruise',
    diveTimer: 0,
    score: 0,
    color: colorFor(role, sameRole),
  }
  humans.set(id, player)
  return player
}

function removePlayer(id: string) {
  humans.delete(id)
  sockets.delete(id)
}

wss.on('connection', (ws) => {
  let playerId: string | null = null

  ws.on('message', (data) => {
    let msg: ClientMessage
    try {
      msg = JSON.parse(data.toString()) as ClientMessage
    } catch {
      return
    }

    if (msg.type === 'join') {
      playerId = randomUUID()
      const player = addPlayer(playerId, msg.name)
      sockets.set(playerId, ws)
      const { w, h } = arenaSize(allPlayers().length)
      syncPracticeBots([...humans.values()], bots, w, h)
      send(ws, { type: 'welcome', playerId, role: player.role })
      broadcast({ type: 'state', state: buildState() })
      return
    }

    if (!playerId || msg.type !== 'input' || isBotId(playerId)) return
    const p = humans.get(playerId)
    if (!p) return

    const wasActive = p.active
    p.stickX = Math.max(-1, Math.min(1, msg.stickX))
    p.stickY = Math.max(-1, Math.min(1, msg.stickY))
    p.active = msg.active
    if (wasActive && !p.active) applyDiveRelease(p, wasActive, arenaSize(allPlayers().length).h)
  })

  ws.on('close', () => {
    if (playerId) {
      removePlayer(playerId)
      if (humans.size === 0) bots.clear()
      else {
        const { w, h } = arenaSize(allPlayers().length)
        syncPracticeBots([...humans.values()], bots, w, h)
      }
      broadcast({ type: 'state', state: buildState() })
    }
  })
})

setInterval(() => {
  if (humans.size === 0) return
  const { w, h } = arenaSize(allPlayers().length)
  syncPracticeBots([...humans.values()], bots, w, h)
  const list = allPlayers()
  tickBots(list, h)
  const events = stepPlayers(list, w, h, TICK_MS / 1000)
  applyScore(events, list)
  for (const e of events) {
    const winnerId = e.pointsTo === 'steven' ? e.stevenId : e.seagulId
    const seagul = list.find((p) => p.id === e.seagulId)
    const steven = list.find((p) => p.id === e.stevenId)
    const x = seagul && steven ? (seagul.x + steven.x) / 2 : seagul?.x ?? 0
    const y = seagul && steven ? (seagul.y + steven.y) / 2 : seagul?.y ?? 0
    broadcast({
      type: 'score',
      playerId: winnerId,
      points: 1,
      reason: e.reason,
      x,
      y,
    })
  }
  broadcast({ type: 'state', state: buildState() })
}, TICK_MS)

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Steven Seagul ${isProd ? '(production)' : '(dev)'} on :${PORT}`)
})
