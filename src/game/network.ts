import type { ClientMessage, GameState, Role, ServerMessage } from '../../shared/types'

export type NetworkHandlers = {
  onWelcome: (playerId: string, role: Role) => void
  onState: (state: GameState) => void
  onScore: (playerId: string, reason: 'hit' | 'crash', x: number, y: number) => void
  onDisconnect: () => void
}

export class GameNetwork {
  private ws: WebSocket | null = null
  private inputTimer: number | null = null

  constructor(private handlers: NetworkHandlers) {}

  connect(name: string) {
    const url = gameServerWsUrl()
    this.ws = new WebSocket(url)

    this.ws.onopen = () => this.send({ type: 'join', name })
    this.ws.onclose = () => this.handlers.onDisconnect()
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data as string) as ServerMessage
      if (msg.type === 'welcome') this.handlers.onWelcome(msg.playerId, msg.role)
      if (msg.type === 'state') this.handlers.onState(msg.state)
      if (msg.type === 'score') this.handlers.onScore(msg.playerId, msg.reason, msg.x, msg.y)
    }
  }

  startInputLoop(getInput: () => { stickX: number; stickY: number; active: boolean }) {
    this.inputTimer = window.setInterval(() => {
      const i = getInput()
      this.send({ type: 'input', ...i })
    }, 1000 / 30)
  }

  stop() {
    if (this.inputTimer) clearInterval(this.inputTimer)
    this.ws?.close()
    this.ws = null
  }

  private send(msg: ClientMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg))
  }
}

/** Same host in dev / full-stack deploy; external URL when frontend is on Vercel. */
function gameServerWsUrl(): string {
  const env = import.meta.env.VITE_GAME_SERVER as string | undefined
  if (env) {
    return env.endsWith('/ws') ? env : `${env.replace(/\/$/, '')}/ws`
  }
  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${proto}://${location.host}/ws`
}
