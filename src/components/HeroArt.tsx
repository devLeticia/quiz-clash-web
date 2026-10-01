import { cn } from 'cn'
import { HEROES } from '@/features/heroes'

export function HeroArt({ hero, className }: { hero: number; className?: string }) {
  const { short, image } = HEROES[hero]

  if (image) {
    return <img src={image} alt={HEROES[hero].name} className={cn('object-contain', className)} />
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
