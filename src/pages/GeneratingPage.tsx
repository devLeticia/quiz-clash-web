import { cn } from 'cn'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Screen } from '@/components/Screen'
import { Button } from '@/components/ui/button'
import {
  createParticipant,
  createQuizFromFile,
  createQuizFromText,
  errorKey,
  QUESTION_COUNT,
} from '@/lib/api'
import { type Material, materialLabel, type Quiz, useGame } from '@/stores/game'

const steps = ['generating.reading', 'generating.extracting', 'generating.writing'] as const

async function generateQuiz(material: Material): Promise<Quiz> {
  const created =
    material.type === 'file'
      ? await createQuizFromFile(material.file)
      : await createQuizFromText(material.text)
  const token = await createParticipant(created.quiz_id)
  return { id: created.quiz_id, token, warning: created.warning, questions: created.questions }
}

export function GeneratingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { material, mode, setQuiz, setRival } = useGame()
  const request = useRef<Promise<Quiz> | null>(null)
  const [quiz, setReadyQuiz] = useState<Quiz | null>(null)
  const [error, setError] = useState<ReturnType<typeof errorKey> | null>(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    request.current ??= generateQuiz(material!)
    let cancelled = false
    request.current.then(
      (result) => !cancelled && setReadyQuiz(result),
      (reason: unknown) => !cancelled && setError(errorKey(reason)),
    )
    return () => {
      cancelled = true
    }
  }, [material])

  useEffect(() => {
    if (error) return

    if (step < steps.length - 1 || (step === steps.length - 1 && quiz)) {
      const timer = setTimeout(() => setStep(step + 1), 900)
      return () => clearTimeout(timer)
    }

    if (!quiz) return
    const timer = setTimeout(() => {
      setQuiz(quiz)
      setRival(null)
      navigate(mode === 'duel' ? '/lobby' : '/versus')
    }, 700)
    return () => clearTimeout(timer)
  }, [step, quiz, error, mode, navigate, setQuiz, setRival])

  if (error) {
    return (
      <Screen className="justify-center gap-[26px] px-[30px]">
        <div className="flex flex-col items-center gap-3.5">
          <p className="font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
            {t('generating.failed')}
          </p>
          <h1 className="max-w-full text-center text-[22px] leading-[1.2] font-extrabold tracking-[-.02em] break-words">
            {t(error)}
          </h1>
        </div>
        <Button onClick={() => navigate('/')}>{t('generating.back')}</Button>
      </Screen>
    )
  }

  return (
    <Screen className="justify-center gap-[26px] px-[30px]">
      <div className="flex flex-col items-center gap-3.5">
        <p className="font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
          {t('generating.building')}
        </p>
        <h1 className="max-w-full text-center text-[26px] leading-[1.15] font-extrabold tracking-[-.02em] break-words">
          {materialLabel(material)}
        </h1>
      </div>

      <ol className="flex flex-col gap-3">
        {steps.map((key, index) => {
          const done = step > index
          const active = step === index
          return (
            <li
              key={key}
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
                {t(key, { total: QUESTION_COUNT })}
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
        {step >= steps.length ? t('generating.ready') : t('generating.footer')}
      </p>
    </Screen>
  )
}
