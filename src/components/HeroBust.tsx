import { cn } from 'cn'
import { HeroArt } from '@/components/HeroArt'
import { HEROES } from '@/features/heroes'

type HeroBustProps = {
  hero: number
  radius: number
  selected: boolean
  flip: boolean
  className?: string
}

export function HeroBust({ hero, radius, selected, flip, className }: HeroBustProps) {
  const { name, art } = HEROES[hero]

  if (!art) return <HeroArt hero={hero} className={className} />

  const [a, b, c] = art.neon
  const width = Math.round(art.headHeight / art.headRatio)
  const faceX = Math.round((flip ? 1 - art.faceX : art.faceX) * width)

  return (
    <div className={cn('relative', className)}>
      <div
        className="absolute -inset-[7px] overflow-hidden transition-opacity duration-300"
        style={{
          borderRadius: radius + 7,
          boxShadow: `0 0 12px ${a}80`,
          opacity: selected ? 1 : 0,
        }}
      >
        <div
          className="absolute top-1/2 left-1/2 -mt-[130px] -ml-[130px] size-[260px] animate-[qc-spin_3.2s_linear_infinite]"
          style={{ background: `conic-gradient(${a}, ${b}, ${c}, ${b}, ${a})` }}
        />
        <div className="absolute inset-[3px] bg-bg" style={{ borderRadius: radius + 4 }} />
      </div>
      <div
        className={cn(
          'absolute inset-0 transition-colors duration-250',
          !selected && 'border border-[rgb(27_27_32/.1)] bg-[#efede8]',
        )}
        style={{ borderRadius: radius, background: selected ? art.soft : undefined }}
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
            !selected && 'opacity-75 saturate-50',
          )}
          style={{ width, height: art.headHeight, left: `calc(50% - ${faceX}px)` }}
        />
      </div>
    </div>
  )
}
