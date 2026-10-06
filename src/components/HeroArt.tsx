import { cn } from 'cn'
import { HEROES } from '@/features/heroes'

export function HeroArt({ hero, className }: { hero: number; className?: string }) {
  const { name, short, art } = HEROES[hero]

  if (art) {
    return (
      <img
        src={art.head}
        alt={name}
        className={cn('object-contain', art.flip && '-scale-x-100', className)}
      />
    )
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-[10px] border border-[rgb(27_27_32/.1)] bg-slot text-center font-mono text-[8px] leading-[1.4] font-semibold tracking-[.1em] text-slot-ink',
        className,
      )}
    >
      {short}
    </div>
  )
}
