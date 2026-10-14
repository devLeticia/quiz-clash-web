import { useEffect } from 'react'
import { setTrack } from '@/lib/music'
import { play } from '@/lib/sfx'
import type { BattleState } from './useBattle'

export function useBattleSounds(state: BattleState) {
  const {
    interstitial,
    result,
    questionVisible,
    revealCount,
    pickedCorrect,
    volley,
    toast,
    locked,
  } = state
  const second = Math.ceil(state.timeLeft)
  const showRound = interstitial && !result

  useEffect(() => {
    const timers = [
      setTimeout(() => play('hero-enter-1'), 100),
      setTimeout(() => play('hero-enter-2'), 750),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (showRound) play('round')
  }, [showRound])

  useEffect(() => {
    if (questionVisible) play('question')
  }, [questionVisible])

  useEffect(() => {
    if (revealCount > 0) play('reveal')
  }, [revealCount])

  useEffect(() => {
    if (!locked && second > 0 && second <= 3) play('tick')
  }, [second, locked])

  useEffect(() => {
    if (pickedCorrect !== null) play(pickedCorrect ? 'correct' : 'wrong')
  }, [pickedCorrect])

  useEffect(() => {
    if (volley) play('laser')
  }, [volley])

  useEffect(() => {
    if (toast) play('toast')
  }, [toast])

  useEffect(() => {
    if (!result) return
    play(result)
    setTrack('result')
  }, [result])
}
