import { cn } from 'cn'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { Question } from '@/lib/api'
import { play } from '@/lib/sfx'
import { BATTLE_CONFIG } from './config'
import type { BattleState } from './useBattle'

const ENTER_EASE = [0.2, 0.85, 0.2, 1] as const
const EXIT_EASE = [0.4, 0, 0.7, 0.2] as const

function flip(shown: boolean, exiting: boolean, enterDuration: number, enterFade: number) {
  return {
    initial: { opacity: 0, rotateX: -88 },
    animate: shown ? { opacity: 1, rotateX: 0 } : { opacity: 0, rotateX: exiting ? 82 : -88 },
    transition: exiting
      ? {
          opacity: { duration: 0.5 },
          rotateX: { duration: 0.7, ease: EXIT_EASE },
        }
      : {
          opacity: { duration: enterFade },
          rotateX: { duration: enterDuration, ease: ENTER_EASE },
        },
    style: {
      transformPerspective: 800,
      transformOrigin: exiting ? '50% 100%' : '50% 0%',
      backfaceVisibility: 'hidden' as const,
    },
  }
}

function optionClass(index: number, state: BattleState) {
  const { locked, picked, correctIndex, timeLeft } = state
  if (!locked || (picked === null && timeLeft > 0)) return 'border-line-2 bg-surface text-ink'
  if (picked === index) {
    if (correctIndex === null) return 'border-ink bg-ink font-semibold text-white'
    return index === correctIndex
      ? 'border-success bg-success font-semibold text-white'
      : 'border-danger bg-danger font-semibold text-white'
  }
  if (picked !== null && index === correctIndex) {
    return 'border-[1.5px] border-dashed border-success-light bg-surface font-semibold text-success'
  }
  return 'border-[rgb(27_27_32/.08)] bg-surface text-faint'
}

type QuestionPanelProps = {
  state: BattleState
  question: Question
  onPick: (index: number) => void
}

export function QuestionPanel({ state, question, onPick }: QuestionPanelProps) {
  const { t } = useTranslation()
  const { timeLeft, questionVisible, exiting, revealCount, locked, picked, correctIndex } = state
  const percent = Math.max(0, Math.min(100, (100 * timeLeft) / BATTLE_CONFIG.roundSeconds))
  const answered = locked && picked !== null

  return (
    <div className="relative z-2 mx-[22px] mt-4 mb-[78px] flex min-h-0 flex-1 flex-col gap-[13px] bg-bg">
      <div className="relative -mb-[13px] flex items-center">
        <div className="h-[5px] flex-1 overflow-hidden rounded-[3px] bg-track shadow-track">
          <div
            className={cn(
              'h-full transition-[width,background-color] duration-[100ms,300ms] ease-linear',
              timeLeft <= 3 ? 'bg-danger' : 'bg-ink',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="absolute right-0 bottom-full mb-[3px] font-mono text-[9px] leading-none font-semibold tracking-[.06em] text-label tabular-nums">
          {Math.ceil(timeLeft)}s
        </span>
      </div>

      <motion.p
        {...flip(questionVisible, exiting, 1.2, 0.7)}
        className="m-0 pt-4 text-[22px] leading-[1.26] font-semibold tracking-[-.015em] text-pretty"
      >
        {question.question}
      </motion.p>

      <div className="flex flex-col gap-[9px]">
        {question.options.map((text, index) => {
          const showCorrect = answered && index === correctIndex && picked !== index
          const flash = answered && picked === index && index === correctIndex
          return (
            <motion.button
              key={`${question.id}-${index}`}
              type="button"
              data-option={index}
              disabled={locked}
              onClick={() => {
                play('select')
                onPick(index)
              }}
              {...flip(revealCount > index, exiting, 0.55, 0.34)}
              className={cn(
                'flex min-h-14 items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-base transition-colors duration-250 select-none disabled:cursor-default',
                optionClass(index, state),
                flash && 'animate-option-flash',
                showCorrect && 'animate-reveal-flash',
              )}
            >
              <span
                className={cn(
                  'font-mono text-[10px] font-semibold',
                  answered && picked === index ? 'opacity-80' : !showCorrect && 'text-label-2',
                )}
              >
                {'ABCD'[index]}
              </span>
              {text}
              {showCorrect && (
                <span className="ml-auto font-mono text-[9px] font-semibold tracking-[.12em]">
                  {t('battle.correct')}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
