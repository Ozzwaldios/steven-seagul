export type Role = 'steven' | 'seagul'

export type SeagulPhase = 'cruise' | 'dive' | 'crashed'

export interface PlayerState {
  id: string
  name: string
  bot?: boolean
  role: Role
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  active: boolean
  stickX: number
  stickY: number
  phase: SeagulPhase
  diveTimer: number
  score: number
  color: string
}

export interface GameState {
  arenaW: number
  arenaH: number
  players: PlayerState[]
  stevenTotal: number
  seagulTotal: number
  tick: number
}

export type ClientMessage =
  | { type: 'join'; name: string }
  | { type: 'input'; stickX: number; stickY: number; active: boolean }

export type ServerMessage =
  | { type: 'welcome'; playerId: string; role: Role }
  | { type: 'state'; state: GameState }
  | { type: 'score'; playerId: string; points: number; reason: 'hit' | 'crash'; x: number; y: number }
