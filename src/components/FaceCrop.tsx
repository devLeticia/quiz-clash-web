import { HEROES } from '@/features/heroes'

const ZOOM = 3.4

export function FaceCrop({ hero, size }: { hero: number; size: number }) {
  const art = HEROES[hero].art
  if (!art) return null

  const {
    src,
    face: [fx, fy],
    aspect,
  } = art.cry
  const height = ZOOM * aspect
  const x = ((fx * ZOOM - 0.5) / (ZOOM - 1)) * 100
  const y = ((fy * height - 0.5) / (height - 1)) * 100

  return (
    <div
      role="img"
      aria-label={HEROES[hero].name}
      className="flex-none saturate-[.85]"
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: `url(${src}) ${x.toFixed(1)}% ${y.toFixed(1)}%/${ZOOM * 100}% auto no-repeat, ${art.soft}`,
      }}
    />
  )
}
