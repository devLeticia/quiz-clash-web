import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { Screen } from '@/components/Screen'
import { TopBar } from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { connectRoom, ROOM_NOT_FOUND, RoomError } from '@/features/duel/room'
import { HeroPicker } from '@/features/setup/HeroPicker'
import { useGame } from '@/stores/game'

function joinErrorKey(error: unknown) {
  if (!(error instanceof RoomError)) return 'errors.generic'
  return error.code === ROOM_NOT_FOUND ? 'join.notFound' : 'join.unavailable'
}

export function JoinPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { setMode } = useGame()
  const [code, setCode] = useState(params.get('code')?.toUpperCase() ?? '')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState<ReturnType<typeof joinErrorKey> | null>(null)

  async function join() {
    setJoining(true)
    setError(null)
    try {
      await connectRoom(code.trim())
      setMode('duel')
      navigate('/lobby')
    } catch (reason) {
      setError(joinErrorKey(reason))
      setJoining(false)
    }
  }

  return (
    <Screen>
      <TopBar
        left={
          <button type="button" onClick={() => navigate('/')}>
            {t('lobby.leave')}
          </button>
        }
        right={t('join.title')}
      />

      <div className="mx-[22px] mt-[22px] flex-none rounded-2xl border border-line bg-surface p-[22px] text-center">
        <p className="font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
          {t('lobby.roomCode')}
        </p>
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="KQ7XM"
          maxLength={5}
          aria-label={t('lobby.roomCode')}
          className="mt-3 h-auto rounded-none border-0 bg-transparent p-0 text-center font-mono text-[46px] leading-none font-bold tracking-[.14em] text-ink placeholder:text-faint focus-visible:ring-0 md:text-[46px]"
        />
      </div>

      <h2 className="mx-[22px] mt-[22px] flex-none text-[15px] leading-none font-semibold">
        {t('home.chooseHero')}
      </h2>
      <HeroPicker />

      <div className="mt-auto flex flex-none flex-col gap-[9px] px-[22px] pb-[22px]">
        {error && <p className="text-center text-[13px] leading-[1.35] text-danger">{t(error)}</p>}
        <Button disabled={code.trim().length < 5 || joining} onClick={join}>
          {t('join.enter')}
        </Button>
      </div>
    </Screen>
  )
}
