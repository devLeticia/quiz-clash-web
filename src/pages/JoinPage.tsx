import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { LobbyAvatar } from '@/components/LobbyAvatar'
import { Screen } from '@/components/Screen'
import { TopBar } from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { connectRoom, ROOM_NOT_FOUND, RoomError } from '@/features/duel/room'
import { useGame } from '@/stores/game'

const CODE_LENGTH = 5

function joinErrorKey(error: unknown) {
  if (!(error instanceof RoomError)) return 'errors.generic'
  return error.code === ROOM_NOT_FOUND ? 'join.notFound' : 'join.unavailable'
}

export function JoinPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { nickname, setMode, setNickname } = useGame()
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
            {t('join.back')}
          </button>
        }
        right={t('join.title')}
      />

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-[18px] px-[22px]">
        <div className="rounded-2xl border border-line bg-surface p-[22px] text-center">
          <p className="font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
            {t('join.enterCode')}
          </p>
          <Input
            value={code}
            onChange={(e) =>
              setCode(
                e.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, '')
                  .slice(0, CODE_LENGTH),
              )
            }
            placeholder={'·'.repeat(CODE_LENGTH)}
            maxLength={CODE_LENGTH}
            autoFocus
            aria-label={t('join.enterCode')}
            className="mt-3 h-auto rounded-none border-0 border-b-[1.5px] border-dashed border-b-[rgb(27_27_32/.25)] bg-transparent px-0 pt-1.5 pb-2 text-center font-mono text-[46px] leading-none font-bold tracking-[.14em] text-ink placeholder:text-faint focus-visible:ring-0 md:text-[46px]"
          />
          <p className="mt-3 text-sm leading-[1.3] text-label-2">{t('join.hint')}</p>
        </div>

        <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface px-3.5 py-3">
          <LobbyAvatar hero={null} lit={false} flip={false} />
          <div className="min-w-0 flex-1">
            <Input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={t('lobby.nickname')}
              maxLength={14}
              aria-label={t('lobby.nickname')}
              className="h-auto rounded-none border-0 border-b border-dashed border-b-[rgb(27_27_32/.3)] bg-transparent p-0 pb-[3px] text-base leading-[1.1] font-semibold text-ink placeholder:text-faint focus-visible:border-b-ink focus-visible:ring-0 md:text-base"
            />
            <p className="mt-1.5 font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label">
              {t('join.nickname')}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-none flex-col gap-[9px] px-[22px] pb-[22px]">
        {error && <p className="text-center text-[13px] leading-[1.35] text-danger">{t(error)}</p>}
        <Button disabled={code.length < CODE_LENGTH || !nickname.trim() || joining} onClick={join}>
          {joining ? t('join.joining') : t('join.enter')}
        </Button>
      </div>
    </Screen>
  )
}
