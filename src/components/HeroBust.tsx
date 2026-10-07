import { cn } from 'cn'
import { HeroArt } from '@/components/HeroArt'
import { Neon } from '@/components/Neon'
import { HEROES } from '@/features/heroes'

type HeroBustProps = {
  hero: number
  radius: number
  selected: boolean
  flip: boolean
  scale?: number
  glow?: number
  offline?: boolean
  surface?: string
  className?: string
}

export function HeroBust({
  hero,
  radius,
  selected,
  flip,
  scale = 1,
  glow = 7,
  offline = false,
  surface = 'var(--color-bg)',
  className,
}: HeroBustProps) {
  const { name, art } = HEROES[hero]

  if (!art) return <HeroArt hero={hero} className={className} />

  const height = Math.round(art.headHeight * scale)
  const width = Math.round(height / art.headRatio)
  const faceX = Math.round((flip ? 1 - art.faceX : art.faceX) * width)
  const lit = selected && !offline

  return (
    <div className={cn('relative', className)}>
      <Neon colors={art.neon} inset={glow} radius={radius + glow} surface={surface} visible={lit} />
      <div
        className={cn(
          'absolute inset-0 transition-colors duration-500',
          offline ? 'bg-[#ecebe7]' : !selected && 'border border-[rgb(27_27_32/.1)] bg-[#efede8]',
        )}
        style={{ borderRadius: radius, background: lit ? art.soft : undefined }}
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(-300px -300px 0 -300px round 0 0 ${radius}px ${radius}px)` }}
      >
        <img
          src={art.head}
          alt={name}
          className={cn(
            'pointer-events-none absolute bottom-0 max-w-none object-contain object-bottom transition-[filter,opacity] duration-250',
            flip && '-scale-x-100',
            offline ? 'opacity-55 grayscale' : !selected && 'opacity-75 saturate-50',
          )}
          style={{ width, height, left: `calc(50% - ${faceX}px)` }}
        />
      </div>
    </div>
  )
}
