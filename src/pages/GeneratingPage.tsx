import { cn } from 'cn'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Screen } from '@/components/Screen'
import { mockGenerateQuiz } from '@/mocks/quiz'
import { materialLabel, useGame } from '@/stores/game'

export function GeneratingPage() {
  const navigate = useNavigate()
  const { material, mode, setQuiz, setRival } = useGame()
  const [quiz] = useState(() => mockGenerateQuiz(material!))
  const [step, setStep] = useState(0)

  const steps = [
    'Reading the material',
    'Extracting key concepts',
    `Writing ${quiz.questions.length} questions`,
  ]

  useEffect(() => {
    if (step < steps.length) {
      const timer = setTimeout(() => setStep(step + 1), 900)
      return () => clearTimeout(timer)
    }

    const timer = setTimeout(() => {
      setQuiz(quiz)
      setRival(null)
      navigate(mode === 'duel' ? '/lobby' : '/versus')
    }, 700)
    return () => clearTimeout(timer)
  }, [step, steps.length, quiz, mode, navigate, setQuiz, setRival])

  return (
    <Screen className="justify-center gap-[26px] px-[30px]">
      <div className="flex flex-col items-center gap-3.5">
        <p className="font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
          BUILDING YOUR QUIZ
        </p>
        <h1 className="max-w-full text-center text-[26px] leading-[1.15] font-extrabold tracking-[-.02em] break-words">
          {materialLabel(material)}
        </h1>
      </div>

      <ol className="flex flex-col gap-3">
        {steps.map((label, index) => {
          const done = step > index
          const active = step === index
          return (
            <li
              key={label}
              className={cn(
                'flex items-center gap-3 transition-opacity duration-400',
                !done && !active && 'opacity-40',
              )}
            >
              <span
                className={cn(
                  'flex size-[26px] flex-none items-center justify-center rounded-full border font-mono text-xs leading-none font-semibold transition-colors duration-300',
                  done
                    ? 'border-success bg-success text-white'
                    : 'border-line-2 bg-surface text-label',
                )}
              >
                {done ? '✓' : active ? '›' : '·'}
              </span>
              <span
                className={cn(
                  'text-base',
                  active && 'font-semibold',
                  done ? 'text-ink-2' : 'text-ink',
                )}
              >
                {label}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="h-[5px] overflow-hidden rounded-[3px] bg-track shadow-track">
        <div
          className="h-full bg-ink transition-[width] duration-800 ease-bar"
          style={{ width: `${(step / steps.length) * 100}%` }}
        />
      </div>

      <p className="text-center font-mono text-[9px] leading-none font-semibold tracking-[.14em] text-faint">
        {step >= steps.length ? 'READY' : 'QUESTIONS COME STRAIGHT FROM YOUR MATERIAL'}
      </p>
    </Screen>
  )
}
