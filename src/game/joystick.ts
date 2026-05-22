export class VirtualJoystick {
  stickX = 0
  stickY = 0
  active = false

  private base: HTMLElement
  private knob: HTMLElement
  private pointerId: number | null = null
  private radius = 0

  constructor(zone: HTMLElement) {
    zone.innerHTML = `
      <div class="joystick-base">
        <div class="joystick-knob"></div>
      </div>
    `
    this.base = zone.querySelector('.joystick-base')!
    this.knob = zone.querySelector('.joystick-knob')!
    this.radius = this.base.offsetWidth / 2 - 20

    zone.addEventListener('pointerdown', (e) => this.onDown(e))
    window.addEventListener('pointermove', (e) => this.onMove(e))
    window.addEventListener('pointerup', (e) => this.onUp(e))
    window.addEventListener('pointercancel', (e) => this.onUp(e))
  }

  private onDown(e: PointerEvent) {
    if (this.pointerId !== null) return
    this.pointerId = e.pointerId
    this.base.setPointerCapture(e.pointerId)
    this.active = true
    this.updateFromEvent(e)
  }

  private onMove(e: PointerEvent) {
    if (e.pointerId !== this.pointerId) return
    this.updateFromEvent(e)
  }

  private onUp(e: PointerEvent) {
    if (e.pointerId !== this.pointerId) return
    this.reset()
  }

  private updateFromEvent(e: PointerEvent) {
    const rect = this.base.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = e.clientX - cx
    let dy = e.clientY - cy
    const dist = Math.hypot(dx, dy)
    if (dist > this.radius) {
      dx = (dx / dist) * this.radius
      dy = (dy / dist) * this.radius
    }
    this.stickX = dx / this.radius
    this.stickY = dy / this.radius
    this.knob.style.left = `${50 + (dx / this.radius) * 38}%`
    this.knob.style.top = `${50 + (dy / this.radius) * 38}%`
  }

  private reset() {
    this.pointerId = null
    this.active = false
    this.stickX = 0
    this.stickY = 0
    this.knob.style.left = '50%'
    this.knob.style.top = '50%'
  }
}
