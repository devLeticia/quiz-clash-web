import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { RadioGroup } from '@/components/ui/radio-group'
import { play } from '@/lib/sfx'
import { useGame, type Mode } from '@/stores/game'

const MODES = [
  { value: 'solo', title: 'mode.soloTitle', sub: 'mode.soloSub' },
  { value: 'duel', title: 'mode.duelTitle', sub: 'mode.duelSub' },
] as const

export function ModeToggle() {
  const { t } = useTranslation()
  const { mode, setMode } = useGame()

  return (
    <RadioGroup
      aria-label={t('mode.label')}
      value={mode}
      onValueChange={(value) => {
        play('pick')
        setMode(value as Mode)
      }}
      className="flex gap-[9px]"
    >
      {MODES.map((m) => (
        <RadioGroupPrimitive.Item
          key={m.value}
          value={m.value}
          className="flex min-h-16 flex-1 flex-col justify-center rounded-xl border border-line-2 bg-surface px-[13px] py-[10px] text-left text-ink transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/30 data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[state=checked]:text-white"
        >
          <span className="text-base leading-none font-semibold">{t(m.title)}</span>
          <span className="mt-1.5 font-mono text-[9px] leading-none font-semibold tracking-[.12em] opacity-60">
            {t(m.sub)}
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroup>
  )
}
