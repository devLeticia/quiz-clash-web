import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { TopBar } from '@/components/TopBar'
import { Arena } from '@/features/battle/Arena'
import { BattleToast } from '@/features/battle/BattleToast'
import { Interstitial } from '@/features/battle/Interstitial'
import { QuestionPanel } from '@/features/battle/QuestionPanel'
import { ResultOverlay } from '@/features/battle/ResultOverlay'
import { useBattle } from '@/features/battle/useBattle'
import { HEROES } from '@/features/heroes'
import { useGame, usePlayers } from '@/stores/game'

export function BattlePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { quiz, roomCode, reset } = useGame()
  const { duel, myHero, rivalHero, myName, rivalName } = usePlayers()
  const { state, question, total, pick } = useBattle(quiz!, myName, rivalName)

  function newQuiz() {
    reset()
    navigate('/')
  }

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
        right={duel ? t('battle.room', { code: roomCode }) : t('battle.vsMachine')}
      />

      <Arena
        state={state}
        myHero={myHero}
        rivalHero={rivalHero}
        myName={myName}
        rivalName={rivalName}
      />

      <QuestionPanel state={state} question={question} onPick={pick} />

      <BattleToast toast={state.interstitial ? null : state.toast} />

      <Interstitial
        visible={state.interstitial && !state.result}
        round={state.questionIndex}
        total={total}
        myShort={HEROES[myHero].short}
        rivalShort={HEROES[rivalHero].short}
      />

      {state.result && (
        <ResultOverlay
          result={state.result}
          loserName={state.result === 'win' ? rivalName : myName}
          correct={`${state.correctCount}/${state.questionIndex + 1}`}
          hpLeft={state.myHp}
          dealt={state.dealt}
          onRematch={() => navigate('/generating')}
          onNewQuiz={newQuiz}
        />
      )}
    </div>
  )
}
