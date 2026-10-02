import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { HeroArt } from '@/components/HeroArt'
import { RadioGroup } from '@/components/ui/radio-group'
import { HEROES, MACHINE_HERO } from '@/features/heroes'
import { useGame } from '@/stores/game'

export function HeroPicker() {
  const { t } = useTranslation()
  const { hero, setHero } = useGame()

  return (
    <RadioGroup
      aria-label={t('home.chooseHero')}
      value={String(hero)}
      onValueChange={(value) => setHero(Number(value))}
      className="mx-[22px] mt-[10px] flex h-[196px] w-auto flex-none gap-[10px]"
    >
      {HEROES.slice(0, MACHINE_HERO).map((h, index) => (
        <RadioGroupPrimitive.Item
          key={h.name}
          value={String(index)}
          className="group flex min-w-0 flex-1 flex-col gap-[10px] rounded-2xl border border-line bg-surface p-[10px] text-left transition-[border-color,box-shadow] duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/30 data-[state=checked]:border-[1.5px] data-[state=checked]:border-ink data-[state=checked]:shadow-selected"
        >
          <HeroArt hero={index} className="min-h-0 w-full flex-1" />
          <span className="flex items-center justify-between gap-1.5">
            <span className="pl-0.5 text-base leading-none font-semibold tracking-[-.01em] text-label-2 group-data-[state=checked]:text-ink">
              {h.name}
            </span>
            <span className="size-3.5 rounded-full border-[1.5px] border-[rgb(27_27_32/.25)] transition-[border] duration-200 group-data-[state=checked]:border-4 group-data-[state=checked]:border-ink" />
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroup>
  )
}
