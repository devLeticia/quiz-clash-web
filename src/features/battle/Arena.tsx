import { cn } from 'cn'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { HeroArt } from '@/components/HeroArt'
import { HpBar } from '@/components/HpBar'
import { HEROES, type Pose } from '@/features/heroes'
import { hpTextColor } from '@/lib/hp'
import type { BattleState } from './useBattle'

type ArenaProps = {
  state: BattleState
  myHero: number
  rivalHero: number
  myName: string
  rivalName: string
}

function HpReadout({ hp, className }: { hp: number; className?: string }) {
  return (
    <span
      className={cn(
        'flex flex-none items-baseline gap-[5px] font-mono text-[13px] leading-none font-semibold whitespace-nowrap text-data',
        className,
      )}
    >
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

type FighterProps = {
  hero: number
  side: 'me' | 'rival'
  hit: boolean
  fallen: boolean
}

function BattlePose({ pose, side, hit, fallen }: Omit<FighterProps, 'hero'> & { pose: Pose }) {
  const shake = side === 'rival' ? 'translateX(-9px) rotate(-3deg)' : 'translateX(8px) rotate(3deg)'
  return (
    <div
      data-hero={side}
      className={cn(
        'pointer-events-none absolute overflow-hidden',
        side === 'rival'
          ? 'top-0 animate-hero-in-right [animation-delay:.1s]'
          : 'bottom-[-26px] animate-hero-in [animation-delay:.75s]',
      )}
      style={{
        [side === 'rival' ? 'right' : 'left']: pose.offset,
        width: pose.width,
        height: Math.round(pose.width * pose.aspect * pose.waist),
      }}
    >
      <div
        className={cn(
          'origin-[50%_54%] bg-contain bg-top bg-no-repeat transition-[transform,filter] duration-450 ease-bar',
          fallen && 'opacity-45 grayscale',
        )}
        style={{
          width: pose.width,
          height: Math.round(pose.width * pose.aspect),
          backgroundImage: `url(${pose.src})`,
          transform:
            [pose.mirror && 'scaleX(-1)', hit && shake].filter(Boolean).join(' ') || 'none',
        }}
      />
    </div>
  )
}

function Fighter({ hero, side, hit, fallen }: FighterProps) {
  const art = HEROES[hero].art
  if (art) return <BattlePose pose={art[side]} side={side} hit={hit} fallen={fallen} />

  const rival = side === 'rival'
  return (
    <motion.div
      data-hero={side}
      animate={hit ? { x: rival ? 9 : -8, rotate: rival ? 3 : -3 } : { x: 0, rotate: 0 }}
      transition={{ duration: rival ? 0.3 : 0.45, ease: rival ? 'easeOut' : [0.2, 0.8, 0.2, 1] }}
      className={cn(
        'absolute size-[120px] transition-[filter] duration-500',
        rival ? 'top-16 right-2' : 'bottom-16 left-1.5',
        fallen && 'opacity-45 grayscale',
      )}
    >
      <HeroArt hero={hero} className="size-full" />
    </motion.div>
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
    <div className="relative mx-[22px] mt-3.5 h-[250px] flex-none">
      <div className="absolute top-0 left-0 z-1 w-[168px] px-0.5">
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

      <Fighter hero={rivalHero} side="rival" hit={shake === 'rival'} fallen={result === 'win'} />
      <Fighter hero={myHero} side="me" hit={shake === 'mine'} fallen={result === 'lose'} />

      <DamagePopup
        damage={state.rivalDamage}
        className="top-24 right-[140px] rotate-[-8deg] text-success-light"
      />
      <DamagePopup
        damage={state.myDamage}
        className="bottom-[140px] left-[140px] rotate-6 text-danger"
      />

      <div className="absolute right-0 bottom-0 z-1 w-[168px] px-0.5">
        <div className="flex items-baseline justify-between gap-[10px]">
          <HpReadout
            hp={state.myHp}
            className="-my-[3px] -ml-1.5 rounded-md bg-[rgb(246_245_242/.92)] px-1.5 py-[3px]"
          />
          <span className="min-w-0 truncate text-right text-base leading-[1.05] font-semibold tracking-[-.015em]">
            {myName}
          </span>
        </div>
        <div className="mt-2">
          <HpBar hp={state.myHp} />
        </div>
        <p className="mt-1.5 text-right font-mono text-[9px] leading-[1.4] font-semibold tracking-[.13em] text-success">
          {myStatus}
        </p>
      </div>
    </div>
  )
}
