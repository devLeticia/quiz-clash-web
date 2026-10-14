import { cn } from 'cn'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Headline } from '@/components/Headline'
import { HeroBust } from '@/components/HeroBust'
import { HpBar } from '@/components/HpBar'
import { Screen } from '@/components/Screen'
import { TopBar } from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { BATTLE_CONFIG } from '@/features/battle/config'
import { serverNow, useRoom } from '@/features/duel/room'
import { play } from '@/lib/sfx'
import { materialLabel, useGame, usePlayers } from '@/stores/game'

function Fighter({
  hero,
  role,
  name,
  mirrored,
  className,
}: {
  hero: number
  role: string
  name: string
  mirrored?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-3.5', mirrored && 'flex-row-reverse', className)}>
      <HeroBust
        hero={hero}
        radius={14}
        selected
        flip={!!mirrored}
        className="size-[132px] flex-none"
      />
      <div className={cn('min-w-0 flex-1', mirrored && 'text-right')}>
        <p className="font-mono text-[9px] leading-none font-semibold tracking-[.16em] text-label">
          {role}
        </p>
        <p className="mt-1.5 truncate text-2xl leading-[1.05] font-extrabold tracking-[-.02em]">
          {name}
        </p>
        <div className="mt-[10px]">
          <HpBar hp={100} hero={hero} offset={mirrored} />
        </div>
        <p className="mt-1.5 font-mono text-[10px] leading-none font-semibold tracking-[.1em] text-data">
          HP 100 / 100
        </p>
      </div>
    </div>
  )
}

function Countdown({ startsAt }: { startsAt: number }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [seconds, setSeconds] = useState(() => Math.ceil((startsAt - serverNow()) / 1000))

  useEffect(() => {
    const timer = setInterval(() => {
      const left = startsAt - serverNow()
      setSeconds(Math.ceil(left / 1000))
      if (left <= 0) navigate('/battle')
    }, 100)
    return () => clearInterval(timer)
  }, [startsAt, navigate])

  useEffect(() => {
    if (seconds > 0 && seconds <= 3) play('tick')
  }, [seconds])

  return <Button disabled>{t('versus.startsIn', { seconds: Math.max(0, seconds) })}</Button>
}

export function VersusPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { material, quiz } = useGame()
  const { code, title, total, startsAt } = useRoom()
  const { duel, myHero, rivalHero, myName, rivalName } = usePlayers()

  useEffect(() => {
    const timers = [
      setTimeout(() => play('hero-enter-1'), 150),
      setTimeout(() => play('hero-enter-2'), 550),
      setTimeout(() => play('versus'), 1050),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <Screen>
      <TopBar
        left={<span>{duel ? t('versus.duel', { code }) : t('battle.vsMachine')}</span>}
        right={t('versus.matchFound')}
      />

      <Headline text={t('versus.headline')} />

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 px-[22px]">
        <Fighter
          hero={myHero}
          role={t('versus.you')}
          name={myName}
          className="animate-from-right [animation-delay:.15s]"
        />
        <p className="animate-vs-pop text-center text-[40px] leading-none font-extrabold tracking-[.06em] [animation-delay:1.05s]">
          VS
        </p>
        <Fighter
          hero={rivalHero}
          role={duel ? t('versus.rival') : t('versus.machine')}
          name={rivalName}
          mirrored
          className="animate-from-left [animation-delay:.55s]"
        />
        <div className="mt-3.5 flex animate-fade-up justify-between gap-3 border-t border-line pt-3.5 font-mono text-[10px] leading-[1.4] font-semibold tracking-[.1em] text-data [animation-delay:1.45s]">
          <span className="min-w-0 truncate">{duel ? title : materialLabel(material)}</span>
          <span className="flex-none">
            {t('versus.questions', {
              total: duel ? total : quiz?.questions.length,
              seconds: BATTLE_CONFIG.roundSeconds,
            })}
          </span>
        </div>
      </div>

      <div className="flex flex-none flex-col gap-3 px-[22px] pb-[22px]">
        {quiz?.warning && (
          <p className="text-center text-[13px] leading-[1.35] text-label-2">{quiz.warning}</p>
        )}
        <div className="flex animate-fade-up items-start gap-3 rounded-2xl border border-line bg-white px-3.5 py-3 [animation-delay:1.6s]">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="mt-px flex-none text-ink"
          >
            <path d="M9 18h6" />
            <path d="M10 22h4" />
            <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
          </svg>
          <p className="min-w-0 flex-1 text-[15px] leading-[1.3] font-semibold tracking-[-.01em] text-ink">
            {t('versus.hint')}
          </p>
        </div>
        {duel && startsAt ? (
          <Countdown startsAt={startsAt} />
        ) : (
          <Button onClick={() => navigate('/battle')} className="motion-safe:animate-pulse-cta">
            {t('versus.begin')}
          </Button>
        )}
      </div>
    </Screen>
  )
}
