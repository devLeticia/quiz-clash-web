import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

type ResultOverlayProps = {
  result: 'win' | 'lose' | 'draw'
  headline: string
  correct: string
  hpLeft: number
  dealt: number
  rematchLabel?: string
  rematchDisabled?: boolean
  onRematch?: () => void
  onNewQuiz: () => void
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex-1 rounded-xl border border-line-2 bg-surface p-3 text-center">
      <p className="text-2xl leading-none font-extrabold">{value}</p>
      <p className="mt-1.5 font-mono text-[9px] font-semibold tracking-[.1em] text-label">
        {label}
      </p>
    </div>
  )
}

export function ResultOverlay({
  result,
  headline,
  correct,
  hpLeft,
  dealt,
  rematchLabel,
  rematchDisabled,
  onRematch,
  onNewQuiz,
}: ResultOverlayProps) {
  const { t } = useTranslation()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="absolute inset-0 z-5 flex flex-col items-center justify-center gap-4 bg-[rgb(246_245_242/.93)] px-[30px] backdrop-blur-[3px]"
    >
      <p className="font-mono text-[10px] leading-none font-semibold tracking-[.16em] text-label">
        {headline}
      </p>
      <h1 className="text-[44px] leading-none font-extrabold tracking-[-.03em]">
        {result === 'draw'
          ? t('result.draw')
          : result === 'win'
            ? t('result.victory')
            : t('result.defeat')}
      </h1>
      <div className="flex w-full gap-[9px]">
        <Stat value={correct} label={t('result.correct')} />
        <Stat value={hpLeft} label={t('result.hpLeft')} />
        <Stat value={dealt} label={t('result.dealt')} />
      </div>
      <div className="flex w-full flex-col gap-[9px]">
        {onRematch && (
          <Button size="lg" disabled={rematchDisabled} onClick={onRematch}>
            {rematchLabel ?? t('result.rematch')}
          </Button>
        )}
        <Button variant="outline" size="md" onClick={onNewQuiz}>
          {t('result.newQuiz')}
        </Button>
      </div>
    </motion.div>
  )
}
