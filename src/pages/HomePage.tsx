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
            <img src="/logos/logo-horizontal.svg" alt="Quiz Clash" className="h-[30px] w-auto" />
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

      <h2 className="mx-[22px] mt-[22px] flex-none text-[15px] leading-none font-semibold">
        {t('home.chooseHero')}
      </h2>
      <HeroPicker />

      <div className="mx-[22px] my-4 flex min-h-0 flex-1 flex-col gap-[10px]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] leading-none font-semibold">{t('home.pickMaterial')}</h2>
          <span className="font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-faint">
            {t('home.required')}
          </span>
        </div>
        <MaterialPicker />
        <ModeToggle />

        <div className="mt-auto flex flex-col gap-[9px]">
          <Button disabled={!ready} onClick={() => navigate('/generating')}>
            {t('home.build')}
          </Button>
          {!ready && (
            <p className="text-center font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-faint">
              {t('home.needMaterial')}
            </p>
          )}
          <Link
            to="/join"
            className="text-center font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label underline underline-offset-2"
          >
            {t('home.haveCode')}
          </Link>
        </div>
      </div>
    </Screen>
  )
}
