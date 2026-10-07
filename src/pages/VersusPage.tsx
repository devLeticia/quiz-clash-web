import { cn } from 'cn'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { HeroBust } from '@/components/HeroBust'
import { HpBar } from '@/components/HpBar'
import { Screen } from '@/components/Screen'
import { TopBar } from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { BATTLE_CONFIG } from '@/features/battle/config'
import { serverNow, useRoom } from '@/features/duel/room'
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
          <HpBar hp={100} fillClassName="bg-ink" />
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

  return <Button disabled>{t('versus.startsIn', { seconds: Math.max(0, seconds) })}</Button>
}

export function VersusPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { material, quiz } = useGame()
  const { code, title, total, startsAt } = useRoom()
  const { duel, myHero, rivalHero, myName, rivalName } = usePlayers()

  return (
    <Screen>
      <TopBar
        left={<span>{duel ? t('versus.duel', { code }) : t('versus.solo')}</span>}
        right={t('versus.matchFound')}
      />

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 px-[22px]">
        <h1 className="mb-[22px] animate-fade-up text-center text-[28px] leading-[1.1] font-extrabold tracking-[-.02em] text-balance [animation-duration:.6s] [animation-timing-function:var(--ease-out-soft)]">
          {t('versus.title')}
        </h1>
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
        <p className="text-center text-[13px] leading-[1.35] text-label-2">{t('versus.hint')}</p>
        {duel && startsAt ? (
          <Countdown startsAt={startsAt} />
        ) : (
          <Button onClick={() => navigate('/battle')}>{t('versus.begin')}</Button>
        )}
      </div>
    </Screen>
  )
}
