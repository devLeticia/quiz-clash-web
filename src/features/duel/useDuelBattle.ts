import { useEffect, useEffectEvent, useRef, useState } from 'react'
import i18n from '@/i18n'
import { BATTLE_CONFIG } from '@/features/battle/config'
import { drainSteps, VOLLEY_SHOTS, volleyEnd, volleyHit } from '@/features/battle/volley'
import { type BattleState, initialState } from '@/features/battle/useBattle'
import type { Question } from '@/lib/api'
import { type RoundEnd, sendAnswer, serverNow, useRoom } from './room'

const { roundSeconds, revealStagger, strikeGap } = BATTLE_CONFIG

export function useDuelBattle(myName: string, rivalName: string) {
  const { myId, round, answerResult, answered, roundEnd, matchEnd, closed } = useRoom()
  const [state, setState] = useState(initialState)
  const [question, setQuestion] = useState<Question | null>(null)
  const stateRef = useRef(initialState)
  const roundRef = useRef(round)
  const timers = useRef<number[]>([])

  function update(patch: Partial<BattleState>) {
    stateRef.current = { ...stateRef.current, ...patch }
    setState(stateRef.current)
  }

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms))
  }

  function clearTimers() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  useEffect(() => {
    roundRef.current = round
    if (!round) return

    const exitDelay = round.index === 0 ? 0 : 800
    if (round.index > 0) update({ exiting: true, questionVisible: false, revealCount: 0 })
    later(() => {
      setQuestion(round.question)
      update({
        questionIndex: round.index,
        exiting: false,
        revealCount: 0,
        questionVisible: false,
        timeLeft: roundSeconds,
        locked: true,
        picked: null,
        pickedCorrect: null,
        correctIndex: null,
        toast: null,
        myDamage: null,
        rivalDamage: null,
        shake: null,
        interstitial: true,
        rivalAnswered: false,
        awaitingRival: false,
      })
    }, exitDelay)

    const showIn = Math.max(exitDelay + 100, round.shows_at - serverNow())
    later(() => update({ interstitial: false, locked: false }), showIn)
    later(() => update({ questionVisible: true }), showIn + 420)
    const stagger = Math.max(600, revealStagger)
    for (let i = 0; i < 4; i++) {
      later(() => update({ revealCount: i + 1 }), showIn + 1100 + i * stagger)
    }
  }, [round])

  useEffect(() => {
    const clock = window.setInterval(() => {
      const current = roundRef.current
      const s = stateRef.current
      if (!current || s.result || s.interstitial) return
      const left = Math.min(roundSeconds, Math.max(0, (current.ends_at - serverNow()) / 1000))
      const timeLeft = +left.toFixed(1)
      if (timeLeft !== s.timeLeft) update({ timeLeft })
      if (timeLeft <= 0 && !s.locked) {
        update({
          locked: true,
          toast: { main: i18n.t('battle.timeOut'), sub: i18n.t('battle.roundOver') },
        })
      }
    }, 100)
    return () => clearInterval(clock)
  }, [])

  useEffect(() => {
    if (answerResult === null) return
    const s = stateRef.current
    const correct = s.picked === answerResult
    update({
      correctIndex: answerResult,
      correctCount: s.correctCount + (correct ? 1 : 0),
      toast: {
        main: correct ? i18n.t('battle.rightAnswer') : i18n.t('battle.wrongAnswer'),
        sub: s.awaitingRival ? i18n.t('battle.waitingRival') : i18n.t('battle.roundOver'),
      },
    })
  }, [answerResult])

  useEffect(() => {
    if (answered.some((id) => id !== myId)) update({ rivalAnswered: true, awaitingRival: false })
  }, [answered, myId])

  const onRoundEnd = useEffectEvent((roundEnd: RoundEnd) => {
    update({ locked: true, awaitingRival: false, rivalAnswered: false })

    roundEnd.strikes.forEach((strike, i) => {
      later(() => {
        const s = stateRef.current
        const mine = strike.attacker_id === myId
        const name = mine ? myName : rivalName
        const toast = {
          main: i18n.t('battle.strikes', { name, damage: strike.damage }),
          sub: i18n.t('battle.roundOver'),
        }
        const shots = VOLLEY_SHOTS.duel
        const key = mine ? 'rivalHp' : 'myHp'
        update({
          volley: { from: mine ? 'mine' : 'rival', shots, id: (s.volley?.id ?? 0) + 1 },
          pickedCorrect: mine ? true : s.pickedCorrect,
          dealt: mine ? s.dealt + strike.damage : s.dealt,
          rivalHits: mine ? s.rivalHits : s.rivalHits + 1,
          rivalDealt: mine ? s.rivalDealt : s.rivalDealt + strike.damage,
          toast,
        })
        later(
          () =>
            update(
              mine
                ? { rivalDamage: strike.damage, shake: 'rival' }
                : { myDamage: strike.damage, shake: 'mine' },
            ),
          volleyHit,
        )
        drainSteps(
          s[key],
          Math.max(0, s[key] - strike.damage),
          volleyHit,
          volleyEnd(shots),
        ).forEach(([hp, at]) => later(() => update({ [key]: hp }), at))
        later(() => update({ rivalDamage: null, myDamage: null, shake: null }), strikeGap - 50)
      }, i * strikeGap)
    })

    later(() => {
      const hp = Object.entries(roundEnd.hp)
      update({
        myHp: hp.find(([id]) => id === myId)?.[1] ?? stateRef.current.myHp,
        rivalHp: hp.find(([id]) => id !== myId)?.[1] ?? stateRef.current.rivalHp,
      })
    }, roundEnd.strikes.length * strikeGap)
  })

  useEffect(() => {
    if (roundEnd) onRoundEnd(roundEnd)
  }, [roundEnd])

  useEffect(() => {
    if (!matchEnd && !closed) return
    if (stateRef.current.result) return
    clearTimers()
    const result = !matchEnd
      ? 'lose'
      : matchEnd.winner_id === null
        ? 'draw'
        : matchEnd.winner_id === myId
          ? 'win'
          : 'lose'
    update({
      result,
      locked: true,
      toast: null,
      interstitial: false,
      myDamage: null,
      rivalDamage: null,
      shake: null,
    })
  }, [matchEnd, closed, myId])

  useEffect(() => clearTimers, [])

  function pick(optionIndex: number) {
    const s = stateRef.current
    if (s.locked || s.result || !question) return
    update({ locked: true, picked: optionIndex, awaitingRival: !s.rivalAnswered })
    sendAnswer(question.id, optionIndex)
  }

  return {
    state,
    question,
    pick,
    reason: matchEnd?.reason ?? (closed ? 'disconnected' : null),
  }
}
