import { cn } from 'cn'
import { hpBarColor } from '@/lib/hp'

export function HpBar({ hp, fillClassName }: { hp: number; fillClassName?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded bg-track shadow-track">
      <div
        className={cn(
          'h-full transition-[width,background-color] duration-[1100ms,600ms] ease-bar',
          fillClassName ?? hpBarColor(hp),
        )}
        style={{ width: `${hp}%` }}
      />
    </div>
  )
}
