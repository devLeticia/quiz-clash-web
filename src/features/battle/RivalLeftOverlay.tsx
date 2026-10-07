import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

type RivalLeftOverlayProps = {
  rivalName: string
  onClaim: () => void
  onLeave: () => void
}

export function RivalLeftOverlay({ rivalName, onClaim, onLeave }: RivalLeftOverlayProps) {
  const { t } = useTranslation()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="absolute inset-0 z-7 flex flex-col bg-[rgb(246_245_242/.95)] px-[22px] pb-[22px] backdrop-blur-[3px]"
    >
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <div className="relative mb-6 flex animate-fade-up flex-col gap-2 rounded-2xl border border-line bg-surface py-5 pr-[18px] pl-[132px] shadow-[0_8px_20px_rgb(27_27_32/.08)] [animation-timing-function:var(--ease-out-soft)]">
          <p className="font-mono text-[9px] leading-none font-semibold tracking-[.16em] text-label">
            {t('rivalLeft.kicker')}
          </p>
          <h1 className="text-[26px] leading-[1.1] font-extrabold tracking-[-.02em] text-balance">
            {t('rivalLeft.title', { name: rivalName })}
          </h1>
          <p className="text-sm leading-[1.35] text-pretty text-label-2">{t('rivalLeft.body')}</p>
          <img
            src="/mascot/dragon-puzzled.webp"
            alt=""
            className="pointer-events-none absolute -bottom-6 -left-[30px] h-[158px] w-[168px] animate-fade-up object-contain object-bottom-left [animation-delay:.2s] [animation-duration:.6s] [animation-timing-function:var(--ease-out-soft)]"
          />
        </div>
      </div>
      <div className="mt-[18px] flex flex-none flex-col gap-[9px]">
        <Button size="lg" onClick={onClaim} className="text-[17px]">
          {t('rivalLeft.claim')}
        </Button>
        <Button variant="outline" size="md" onClick={onLeave} className="text-[17px]">
          {t('rivalLeft.leave')}
        </Button>
      </div>
    </motion.div>
  )
}
