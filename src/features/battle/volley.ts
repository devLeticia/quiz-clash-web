const SHOT_GAP = 70
const SHOT_DURATION = 420

export const VOLLEY_SHOTS = { mine: 36, rival: 24, duel: 16 }

export const volleyHit = SHOT_DURATION

export function volleyEnd(shots: number) {
  return (shots - 1) * SHOT_GAP + SHOT_DURATION
}

export function drainSteps(from: number, to: number, start: number, end: number) {
  const steps = Math.max(1, Math.round((end - start) / SHOT_GAP))
  return Array.from({ length: steps }, (_, i) => {
    const k = (i + 1) / steps
    return [Math.round(from + (to - from) * k), start + (end - start) * k] as const
  })
}

export function fireVolley(
  layer: HTMLElement,
  source: Element,
  target: Element,
  color: string,
  shots: number,
) {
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
  const cx = (sx + ex) / 2 + (fromTop ? -70 : 70)
  const cy = Math.min(sy, ey) - 50
  const jitter = () => (Math.random() - 0.5) * 5

  for (let k = 0; k < shots; k++) {
    const [x0, y0, x1, y1] = [sx + jitter(), sy + jitter(), ex + jitter(), ey + jitter()]
    const shot = document.createElement('div')
    Object.assign(shot.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      width: '22px',
      height: '22px',
      marginLeft: '-11px',
      marginTop: '-11px',
      borderRadius: '50%',
      background: `radial-gradient(circle, #fff 0 30%, ${color} 65%)`,
      boxShadow: `0 0 10px ${color}, 0 0 20px ${color}`,
    })
    layer.appendChild(shot)

    const frames: Keyframe[] = []
    for (let t = 0; t <= 1.0001; t += 0.125) {
      const u = 1 - t
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1
      frames.push({
        transform: `translate(${x}px,${y}px) scale(${t < 0.1 ? 0.4 : 1})`,
        opacity: t === 0 ? 0 : 1,
        offset: Math.min(1, t),
      })
    }

    const flight = shot.animate(frames, {
      duration: SHOT_DURATION,
      delay: k * SHOT_GAP,
      easing: 'cubic-bezier(.45,0,.85,.6)',
      fill: 'both',
    })
    flight.onfinish = () => {
      shot.remove()
      const burst = document.createElement('div')
      Object.assign(burst.style, {
        position: 'absolute',
        left: `${x1 - 14}px`,
        top: `${y1 - 14}px`,
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        border: `2px solid ${color}`,
        boxShadow: `0 0 12px ${color}`,
      })
      layer.appendChild(burst)
      burst.animate(
        [
          { transform: 'scale(.3)', opacity: 1 },
          { transform: 'scale(1.6)', opacity: 0 },
        ],
        { duration: 380, easing: 'ease-out' },
      ).onfinish = () => burst.remove()
    }
  }
}
