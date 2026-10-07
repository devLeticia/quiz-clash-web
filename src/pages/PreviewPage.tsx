import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ResultOverlay } from '@/features/battle/ResultOverlay'
import { RivalLeftOverlay } from '@/features/battle/RivalLeftOverlay'
import { type BattleState, initialState } from '@/features/battle/useBattle'
import { BattleView } from '@/pages/BattlePage'
import { usePlayers } from '@/stores/game'

const finished: BattleState = {
  ...initialState,
  interstitial: false,
  locked: true,
  questionIndex: 3,
  correctCount: 3,
}

const STATES: Record<string, BattleState> = {
  victory: {
    ...finished,
    result: 'win',
    myHp: 46,
    rivalHp: 0,
    dealt: 100,
    rivalHits: 2,
    rivalDealt: 54,
  },
  defeat: {
    ...finished,
    result: 'lose',
    myHp: 0,
    rivalHp: 38,
    dealt: 62,
    rivalHits: 4,
    rivalDealt: 100,
  },
  draw: {
    ...finished,
    result: 'draw',
    myHp: 40,
    rivalHp: 40,
    dealt: 60,
    rivalHits: 3,
    rivalDealt: 60,
  },
  'rival-left': {
    ...finished,
    questionIndex: 2,
    correctCount: 2,
    result: 'win',
    myHp: 72,
    rivalHp: 50,
    dealt: 50,
    rivalHits: 1,
    rivalDealt: 28,
  },
}

export function PreviewPage() {
  const { screen = 'victory' } = useParams()
  const navigate = useNavigate()
  const { rivalName } = usePlayers()
  const [startedAt] = useState(() => Date.now() - 134000)
  const [claimed, setClaimed] = useState(false)
  const state = STATES[screen] ?? STATES.victory
  const rivalLeft = screen === 'rival-left'

  return (
    <BattleView
      state={state}
      question={null}
      total={6}
      roomLabel="PREVIEW"
      onPick={() => {}}
      overlay={
        rivalLeft && !claimed ? (
          <RivalLeftOverlay
            rivalName={rivalName}
            onClaim={() => setClaimed(true)}
            onLeave={() => navigate('/')}
          />
        ) : (
          <ResultOverlay
            state={state}
            topic="Cell biology"
            startedAt={startedAt}
            forfeit={rivalLeft}
            onRematch={() => navigate('/')}
            onNewQuiz={() => navigate('/')}
          />
        )
      }
    />
  )
}
