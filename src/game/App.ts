import type { GameState, Role } from '../../shared/types'
import { GameNetwork } from './network'
import { VirtualJoystick } from './joystick'
import { KeyboardStick } from './keyboard'
import { ArenaRenderer } from './renderer'
import { EffectSystem } from './effects'

export class GameApp {
  private playerId = ''
  private role: Role = 'steven'
  private state: GameState | null = null
  private network: GameNetwork | null = null
  private renderer: ArenaRenderer | null = null
  private joystick: VirtualJoystick | null = null
  private keyboard: KeyboardStick | null = null
  private effects: EffectSystem | null = null
  private raf = 0
  private lastFrame = 0
  private flashEl: HTMLElement | null = null
  constructor(private root: HTMLElement) {}

  start() {
    this.showLobby()
  }

  private showLobby() {
    this.root.innerHTML = `
      <div class="screen">
        <h1 class="title">Steven Seagul</h1>
        <p class="subtitle">
          Seaguls hunt from the sky. Stevens guard their ice cream on the beach below.
          Hold the stick to move — release to stop (Steven) or dive (Seagul).
        </p>
        <form class="join-form" id="join-form">
          <input id="name" placeholder="Your name" maxlength="16" autocomplete="nickname" />
          <button type="submit">Join</button>
        </form>
        <div class="share-box">
          <label for="share-url">Invite friends — same link, jump in together:</label>
          <div class="share-row">
            <input id="share-url" type="text" readonly />
            <button type="button" id="copy-link">Copy</button>
          </div>
        </div>
        <p class="subtitle" style="font-size:0.85rem">Solo? Bots fill in. Seaguls: aim with stick, release to dive at an angle.</p>
      </div>
    `
    const shareInput = this.root.querySelector<HTMLInputElement>('#share-url')!
    shareInput.value = location.href.replace(/\/$/, '')
    this.root.querySelector('#copy-link')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareInput.value)
        const btn = this.root.querySelector('#copy-link')
        if (btn) btn.textContent = 'Copied!'
        setTimeout(() => {
          if (btn) btn.textContent = 'Copy'
        }, 2000)
      } catch {
        shareInput.select()
      }
    })
    const form = this.root.querySelector<HTMLFormElement>('#join-form')!
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const name = (this.root.querySelector<HTMLInputElement>('#name')?.value ?? '').trim()
      this.enterGame(name || 'Player')
    })
  }

  private enterGame(name: string) {
    this.root.innerHTML = `
      <div class="game-wrap">
        <canvas id="arena"></canvas>
        <div class="hud">
          <div class="hud-panel" id="role-panel"><strong>Connecting…</strong></div>
          <div class="hud-panel scoreboard" id="scores">
            <span>Steven <strong id="steven-score">0</strong></span>
            ·
            <span>Seagul <strong id="seagul-score">0</strong></span>
          </div>
          <div class="hud-panel" id="you-score">You: <strong>0</strong></div>
        </div>
        <p class="hint" id="hint"></p>
        <div class="flash" id="flash"></div>
        <div class="joystick-zone" id="joystick"></div>
      </div>
    `

    const canvas = this.root.querySelector<HTMLCanvasElement>('#arena')!
    this.renderer = new ArenaRenderer(canvas)
    this.joystick = new VirtualJoystick(this.root.querySelector('#joystick')!)
    this.keyboard = new KeyboardStick()
    this.effects = new EffectSystem()
    this.flashEl = this.root.querySelector('#flash')

    this.network = new GameNetwork({
      onWelcome: (id, role) => {
        this.playerId = id
        this.role = role
        this.updateRolePanel()
      },
      onState: (state) => {
        this.state = state
        this.updateHud()
      },
      onScore: (_id, reason, x, y) => {
        const text = reason === 'hit' ? 'SCOOP!' : 'SPLAT!'
        this.showFlash(text)
        if (this.state && this.renderer) {
          const w = this.renderer.canvas.clientWidth
          const h = this.renderer.canvas.clientHeight
          const scale = Math.min(w / this.state.arenaW, h / this.state.arenaH) * 0.92
          const self = this.state.players.find((p) => p.id === this.playerId)
          const cam = self ?? { x: this.state.arenaW / 2, y: this.state.arenaH / 2 }
          const sx = w / 2 + (x - cam.x) * scale
          const sy = h / 2 + (y - cam.y) * scale
          this.effects?.spawnArena(sx, sy, reason, 1)
        }
      },
      onDisconnect: () => {
        this.stopLoop()
        this.showLobby()
      },
    })

    this.network.connect(name)
    this.network.startInputLoop(() =>
      this.keyboard!.mergeWithJoystick(
        this.joystick!.stickX,
        this.joystick!.stickY,
        this.joystick!.active,
      ),
    )

    this.updateRolePanel()
    this.loop()
  }

  private updateRolePanel() {
    const el = this.root.querySelector('#role-panel')
    if (!el) return
    const isSteven = this.role === 'steven'
    el.innerHTML = `
      <strong>${isSteven ? 'Steven' : 'Seagul'}</strong>
      ${isSteven ? 'Beach: run left/right · release = stop' : 'Sky: aim stick · release = angled dive'}
    `
    el.className = `hud-panel role-badge ${this.role}`
  }

  private updateHud() {
    if (!this.state) return
    const stevenEl = this.root.querySelector('#steven-score')
    const seagulEl = this.root.querySelector('#seagul-score')
    const youEl = this.root.querySelector('#you-score strong')
    const hint = this.root.querySelector('#hint')
    stevenEl!.textContent = String(this.state.stevenTotal)
    seagulEl!.textContent = String(this.state.seagulTotal)
    const me = this.state.players.find((p) => p.id === this.playerId)
    youEl!.textContent = String(me?.score ?? 0)
    if (hint) {
      hint.textContent =
        this.role === 'steven'
          ? 'Watch the shadows — dodge when a gull dives at your cone'
          : 'Point the stick at your target, release to swoop down'
    }
  }

  private showFlash(text: string) {
    if (!this.flashEl) return
    this.flashEl.textContent = text
    this.flashEl.classList.add('show')
    window.setTimeout(() => this.flashEl?.classList.remove('show'), 500)
  }

  private loop = (now = 0) => {
    const dt = this.lastFrame ? (now - this.lastFrame) / 1000 : 0
    this.lastFrame = now
    if (this.state && this.renderer) {
      this.renderer.draw(this.state, this.playerId, this.role, this.effects)
      this.effects?.tick(dt)
    }
    this.raf = requestAnimationFrame(this.loop)
  }

  private stopLoop() {
    cancelAnimationFrame(this.raf)
    this.network?.stop()
  }
}
