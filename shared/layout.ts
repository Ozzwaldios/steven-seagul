/** Screen Y grows downward: sky is above (smaller y), beach below (larger y). */
export const HORIZON_RATIO = 0.4

export function horizonY(arenaH: number): number {
  return arenaH * HORIZON_RATIO
}

export function skyZone(arenaH: number) {
  const line = horizonY(arenaH)
  return {
    yMin: 48,
    yMax: line - 36,
    center: (48 + line - 36) / 2,
  }
}

export function beachZone(arenaH: number) {
  const top = horizonY(arenaH) + 28
  return {
    yMin: top,
    yMax: arenaH - 40,
    center: top + (arenaH - top) * 0.52,
    line: top,
  }
}

export function clampSteven(p: { x: number; y: number }, arenaW: number, arenaH: number, pad: number) {
  const beach = beachZone(arenaH)
  p.x = Math.max(pad, Math.min(arenaW - pad, p.x))
  p.y = Math.max(beach.yMin, Math.min(beach.yMax, p.y))
}

export function clampSeagulSky(p: { x: number; y: number }, arenaW: number, arenaH: number, pad: number) {
  const sky = skyZone(arenaH)
  p.x = Math.max(pad, Math.min(arenaW - pad, p.x))
  p.y = Math.max(sky.yMin, Math.min(sky.yMax, p.y))
}

export function beachShadowY(arenaH: number): number {
  return beachZone(arenaH).center
}
