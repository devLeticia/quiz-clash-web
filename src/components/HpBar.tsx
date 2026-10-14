import { cn } from 'cn'
import { HEROES, heroShot } from '@/features/heroes'

const LOW_HP = 30
const LOW_NEON = ['#ff2e63', '#ff4fa0', '#ff2e63']

type HpBarProps = { hp: number; hero: number; offset?: boolean; neutral?: boolean }

export function HpBar({ hp, hero, offset, neutral }: HpBarProps) {
  const low = hp <= LOW_HP

  if (neutral) {
    return (
      <div className="h-2 overflow-hidden rounded bg-track shadow-track">
        <div
          className={cn(
            'h-full transition-[width,background-color] duration-[1100ms,600ms] ease-bar',
            low ? 'animate-hp-pulse bg-danger' : 'bg-ink',
          )}
          style={{ width: `${hp}%` }}
        />
      </div>
    )
  }

  const shot = heroShot(hero)
  const [a, b, c] = low ? LOW_NEON : (HEROES[hero].art?.neon ?? [shot, shot, shot])

  return (
    <div className="h-2 rounded bg-track shadow-track">
      <div
        className={cn(
          'relative h-full overflow-hidden rounded transition-[width] duration-[1100ms] ease-bar',
          low && 'animate-hp-pulse',
        )}
        style={{
          width: `${hp}%`,
          background: `linear-gradient(90deg, ${a}, ${b}, ${c})`,
          boxShadow: hp > 0 ? `0 0 8px ${a}, 0 0 14px ${b}80` : 'none',
        }}
      >
        <div
          className={cn(
            'absolute inset-y-0 left-0 w-1/3 animate-shine bg-linear-to-r from-transparent via-white/70 to-transparent',
            offset && '[animation-delay:-0.9s]',
          )}
        />
      </div>
    </div>
  )
}
