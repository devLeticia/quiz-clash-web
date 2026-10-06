import { CaretDown } from '@phosphor-icons/react'
import { cn } from 'cn'
import { DropdownMenu } from 'radix-ui'
import br from 'flag-icons/flags/1x1/br.svg'
import es from 'flag-icons/flags/1x1/es.svg'
import us from 'flag-icons/flags/1x1/us.svg'
import { type Language, useSettings } from '@/stores/settings'

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'EN', label: 'English', flag: us },
  { code: 'PT', label: 'Português', flag: br },
  { code: 'ES', label: 'Español', flag: es },
]

function Flag({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt=""
      className="size-[14px] flex-none rounded-[3px] outline outline-1 -outline-offset-1 outline-line"
    />
  )
}

export function LanguagePicker() {
  const { language, setLanguage } = useSettings()
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex h-[30px] items-center gap-[5px] px-0.5 font-mono text-[10px] leading-none font-semibold tracking-[.08em] text-label outline-none">
        <Flag src={current.flag} />
        {current.code}
        <CaretDown size={8} weight="bold" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 flex min-w-[120px] flex-col gap-0.5 rounded-xl border border-line bg-surface p-1 shadow-[0_8px_20px_rgb(27_27_32/.14)]"
        >
          {LANGUAGES.map((l) => (
            <DropdownMenu.Item
              key={l.code}
              onSelect={() => setLanguage(l.code)}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-lg px-[10px] py-[9px] text-ink outline-none data-highlighted:bg-slot',
                l.code === language && 'bg-slot',
              )}
            >
              <Flag src={l.flag} />
              <span className="font-mono text-[10px] leading-none font-semibold tracking-[.08em]">
                {l.code}
              </span>
              <span className="text-[13px] leading-none text-label">{l.label}</span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
