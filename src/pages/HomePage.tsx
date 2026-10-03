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
        <div className="flex-none text-center">
          <h1 className="text-[30px] leading-none font-extrabold tracking-[.04em] whitespace-nowrap">
            QUIZ CLASH
          </h1>
          <p className="mt-2 font-mono text-[9px] leading-none font-semibold tracking-[.22em] text-label">
            {t('home.tagline')}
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
