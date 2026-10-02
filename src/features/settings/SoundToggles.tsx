import { MusicNotes, SpeakerHigh, SpeakerX } from '@phosphor-icons/react'
import { cn } from 'cn'
import { useTranslation } from 'react-i18next'
import { useSettings } from '@/stores/settings'

const toggleClass = (on: boolean) =>
  cn(
    'relative flex h-[30px] w-6 items-center justify-center transition-colors duration-200',
    on ? 'text-label' : 'text-[#b4b4ac]',
  )

export function SoundToggles() {
  const { t } = useTranslation()
  const { music, sfx, toggleMusic, toggleSfx } = useSettings()

  return (
    <div className="flex">
      <button
        type="button"
        title={t('sound.music')}
        aria-pressed={music}
        onClick={toggleMusic}
        className={toggleClass(music)}
      >
        <MusicNotes size={16} weight="bold" />
        {!music && (
          <svg
            viewBox="0 0 16 16"
            className="absolute size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
          >
            <path d="M2 2l12 12" />
          </svg>
        )}
      </button>
      <button
        type="button"
        title={t('sound.sfx')}
        aria-pressed={sfx}
        onClick={toggleSfx}
        className={toggleClass(sfx)}
      >
        {sfx ? <SpeakerHigh size={16} weight="bold" /> : <SpeakerX size={16} weight="bold" />}
      </button>
    </div>
  )
}
