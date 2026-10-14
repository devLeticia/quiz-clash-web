import { cn } from 'cn'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useOutletContext } from 'react-router'
import { Screen } from '@/components/Screen'
import { Button } from '@/components/ui/button'
import { leaveRoom } from '@/features/duel/room'
import { HeroPicker } from '@/features/setup/HeroPicker'
import { MaterialPicker } from '@/features/setup/MaterialPicker'
import { LanguagePicker } from '@/features/settings/LanguagePicker'
import { SoundToggles } from '@/features/settings/SoundToggles'
import { ModeToggle } from '@/features/setup/ModeToggle'
import { hasMaterial, useGame } from '@/stores/game'

const ENTER_DELAYS = [0, 0.1, 0.3, 0.55, 0.8, 1.05]

function Step({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <h2 className="flex items-baseline gap-2">
      <span className="font-mono text-[10px] leading-none font-bold tracking-[.08em] text-faint">
        {number}
      </span>
      <span className="text-[15px] leading-none font-semibold">{children}</span>
    </h2>
  )
}

export function HomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const ready = useGame((s) => hasMaterial(s.material))

  const { intro } = useOutletContext<{ intro: boolean }>()

  useEffect(() => leaveRoom(), [])

  function enter(step: number, className: string, animation = 'motion-safe:animate-rise-in') {
    if (intro) return { className: cn(className, 'opacity-0') }
    return {
      className: cn(className, animation),
      style: { animationDelay: `${ENTER_DELAYS[step]}s` },
    }
  }

  return (
    <Screen>
      <header className="flex flex-none items-start gap-1 px-[22px] pt-[22px]">
        <div {...enter(1, 'flex min-w-0 flex-1 justify-start')}>
          <SoundToggles />
        </div>
        <h1 {...enter(0, 'flex-none', 'motion-safe:animate-logo-in')}>
          <img src="/logos/logo-horizontal.svg" alt="Quiz Clash" className="h-auto w-[200px]" />
        </h1>
        <div {...enter(1, 'flex min-w-0 flex-1 justify-end')}>
          <LanguagePicker />
        </div>
      </header>

      <div {...enter(2, 'flex-none')}>
        <div className="mx-[22px] mt-3.5">
          <Step number="01">{t('home.chooseHero')}</Step>
        </div>
        <HeroPicker />
      </div>

      <div className="mx-[22px] my-4 flex min-h-0 flex-1 flex-col gap-[10px]">
        <div className="h-1.5" />
        <div {...enter(3, 'flex flex-col gap-[10px]')}>
          <Step number="02">{t('home.faceRival')}</Step>
          <ModeToggle />
        </div>
        <div className="h-[10px]" />
        <div {...enter(4, 'flex flex-col gap-[10px]')}>
          <Step number="03">{t('home.pickMaterial')}</Step>
          <MaterialPicker />
        </div>

        <div {...enter(5, 'mt-auto flex flex-col gap-[9px]')}>
          <Button
            disabled={!ready}
            data-sfx="build"
            onClick={() => navigate('/generating')}
            className={cn('text-[17px]', ready && 'motion-safe:animate-pulse-cta')}
          >
            {t('home.build')}
          </Button>
          <Link
            to="/join"
            className="flex min-h-11 items-center justify-center text-[17px] leading-none font-semibold text-ink underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 hover:decoration-[rgb(27_27_32/.4)]"
          >
            {t('home.haveCode')}
          </Link>
        </div>
      </div>
    </Screen>
  )
}
