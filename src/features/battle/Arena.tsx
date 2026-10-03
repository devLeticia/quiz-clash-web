import { cn } from 'cn'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { HeroArt } from '@/components/HeroArt'
import { HpBar } from '@/components/HpBar'
import { hpTextColor } from '@/lib/hp'
import type { BattleState } from './useBattle'

type ArenaProps = {
  state: BattleState
  myHero: number
  rivalHero: number
  myName: string
  rivalName: string
}

function HpReadout({ hp }: { hp: number }) {
  return (
    <span className="flex flex-none items-baseline gap-[5px] font-mono text-[13px] leading-none font-semibold whitespace-nowrap text-data">
      <span className="text-[9px] tracking-[.12em] text-label">HP</span>
      <b className={cn('font-sans text-[17px] font-extrabold', hpTextColor(hp))}>{hp}</b> / 100
    </span>
  )
}

function DamagePopup({ damage, className }: { damage: number | null; className: string }) {
  return (
    <AnimatePresence>
      {damage !== null && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className={cn('pointer-events-none absolute text-[34px] font-extrabold', className)}
        >
          -{damage}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Arena({ state, myHero, rivalHero, myName, rivalName }: ArenaProps) {
  const { t } = useTranslation()
  const { result, interstitial, locked, pickedCorrect, shake, rivalAnswered, awaitingRival } = state

  const rivalStatus = result
    ? result === 'draw'
      ? t('battle.draw')
      : result === 'win'
        ? t('battle.fallen')
        : t('battle.victor')
    : interstitial
      ? t('battle.rivalReady')
      : rivalAnswered
        ? t('battle.rivalAnswered')
        : locked && !awaitingRival
          ? t('battle.roundOver')
          : t('battle.rivalThinking')

  const myStatus = result
    ? result === 'draw'
      ? t('battle.draw')
      : result === 'win'
        ? t('battle.victor')
        : t('battle.fallen')
    : interstitial
      ? t('battle.getReady')
      : awaitingRival
        ? t('battle.waitingRival')
        : locked
          ? pickedCorrect
            ? t('battle.struckFirst')
            : t('battle.noStrike')
          : t('battle.yourTurn')

  return (
    <div className="relative mx-[22px] mt-3.5 h-[330px] flex-none">
      <div className="absolute top-0 left-0 w-[230px] px-0.5">
        <div className="flex items-baseline justify-between gap-[10px]">
          <span className="min-w-0 truncate text-base leading-[1.05] font-semibold tracking-[-.015em]">
            {rivalName}
          </span>
          <HpReadout hp={state.rivalHp} />
        </div>
        <div className="mt-2">
          <HpBar hp={state.rivalHp} />
        </div>
        <p className="mt-1.5 font-mono text-[9px] leading-[1.4] font-semibold tracking-[.13em] text-label">
          {rivalStatus}
        </p>
      </div>

      <motion.div
        animate={shake === 'rival' ? { x: 9, rotate: 3 } : { x: 0, rotate: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={cn(
          'absolute top-16 right-2 size-[120px] transition-[filter] duration-500',
          result === 'win' && 'opacity-45 grayscale',
        )}
      >
        <HeroArt hero={rivalHero} className="size-full" />
      </motion.div>

      <motion.div
        animate={shake === 'mine' ? { x: -8, rotate: -3 } : { x: 0, rotate: 0 }}
        transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn(
          'absolute bottom-16 left-1.5 size-[120px] transition-[filter] duration-500',
          result === 'lose' && 'opacity-45 grayscale',
        )}
      >
        <HeroArt hero={myHero} className="size-full" />
      </motion.div>

      <DamagePopup
        damage={state.rivalDamage}
        className="top-24 right-[140px] rotate-[-8deg] text-success"
      />
      <DamagePopup
        damage={state.myDamage}
        className="bottom-[140px] left-[140px] rotate-6 text-danger"
      />

      <div className="absolute right-0 bottom-0 w-[230px] px-0.5">
        <div className="flex items-baseline justify-between gap-[10px]">
          <HpReadout hp={state.myHp} />
          <span className="min-w-0 truncate text-right text-base leading-[1.05] font-semibold tracking-[-.015em]">
            {myName}
          </span>
        </div>
        <div className="mt-2">
          <HpBar hp={state.myHp} />
        </div>
        <p className="mt-1.5 text-right font-mono text-[9px] leading-[1.4] font-semibold tracking-[.13em] text-success-ink">
          {myStatus}
        </p>
      </div>
    </div>
  )
}
