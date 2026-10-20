import { cn } from 'cn'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FaceCrop } from '@/components/FaceCrop'
import { HeroBust } from '@/components/HeroBust'
import { Button } from '@/components/ui/button'
import { HEROES } from '@/features/heroes'
import { usePlayers } from '@/stores/game'
import type { BattleState } from './useBattle'

type ResultOverlayProps = {
  state: BattleState
  topic: string
  startedAt: number
  forfeit?: boolean
  note?: string
  notice?: string
  rematchLabel?: string
  rematchDisabled?: boolean
  onRematch?: () => void
  onNewQuiz: () => void
}

function formatTime(ms: number) {
  const seconds = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="text-[22px] leading-none font-extrabold tracking-[-.01em]">{value}</p>
      <p className="mt-1.5 font-mono text-[8px] leading-none font-semibold tracking-[.1em] text-label">
        {label}
      </p>
    </div>
  )
}

export function ResultOverlay({
  state,
  topic,
  startedAt,
  forfeit,
  note,
  notice,
  rematchLabel,
  rematchDisabled,
  onRematch,
  onNewQuiz,
}: ResultOverlayProps) {
  const { t } = useTranslation()
  const { myHero, rivalHero, myName, rivalName } = usePlayers()
  const [duration] = useState(() => Date.now() - startedAt)
  const [copied, setCopied] = useState(false)
  const { result } = state
  const answered = state.questionIndex + 1
  const won = result !== 'lose'

  const mine = {
    hero: myHero,
    name: myName,
    correct: `${state.correctCount}/${answered}`,
    hp: state.myHp,
    dealt: state.dealt,
  }
  const theirs = {
    hero: rivalHero,
    name: rivalName,
    correct: `${state.rivalHits}/${answered}`,
    hp: state.rivalHp,
    dealt: state.rivalDealt,
  }
  const time = formatTime(duration)

  const role = won && forfeit ? t('result.byForfeit') : t('versus.you')
  const rivalLabel =
    result === 'draw' ? t('result.draw') : won ? t('result.defeated') : t('battle.victor')

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])

  async function share() {
    const text = t('result.shareText', { rival: rivalName, topic, correct: mine.correct, time })
    if (navigator.share) {
      await navigator.share({ title: 'Quiz Clash', text }).catch(() => {})
      return
    }
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-1 flex-col items-center justify-center gap-4 px-[30px]"
    >
      <div className="mb-1.5 flex max-w-full flex-col items-center gap-[10px]">
        <h1 className="text-[46px] leading-none font-extrabold tracking-[-.03em]">
          {result === 'draw'
            ? t('result.draw')
            : result === 'win'
              ? t('result.victory')
              : t('result.defeat')}
        </h1>
        <p className="flex max-w-full items-center gap-[10px] font-mono text-[10px] leading-none font-semibold tracking-[.12em] text-label">
          {note ?? (
            <>
              <span className="min-w-0 truncate">{topic.toUpperCase()}</span>
              <span className="size-[3px] flex-none rounded-full bg-[#b4b4ac]" />
              <span className="flex-none">{t('result.minutes', { time })}</span>
            </>
          )}
        </p>
      </div>

      <div className="mb-3.5 flex w-full flex-col gap-2">
        <div className="animate-fade-up overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_8px_20px_rgb(27_27_32/.08)] [animation-duration:.6s] [animation-timing-function:var(--ease-out-soft)]">
          <div className="flex items-center gap-3.5 p-3">
            {won ? (
              <HeroBust
                hero={mine.hero}
                radius={14}
                selected
                flip={HEROES[mine.hero].art?.flip ?? false}
                scale={84 / 132}
                glow={5}
                surface="#fff"
                className="m-1 size-[84px] flex-none"
              />
            ) : (
              <FaceCrop hero={mine.hero} size={84} className="m-1" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[9px] leading-none font-semibold tracking-[.16em] text-label">
                {role}
              </p>
              <p className="mt-1.5 truncate text-[26px] leading-[1.05] font-extrabold tracking-[-.02em]">
                {mine.name}
              </p>
            </div>
            {result === 'win' && (
              <button
                type="button"
                onClick={share}
                className="flex min-h-11 flex-none items-center gap-[7px] self-start rounded-[10px] border border-line-2 bg-[#faf9f6] px-3 font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-ink hover:bg-[#f0eee9]"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M12 3v12" />
                  <path d="M7 8l5-5 5 5" />
                  <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
                </svg>
                {copied ? t('result.copied') : t('result.share')}
              </button>
            )}
          </div>
          <div className="flex gap-2 border-t border-[rgb(27_27_32/.08)] px-3.5 py-3">
            <Stat value={mine.correct} label={t('result.correct')} />
            <Stat value={mine.hp} label={t('result.hpLeft')} />
            <Stat value={mine.dealt} label={t('result.dealt')} />
          </div>
        </div>

        <div className="flex animate-fade-up items-center gap-[10px] rounded-xl border border-[rgb(27_27_32/.1)] py-2 pr-3 pl-2 [animation-delay:.3s] [animation-duration:.6s] [animation-timing-function:var(--ease-out-soft)]">
          <FaceCrop hero={theirs.hero} size={40} mood={won ? 'cry' : 'cheer'} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm leading-none font-semibold text-ink-2">{theirs.name}</p>
            <p className="mt-[5px] font-mono text-[8px] leading-none font-semibold tracking-[.12em] text-faint">
              {rivalLabel}
            </p>
          </div>
          <p className="flex-none font-mono text-[10px] leading-none font-semibold tracking-[.06em] text-label">
            {t('result.loserLine', { correct: theirs.correct, hp: theirs.hp, dealt: theirs.dealt })}
          </p>
        </div>
      </div>

      <div className="flex w-full flex-col gap-[9px]">
        {notice && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-center text-sm font-semibold text-ink"
          >
            {notice}
          </motion.p>
        )}
        {onRematch && (
          <Button
            size="lg"
            disabled={rematchDisabled}
            onClick={onRematch}
            className={cn('text-[17px]', !rematchDisabled && 'motion-safe:animate-pulse-cta')}
          >
            {rematchLabel ?? t('result.playAgain')}
          </Button>
        )}
        <Button variant="outline" size="md" onClick={onNewQuiz} className="text-[17px]">
          {t('result.newQuiz')}
        </Button>
      </div>
    </motion.div>
  )
}
