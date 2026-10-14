import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

function Counter() {
  const [count, setCount] = useState(3)

  useEffect(() => {
    const timer = setInterval(() => setCount((c) => Math.max(1, c - 1)), 600)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="relative size-16">
      <AnimatePresence>
        <motion.span
          key={count}
          initial={{ opacity: 0, scale: 1.8, rotate: -25 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.6, rotate: 15 }}
          transition={{ duration: 0.3, ease: [0.2, 0.85, 0.2, 1] }}
          className="absolute inset-0 flex items-center justify-center text-[56px] leading-none font-extrabold tabular-nums"
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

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
          {first ? <p className="text-sm text-label-2">{t('battle.clashHint')}</p> : <Counter />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
