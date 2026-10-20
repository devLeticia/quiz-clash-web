import { cn } from 'cn'
import { LanguagePicker } from '@/features/settings/LanguagePicker'
import { SoundToggles } from '@/features/settings/SoundToggles'

export function AppHeader({ intro }: { intro: boolean }) {
  function enter(delay: number, className: string, animation = 'motion-safe:animate-rise-in') {
    if (intro) return { className: cn(className, 'opacity-0') }
    return { className: cn(className, animation), style: { animationDelay: `${delay}s` } }
  }

  return (
    <header className="flex flex-none items-start gap-1 px-[22px] pt-[22px]">
      <div {...enter(0.1, 'flex min-w-0 flex-1 justify-start')}>
        <SoundToggles />
      </div>
      <h1 {...enter(0, 'flex-none', 'motion-safe:animate-logo-in')}>
        <img src="/logos/logo-horizontal.svg" alt="Quiz Clash" className="h-auto w-[200px]" />
      </h1>
      <div {...enter(0.1, 'flex min-w-0 flex-1 justify-end')}>
        <LanguagePicker />
      </div>
    </header>
  )
}
