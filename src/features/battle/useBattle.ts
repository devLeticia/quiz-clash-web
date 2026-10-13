import { useEffect, useEffectEvent, useRef, useState } from 'react'
import i18n from '@/i18n'
import { type AnswerResult, submitAnswer } from '@/lib/api'
import { randomBetween } from '@/lib/random'
import type { Quiz } from '@/stores/game'
import { BATTLE_CONFIG, BOT_ANSWER_RANGE } from './config'
import { drainSteps, VOLLEY_SHOTS, volleyEnd, volleyHit } from './volley'

export type Toast = { main: string; sub: string }

export type Volley = { from: 'mine' | 'rival'; shots: number; id: number }

export type BattleState = {
  questionIndex: number
  myHp: number
  rivalHp: number
  revealCount: number
  questionVisible: boolean
  timeLeft: number
  locked: boolean
  picked: number | null
  pickedCorrect: boolean | null
  correctIndex: number | null
  toast: Toast | null
  myDamage: number | null
  rivalDamage: number | null
  shake: 'mine' | 'rival' | null
  result: 'win' | 'lose' | 'draw' | null
  correctCount: number
  dealt: number
  rivalHits: number
  rivalDealt: number
  interstitial: boolean
  exiting: boolean
  rivalAnswered: boolean
  awaitingRival: boolean
  volley: Volley | null
}

const { baseDamage, speedBonus, roundSeconds, botDifficulty, botAccuracy, revealStagger } =
  BATTLE_CONFIG

export const initialState: BattleState = {
  questionIndex: 0,
  myHp: 100,
  rivalHp: 100,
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
  result: null,
  correctCount: 0,
  dealt: 0,
  rivalHits: 0,
  rivalDealt: 0,
  interstitial: true,
  exiting: false,
  rivalAnswered: false,
  awaitingRival: false,
  volley: null,
}

