import { useRive } from '@rive-app/react-canvas'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const LETTER_DELAY = 0.035
const HOLD = 1000

export function Intro({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation()
  const tagline = t('home.tagline')
  const [logoDone, setLogoDone] = useState(false)
  const { RiveComponent } = useRive({
    src: '/rive/logo.riv',
    stateMachines: 'State Machine 1',
    autoplay: true,
    onStateChange: (event) => {
      if ((event.data as string[]).includes('idle')) setLogoDone(true)
    },
    onLoadError: onDone,
  })

  useEffect(() => {
    if (!logoDone) return
    const timer = setTimeout(onDone, tagline.length * LETTER_DELAY * 1000 + HOLD)
    return () => clearTimeout(timer)
  }, [logoDone, tagline, onDone])

  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-bg pb-32"
    >
      <RiveComponent aria-label="Quiz Clash" className="aspect-[326/247] w-[330px]" />
      <p className="-mt-14 h-3 font-tagline text-[12px] leading-none font-semibold tracking-[.32em] whitespace-nowrap text-ink">
        {logoDone &&
          [...tagline].map((letter, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * LETTER_DELAY, duration: 0.2 }}
              className="inline-block whitespace-pre"
            >
              {letter}
            </motion.span>
          ))}
      </p>
    </motion.div>
  )
}
