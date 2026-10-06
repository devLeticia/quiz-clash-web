import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

type InterstitialProps = {
  visible: boolean
  round: number
  total: number
  myShort: string
  rivalShort: string
}

export function Interstitial({ visible, round, total, myShort, rivalShort }: InterstitialProps) {
  const { t } = useTranslation()
  const first = round === 0

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={round}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.45, ease: [0.2, 0.85, 0.2, 1] },
          }}
          exit={{
            opacity: 0,
            y: -14,
            scale: 0.97,
            transition: { duration: 0.6, ease: [0.2, 0.85, 0.2, 1] },
          }}
          className="pointer-events-none absolute top-[324px] right-0 bottom-0 left-0 z-4 flex flex-col items-center justify-center gap-[10px] bg-[rgb(246_245_242/.96)] px-[34px] text-center backdrop-blur-[2px]"
        >
          <p className="font-mono text-[10px] leading-none font-semibold tracking-[.14em] text-data">
            {first
              ? `${myShort} VS ${rivalShort}`
              : t('battle.questionOf', { current: round + 1, total })}
          </p>
          <p className="text-[30px] leading-[1.1] font-extrabold tracking-[-.02em]">
            {first ? t('battle.clashBegins') : t('battle.nextQuestion')}
          </p>
          <p className="text-sm text-label-2">
            {first ? t('battle.clashHint') : t('battle.nextHint')}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
