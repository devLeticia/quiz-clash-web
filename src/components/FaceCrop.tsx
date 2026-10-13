import { cn } from 'cn'
import { HEROES } from '@/features/heroes'

const ZOOM = 3.4

type FaceCropProps = {
  hero: number
  size: number
  mood?: 'cry' | 'cheer'
  className?: string
}

export function FaceCrop({ hero, size, mood = 'cry', className }: FaceCropProps) {
  const art = HEROES[hero].art
  if (!art) return null

  const {
    src,
    face: [fx, fy],
    aspect,
  } = art[mood]
  const height = ZOOM * aspect
  const x = ((fx * ZOOM - 0.5) / (ZOOM - 1)) * 100
  const y = ((fy * height - 0.5) / (height - 1)) * 100

  return (
    <div
      role="img"
      aria-label={HEROES[hero].name}
      className={cn('flex-none saturate-[.85]', className)}
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: `url(${src}) ${x.toFixed(1)}% ${y.toFixed(1)}%/${ZOOM * 100}% auto no-repeat, ${art.soft}`,
      }}
    />
  )
}
