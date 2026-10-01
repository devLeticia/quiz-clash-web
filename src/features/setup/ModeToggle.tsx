import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { RadioGroup } from '@/components/ui/radio-group'
import { useGame, type Mode } from '@/stores/game'

const MODES: { value: Mode; title: string; sub: string }[] = [
  { value: 'solo', title: '1 × Machine', sub: 'PLAY SOLO' },
  { value: 'duel', title: '1 × 1', sub: 'CHALLENGE A FRIEND' },
]

export function ModeToggle() {
  const { mode, setMode } = useGame()

  return (
    <RadioGroup
      aria-label="Game mode"
      value={mode}
      onValueChange={(value) => setMode(value as Mode)}
      className="mt-[3px] flex gap-[9px]"
    >
      {MODES.map((m) => (
        <RadioGroupPrimitive.Item
          key={m.value}
          value={m.value}
          className="flex min-h-16 flex-1 flex-col justify-center rounded-xl border border-line-2 bg-surface px-[13px] py-[10px] text-left text-ink transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/30 data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[state=checked]:text-white"
        >
          <span className="text-base leading-none font-semibold">{m.title}</span>
          <span className="mt-1.5 font-mono text-[9px] leading-none font-semibold tracking-[.12em] opacity-60">
            {m.sub}
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroup>
  )
}
