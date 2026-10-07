import { useEffect, useEffectEvent, useRef, useState } from 'react'
import i18n from '@/i18n'
import { type AnswerResult, submitAnswer } from '@/lib/api'
import { randomBetween } from '@/lib/random'
import type { Quiz } from '@/stores/game'
import { BATTLE_CONFIG, BOT_STRIKE_RANGE } from './config'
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

const { baseDamage, roundSeconds, botDifficulty, revealStagger } = BATTLE_CONFIG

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

export function useBattle(quiz: Quiz, myName: string, rivalName: string) {
  const { questions } = quiz
  const [state, setState] = useState(initialState)
  const stateRef = useRef(initialState)
  const timers = useRef<number[]>([])
  const clock = useRef<number | undefined>(undefined)
  const rivalTimer = useRef<number | undefined>(undefined)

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
    })
    later(() => {
      update({ interstitial: false })
      beginQuestion()
    }, 2000)
  }

  function beginQuestion() {
    update({ locked: false })
    later(() => update({ questionVisible: true }), 420)
    const stagger = Math.max(600, revealStagger)
    for (let i = 0; i < 4; i++) {
      later(() => update({ revealCount: i + 1 }), 1100 + i * stagger)
    }
    const allIn = 1100 + 3 * stagger + 550
    later(startClock, allIn)
    scheduleRivalStrike(allIn)
  }

  function scheduleRivalStrike(delay: number) {
    const [min, max] = BOT_STRIKE_RANGE[botDifficulty]
    rivalTimer.current = later(rivalStrike, delay + randomBetween(min, max))
  }

  function startClock() {
    clearInterval(clock.current)
    clock.current = window.setInterval(() => {
      const s = stateRef.current
      if (s.locked || s.result) return
      const timeLeft = Math.max(0, +(s.timeLeft - 0.1).toFixed(1))
      update({ timeLeft })
      if (timeLeft <= 0) timeUp()
    }, 100)
  }

  function timeUp() {
    if (stateRef.current.locked) return
    clearInterval(clock.current)
    update({
      locked: true,
      toast: { main: i18n.t('battle.timeOut'), sub: i18n.t('battle.roundOver') },
    })
    later(next, 2000)
  }

  async function pick(optionIndex: number) {
    const before = stateRef.current
    if (before.locked || before.result) return
    update({ locked: true, picked: optionIndex })

    let answer: AnswerResult
    try {
      answer = await submitAnswer(
        quiz.id,
        quiz.token,
        questions[before.questionIndex].id,
        optionIndex,
      )
    } catch {
      if (stateRef.current.result) return
      update({ toast: { main: i18n.t('battle.connectionError'), sub: i18n.t('battle.roundOver') } })
      later(next, 2000)
      return
    }

    const s = stateRef.current
    if (s.result) return
    const correctOptionIndex = answer.correct_option_index
    const correct = optionIndex === correctOptionIndex

    if (!correct) {
      update({
        pickedCorrect: false,
        correctIndex: correctOptionIndex,
        toast: { main: i18n.t('battle.wrongAnswer'), sub: i18n.t('battle.rivalMayStrike') },
      })
      later(next, 2000)
      return
    }

    clearTimeout(rivalTimer.current)
    clearInterval(clock.current)
    const damage = baseDamage + Math.round((10 * Math.max(0, s.timeLeft)) / roundSeconds)
    const rivalHp = Math.max(0, s.rivalHp - damage)
    const end = volleyEnd(VOLLEY_SHOTS.mine)
    update({
      pickedCorrect: true,
      correctIndex: correctOptionIndex,
      volley: { from: 'mine', shots: VOLLEY_SHOTS.mine, id: (s.volley?.id ?? 0) + 1 },
      correctCount: s.correctCount + 1,
      dealt: s.dealt + damage,
      toast: {
        main: i18n.t('battle.strikes', { name: myName, damage }),
        sub: i18n.t('battle.rivalAnswering'),
      },
    })
    later(() => update({ rivalDamage: damage, shake: 'rival' }), volleyHit)
    drain('rivalHp', s.rivalHp, rivalHp, end)
    later(() => update({ rivalDamage: null, shake: null }), end + 300)
    later(() => (rivalHp <= 0 ? finish('win') : next()), end + 900)
  }

  function rivalStrike() {
    const s = stateRef.current
    if (s.locked || s.result) return
    const damage = Math.floor(randomBetween(18, 26))
    const myHp = Math.max(0, s.myHp - damage)
    const end = volleyEnd(VOLLEY_SHOTS.rival)
    update({
      volley: { from: 'rival', shots: VOLLEY_SHOTS.rival, id: (s.volley?.id ?? 0) + 1 },
      rivalHits: s.rivalHits + 1,
      rivalDealt: s.rivalDealt + damage,
      toast: {
        main: i18n.t('battle.strikes', { name: rivalName, damage }),
        sub: i18n.t('battle.youCanAnswer'),
      },
    })
    later(() => update({ myDamage: damage, shake: 'mine' }), volleyHit)
    drain('myHp', s.myHp, myHp, end)
    later(() => update({ myDamage: null, shake: null }), end + 300)
    if (myHp <= 0) {
      clearInterval(clock.current)
      update({ locked: true })
      later(() => finish('lose'), end + 700)
    }
  }

  function next() {
    const s = stateRef.current
    const questionIndex = s.questionIndex + 1
    if (questionIndex >= questions.length) {
      finish(s.myHp >= s.rivalHp ? 'win' : 'lose')
      return
    }
    clearInterval(clock.current)
    update({ exiting: true, questionVisible: false, revealCount: 0 })
    later(() => {
      update({ questionIndex, exiting: false })
      startRound()
    }, 800)
  }

  function finish(result: 'win' | 'lose') {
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
