export class KeyboardStick {
  stickX = 0
  stickY = 0
  active = false

  private keys = new Set<string>()

  constructor() {
    window.addEventListener('keydown', (e) => this.onKey(e, true))
    window.addEventListener('keyup', (e) => this.onKey(e, false))
    window.addEventListener('blur', () => {
      this.keys.clear()
      this.sync()
    })
  }

  private onKey(e: KeyboardEvent, down: boolean) {
    const k = e.key.toLowerCase()
    if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) return
    e.preventDefault()
    if (down) this.keys.add(k)
    else this.keys.delete(k)
    this.sync()
  }

  private sync() {
    let x = 0
    let y = 0
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1
    const mag = Math.hypot(x, y)
    if (mag > 0) {
      this.stickX = x / mag
      this.stickY = y / mag
      this.active = true
    } else {
      this.stickX = 0
      this.stickY = 0
      this.active = false
    }
  }

  mergeWithJoystick(jx: number, jy: number, jActive: boolean) {
    if (jActive && Math.hypot(jx, jy) > 0.1) {
      return { stickX: jx, stickY: jy, active: true }
    }
    return { stickX: this.stickX, stickY: this.stickY, active: this.active }
  }
}
