import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { Screen } from '@/components/Screen'
import { Button } from '@/components/ui/button'
import { leaveRoom } from '@/features/duel/room'
import { HeroPicker } from '@/features/setup/HeroPicker'
import { MaterialPicker } from '@/features/setup/MaterialPicker'
import { LanguagePicker } from '@/features/settings/LanguagePicker'
import { SoundToggles } from '@/features/settings/SoundToggles'
import { ModeToggle } from '@/features/setup/ModeToggle'
import { hasMaterial, useGame } from '@/stores/game'

function WavyLine() {
  return (
    <svg
      viewBox="0 3 94 3"
      preserveAspectRatio="none"
      fill="none"
      className="h-[3px] min-w-3 flex-1"
      aria-hidden
    >
      <path
        d="M0.0214844 4.2893C6.33021 4.01948 11.3772 3.58777 17.6859 3.91155C23.9946 4.23533 29.0416 5.04478 35.3503 4.721C41.6591 4.39722 46.706 3.6957 53.0148 3.96552C59.3235 4.23533 65.6322 4.88289 71.9409 4.61307C79.5114 4.34326 85.8201 3.91155 94.0215 4.2893"
        stroke="currentColor"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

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

  useEffect(() => leaveRoom(), [])

  return (
    <Screen>
      <header className="flex flex-none items-start gap-1 px-[22px] pt-[22px]">
        <div className="flex min-w-0 flex-1 justify-start">
          <SoundToggles />
        </div>
        <div className="flex flex-none flex-col items-center">
          <h1>
            <img src="/logos/logo-horizontal.svg" alt="Quiz Clash" className="h-auto w-[200px]" />
          </h1>
          <p className="mt-2 flex w-0 min-w-full items-center gap-1.5 font-tagline text-[10px] leading-none font-semibold tracking-[.15em] whitespace-nowrap text-label">
            <WavyLine />
            {t('home.tagline')}
            <WavyLine />
          </p>
        </div>
        <div className="flex min-w-0 flex-1 justify-end">
          <LanguagePicker />
        </div>
      </header>

      <div className="mx-[22px] mt-3.5 flex-none">
        <Step number="01">{t('home.chooseHero')}</Step>
      </div>
      <HeroPicker />

      <div className="mx-[22px] my-4 flex min-h-0 flex-1 flex-col gap-[10px]">
        <div className="h-1.5" />
        <Step number="02">{t('home.pickMaterial')}</Step>
        <MaterialPicker />
        <div className="h-[10px]" />
        <Step number="03">{t('home.faceRival')}</Step>
        <ModeToggle />

        <div className="mt-auto flex flex-col gap-[9px]">
          <Button disabled={!ready} onClick={() => navigate('/generating')}>
            {t('home.build')}
          </Button>
          <Link
            to="/join"
            className="flex min-h-11 items-center justify-center text-[15px] leading-none font-semibold text-ink underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 hover:decoration-[rgb(27_27_32/.4)]"
          >
            {t('home.haveCode')}
          </Link>
        </div>
      </div>
    </Screen>
  )
}
