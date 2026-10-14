import { cn } from 'cn'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { HeroBust } from '@/components/HeroBust'
import { RadioGroup } from '@/components/ui/radio-group'
import { HEROES, MACHINE_HERO } from '@/features/heroes'
import { play } from '@/lib/sfx'
import { useGame } from '@/stores/game'

export function HeroPicker() {
  const { t } = useTranslation()
  const { hero, setHero } = useGame()

  return (
    <RadioGroup
      aria-label={t('home.chooseHero')}
      value={String(hero)}
      onValueChange={(value) => {
        play('pick')
        setHero(Number(value))
      }}
      className="mx-[22px] mt-9 flex h-32 w-auto flex-none gap-5"
    >
      {HEROES.slice(0, MACHINE_HERO).map((h, index) => {
        const selected = hero === index
        const flip = h.art?.flip ?? false
        return (
          <RadioGroupPrimitive.Item
            key={h.name}
            value={String(index)}
            className={cn(
              'relative min-w-0 flex-1 rounded-2xl transition-transform duration-250 ease-out-soft outline-none focus-visible:ring-3 focus-visible:ring-ring/30',
              selected ? 'z-2 -translate-y-[3px]' : 'z-1',
            )}
          >
            <HeroBust
              hero={index}
              radius={16}
              selected={selected}
              flip={flip}
              className="size-full"
            />
            <span
              className={cn(
                'absolute bottom-2.5 z-3 rounded-[6px] px-2.5 py-1.5 text-sm leading-none font-semibold tracking-[-.01em] transition-colors duration-200',
                flip ? 'right-2.5' : 'left-2.5',
                selected ? 'text-white' : 'bg-white/92 text-ink-2',
              )}
              style={{ background: selected ? h.art?.ink : undefined }}
            >
              {h.name}
            </span>
          </RadioGroupPrimitive.Item>
        )
      })}
    </RadioGroup>
  )
}