export function useBattle(quiz: Quiz) {
  const { questions } = quiz
  const [state, setState] = useState(initialState)
  const stateRef = useRef(initialState)
  const timers = useRef<number[]>([])
  const clock = useRef<number | undefined>(undefined)
  const round = useRef({ mine: false, rival: false, ended: false })
  const busyUntil = useRef(0)

  function update(patch: Partial<BattleState>) {
    stateRef.current = { ...stateRef.current, ...patch }
    setState(stateRef.current)
  }

  function later(fn: () => void, ms: number) {
    const timer = window.setTimeout(fn, ms)
    timers.current.push(timer)
    return timer
  }

  function drain(key: 'myHp' | 'rivalHp', from: number, to: number, end: number) {
    drainSteps(from, to, volleyHit, end).forEach(([hp, at]) =>
      later(() => update({ [key]: hp }), at),
    )
  }

  function clearAll() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    clearInterval(clock.current)
  }

  function startRound() {
    clearInterval(clock.current)
    round.current = { mine: false, rival: false, ended: false }
    update({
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
    later(() => {
      update({ interstitial: false })
      beginQuestion()
    }, 2000)
  }

  function beginQuestion() {
    later(() => update({ questionVisible: true }), 420)
    const stagger = Math.max(600, revealStagger)
    for (let i = 0; i < 4; i++) {
      later(() => update({ revealCount: i + 1 }), 1100 + i * stagger)
    }
    const allIn = 1100 + 3 * stagger + 550
    later(() => {
      update({ locked: false })
      startClock()
    }, allIn)
    const [min, max] = BOT_ANSWER_RANGE[botDifficulty]
    later(rivalAnswer, allIn + randomBetween(min, max))
  }

  function startClock() {
    clearInterval(clock.current)
    clock.current = window.setInterval(() => {
      const s = stateRef.current
      if (s.result || round.current.ended) return
      const timeLeft = Math.max(0, +(s.timeLeft - 0.1).toFixed(1))
      update({ timeLeft })
      if (timeLeft <= 0) timeUp()
    }, 100)
  }

  function timeUp() {
    clearInterval(clock.current)
    round.current.rival = true
    if (stateRef.current.picked === null) {
      round.current.mine = true
      update({
        locked: true,
        awaitingRival: false,
        toast: { main: i18n.t('battle.timeOut'), sub: i18n.t('battle.roundOver') },
      })
    }
    settle()
  }

  function settle() {
    const r = round.current
    if (!r.mine || !r.rival || r.ended) return
    r.ended = true
    clearInterval(clock.current)
    update({ locked: true, awaitingRival: false })
    later(next, Math.max(0, busyUntil.current - Date.now()) + 1200)
  }

  function queueStrike(from: 'mine' | 'rival', damage: number) {
    const now = Date.now()
    const delay = Math.max(0, busyUntil.current - now)
    const shots = VOLLEY_SHOTS[from]
    const end = volleyEnd(shots)
    busyUntil.current = now + delay + end + 300
    later(() => {
      const s = stateRef.current
      if (s.result) return
      const mine = from === 'mine'
      const key = mine ? 'rivalHp' : 'myHp'
      const hp = Math.max(0, s[key] - damage)
      update({ volley: { from, shots, id: (s.volley?.id ?? 0) + 1 } })
      later(
        () =>
          update(
            mine ? { rivalDamage: damage, shake: 'rival' } : { myDamage: damage, shake: 'mine' },
          ),
        volleyHit,
      )
      drain(key, s[key], hp, end)
      later(() => update({ myDamage: null, rivalDamage: null, shake: null }), end + 300)
      if (hp <= 0) {
        clearInterval(clock.current)
        round.current.ended = true
        update({ locked: true })
        later(() => finish(mine ? 'win' : 'lose'), end + 700)
      }
    }, delay)
  }

  async function pick(optionIndex: number) {
    const before = stateRef.current
    if (before.locked || before.result) return
    update({ locked: true, picked: optionIndex, awaitingRival: !round.current.rival })
    const current = round.current

    let answer: AnswerResult
    try {
      answer = await submitAnswer(
        quiz.id,
        quiz.token,
        questions[before.questionIndex].id,
        optionIndex,
      )
    } catch {
      if (stateRef.current.result || current !== round.current) return
      current.mine = true
      update({ toast: { main: i18n.t('battle.connectionError'), sub: i18n.t('battle.roundOver') } })
      settle()
      return
    }

    const s = stateRef.current
    if (s.result || current !== round.current) return
    const correctOptionIndex = answer.correct_option_index
    const correct = optionIndex === correctOptionIndex
    current.mine = true
    update({
      pickedCorrect: correct,
      correctIndex: correctOptionIndex,
      correctCount: s.correctCount + (correct ? 1 : 0),
    })
    if (correct && !current.ended) {
      const damage =
        baseDamage + Math.round((speedBonus * Math.max(0, before.timeLeft)) / roundSeconds)
      update({ dealt: stateRef.current.dealt + damage })
      queueStrike('mine', damage)
    }
    settle()
  }

  function rivalAnswer() {
    const s = stateRef.current
    if (s.result || round.current.rival || round.current.ended) return
    round.current.rival = true
    update({ rivalAnswered: true, awaitingRival: false })
    if (Math.random() < botAccuracy) {
      const damage = baseDamage + Math.round(randomBetween(0, speedBonus))
      update({ rivalHits: s.rivalHits + 1, rivalDealt: s.rivalDealt + damage })
      queueStrike('rival', damage)
    }
    settle()
  }

  function next() {
    const s = stateRef.current
    if (s.result) return
    const questionIndex = s.questionIndex + 1
    if (questionIndex >= questions.length) {
      finish(s.myHp > s.rivalHp ? 'win' : s.myHp < s.rivalHp ? 'lose' : 'draw')
      return
    }
    clearInterval(clock.current)
    update({ exiting: true, questionVisible: false, revealCount: 0 })
    later(() => {
      update({ questionIndex, exiting: false })
      startRound()
    }, 800)
  }

  function finish(result: 'win' | 'lose' | 'draw') {
    clearAll()
    update({ result, locked: true, toast: null })
  }

  const onStart = useEffectEvent(startRound)
  const onStop = useEffectEvent(clearAll)

  useEffect(() => {
    onStart()
    return () => onStop()
  }, [])

  return {
    state,
    question: questions[state.questionIndex],
    total: questions.length,
    pick,
  }
}
