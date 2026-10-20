const BEAM_GROW = 120
const BEAM_DURATION = 1400
const DRAIN_STEP = 50

export const volleyHit = BEAM_GROW
export const volleyEnd = BEAM_DURATION

export function drainSteps(from: number, to: number, start: number, end: number) {
  const steps = Math.max(1, Math.round((end - start) / DRAIN_STEP))
  return Array.from({ length: steps }, (_, i) => {
    const k = (i + 1) / steps
    return [Math.round(from + (to - from) * k), start + (end - start) * k] as const
  })
}

export function fireBeam(layer: HTMLElement, source: Element, target: Element, color: string) {
  if (!layer.animate) return
  const zoom =
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--qc-zoom')) || 1
  const rect = (el: Element) => {
    const r = el.getBoundingClientRect()
    return {
      left: r.left / zoom,
      top: r.top / zoom,
      width: r.width / zoom,
      height: r.height / zoom,
    }
  }
  const l = rect(layer)
  const a = rect(source)
  const b = rect(target)
  const fromTop = a.top > b.top
  const sx = a.left - l.left + a.width * 0.5
  const sy = a.top - l.top + (fromTop ? 4 : a.height * 0.6)
  const ex = b.left - l.left + b.width * 0.5
  const ey = b.top - l.top + b.height * (fromTop ? 0.42 : 0.5)
  const rotate = `rotate(${Math.atan2(ey - sy, ex - sx)}rad)`

  const beam = document.createElement('div')
  Object.assign(beam.style, {
    position: 'absolute',
    left: `${sx}px`,
    top: `${sy - 7}px`,
    width: `${Math.hypot(ex - sx, ey - sy)}px`,
    height: '14px',
    borderRadius: '7px',
    transformOrigin: '0 50%',
    background: `linear-gradient(to bottom, transparent, ${color} 25%, #fff 45%, #fff 55%, ${color} 75%, transparent)`,
    boxShadow: `0 0 14px ${color}, 0 0 28px ${color}`,
  })
  layer.appendChild(beam)
  beam.animate(
    [
      { transform: `${rotate} scale(0, 1)` },
      { transform: `${rotate} scale(1, 1)`, offset: BEAM_GROW / BEAM_DURATION },
      { transform: `${rotate} scale(1, 1.3)`, offset: 0.25 },
      { transform: `${rotate} scale(1, 0.85)`, offset: 0.4 },
      { transform: `${rotate} scale(1, 1.3)`, offset: 0.55 },
      { transform: `${rotate} scale(1, 0.85)`, offset: 0.7 },
      { transform: `${rotate} scale(1, 1.1)`, offset: 0.85 },
      { transform: `${rotate} scale(1, 0)`, opacity: 0 },
    ],
    { duration: BEAM_DURATION, easing: 'ease-out' },
  ).onfinish = () => beam.remove()

  const flash = document.createElement('div')
  Object.assign(flash.style, {
    position: 'absolute',
    left: `${ex - 24}px`,
    top: `${ey - 24}px`,
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    background: `radial-gradient(circle, #fff 0 25%, ${color} 60%, transparent 70%)`,
    boxShadow: `0 0 24px ${color}`,
  })
  layer.appendChild(flash)
  flash.animate(
    [
      { transform: 'scale(.3)', opacity: 1 },
      { transform: 'scale(1.6)', opacity: 0 },
    ],
    { duration: 450, delay: BEAM_GROW, easing: 'ease-out', fill: 'both' },
  ).onfinish = () => flash.remove()
}
