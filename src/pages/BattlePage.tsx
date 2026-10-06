import { useEffect, useEffectEvent, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { TopBar } from '@/components/TopBar'
import { Arena } from '@/features/battle/Arena'
import { BattleToast } from '@/features/battle/BattleToast'
import { Interstitial } from '@/features/battle/Interstitial'
import { QuestionPanel } from '@/features/battle/QuestionPanel'
import { ResultOverlay } from '@/features/battle/ResultOverlay'
import { type BattleState, useBattle, type Volley } from '@/features/battle/useBattle'
import { fireVolley } from '@/features/battle/volley'
import {
  acceptRematch,
  failRematch,
  leaveRoom,
  requestRematch,
  sendRematchQuiz,
  useMe,
  useRoom,
} from '@/features/duel/room'
import { useDuelBattle } from '@/features/duel/useDuelBattle'
import { HEROES, heroShot } from '@/features/heroes'
import type { Question } from '@/lib/api'
import { generateQuiz, useGame, usePlayers } from '@/stores/game'

type BattleViewProps = {
  state: BattleState
  question: Question | null
  total: number
  roomLabel: string
  onPick: (index: number) => void
  overlay: React.ReactNode
}

function BattleView({ state, question, total, roomLabel, onPick, overlay }: BattleViewProps) {
  const { t } = useTranslation()
  const { myHero, rivalHero, myName, rivalName } = usePlayers()
  const fx = useRef<HTMLDivElement>(null)

  const onVolley = useEffectEvent((volley: Volley) => {
    const layer = fx.current
    const view = layer?.parentElement
    if (!layer || !view) return
    const mine = volley.from === 'mine'
    const source = mine
      ? (view.querySelector(`[data-option="${state.picked}"]`) ??
        view.querySelector('[data-hero="me"]'))
      : view.querySelector('[data-hero="rival"]')
    const target = view.querySelector(mine ? '[data-hero="rival"]' : '[data-hero="me"]')
    if (source && target) {
      fireVolley(layer, source, target, heroShot(mine ? myHero : rivalHero), volley.shots)
    }
  })

  useEffect(() => {
    if (state.volley) onVolley(state.volley)
  }, [state.volley])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar
        left={
          <span>
            {t('battle.question', {
              current: String(state.questionIndex + 1).padStart(2, '0'),
              total: String(total).padStart(2, '0'),
            })}
          </span>
        }
        right={roomLabel}
      />

      <Arena
        state={state}
        myHero={myHero}
        rivalHero={rivalHero}
        myName={myName}
        rivalName={rivalName}
      />

      {question && <QuestionPanel state={state} question={question} onPick={onPick} />}

      <div ref={fx} className="pointer-events-none absolute inset-0 z-3 overflow-hidden" />

      <BattleToast toast={state.interstitial ? null : state.toast} />

      <Interstitial
        visible={state.interstitial && !state.result}
        round={state.questionIndex}
        total={total}
        myShort={HEROES[myHero].short}
        rivalShort={HEROES[rivalHero].short}
      />

      {state.result && overlay}
    </div>
  )
}

function SoloBattle() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { quiz, reset } = useGame()
  const { myName, rivalName } = usePlayers()
  const { state, question, total, pick } = useBattle(quiz!, myName, rivalName)

  function newQuiz() {
    reset()
    navigate('/')
  }

  return (
    <BattleView
      state={state}
      question={question}
      total={total}
      roomLabel={t('battle.vsMachine')}
      onPick={pick}
      overlay={
        state.result && (
          <ResultOverlay
            result={state.result}
            headline={t('result.fell', {
              name: (state.result === 'win' ? rivalName : myName).toUpperCase(),
            })}
            correct={`${state.correctCount}/${state.questionIndex + 1}`}
            hpLeft={state.myHp}
            dealt={state.dealt}
            onRematch={() => navigate('/generating')}
            onNewQuiz={newQuiz}
          />
        )
      }
    />
  )
}

function DuelBattle() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { material, reset, setQuiz } = useGame()
  const { code, total, startsAt, rematch, rematchBy, opponentLeft, myId } = useRoom()
  const { me } = useMe()
  const { myName, rivalName } = usePlayers()
  const { state, question, pick, reason } = useDuelBattle(myName, rivalName)
  const matchStartsAt = useRef(startsAt)
  const generating = useRef(false)
  const host = me?.host ?? false

  useEffect(() => {
    if (startsAt !== matchStartsAt.current) navigate('/versus')
  }, [startsAt, navigate])

  useEffect(() => {
    if (rematch !== 'generating' || !host || !material || generating.current) return
    generating.current = true
    generateQuiz(material).then(
      (quiz) => {
        setQuiz(quiz)
        sendRematchQuiz(quiz.id, quiz.token)
      },
      () => {
        generating.current = false
        failRematch()
      },
    )
  }, [rematch, host, material, setQuiz])

  function newQuiz() {
    leaveRoom()
    reset()
    navigate('/')
  }

  const headline =
    reason === 'forfeit'
      ? t('result.fled')
      : reason === 'disconnected'
        ? t('result.disconnected')
        : state.result === 'draw'
          ? t('result.bothStanding')
          : t('result.fell', {
              name: (state.result === 'win' ? rivalName : myName).toUpperCase(),
            })

  const canRequest = state.result !== 'win'
  const rematchButton =
    opponentLeft || reason === 'forfeit' || reason === 'disconnected'
      ? null
      : rematch === 'generating'
        ? { label: t('result.generating'), disabled: true }
        : rematch === 'requested' && rematchBy === myId
          ? { label: t('result.rematchRequested'), disabled: true }
          : rematch === 'requested'
            ? { label: t('result.acceptRematch'), onClick: acceptRematch }
            : canRequest
              ? {
                  label: t(rematch === 'failed' ? 'result.rematchFailed' : 'result.requestRematch'),
                  onClick: requestRematch,
                }
              : null

  return (
    <BattleView
      state={state}
      question={question}
      total={total}
      roomLabel={t('battle.room', { code })}
      onPick={pick}
      overlay={
        state.result && (
          <ResultOverlay
            result={state.result}
            headline={headline}
            correct={`${state.correctCount}/${state.questionIndex + 1}`}
            hpLeft={state.myHp}
            dealt={state.dealt}
            rematchLabel={rematchButton?.label}
            rematchDisabled={rematchButton?.disabled}
            onRematch={rematchButton ? (rematchButton.onClick ?? (() => {})) : undefined}
            onNewQuiz={newQuiz}
          />
        )
      }
    />
  )
}

export function BattlePage() {
  const { duel } = usePlayers()
  return duel ? <DuelBattle /> : <SoloBattle />
}
