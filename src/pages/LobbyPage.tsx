import { cn } from 'cn'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Headline } from '@/components/Headline'
import { LobbyAvatar } from '@/components/LobbyAvatar'
import { Screen } from '@/components/Screen'
import { TopBar } from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { leaveRoom, sendProfile, startMatch, useMe, useRoom } from '@/features/duel/room'
import { HEROES, rivalHeroIndex } from '@/features/heroes'
import { play } from '@/lib/sfx'
import { useGame } from '@/stores/game'

export function LobbyPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { hero, nickname, setHero, setNickname, reset } = useGame()
  const { code, startsAt, closed } = useRoom()
  const { me, rival } = useMe()
  const host = me?.host ?? false
  const meReady = host || !!nickname.trim()
  const rivalReady = !!rival && (rival.host || !!rival.nickname.trim())
  const [copied, setCopied] = useState<'code' | 'link' | null>(null)
  const [starting, setStarting] = useState(false)

  const hostHero = me && !host ? rival?.hero : undefined

  const rivalId = rival?.id
  const lastRivalId = useRef(rivalId)
  useEffect(() => {
    if (host && rivalId && rivalId !== lastRivalId.current) play('rival-joined')
    lastRivalId.current = rivalId
  }, [host, rivalId])

  useEffect(() => {
    if (hostHero !== undefined) setHero(rivalHeroIndex(hostHero))
  }, [hostHero, setHero])

  useEffect(() => {
    sendProfile(nickname.trim(), hero)
  }, [nickname, hero])

  useEffect(() => {
    if (startsAt) navigate('/versus')
  }, [startsAt, navigate])

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(null), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy(kind: 'code' | 'link') {
    const text = kind === 'code' ? code : `${window.location.origin}/join?code=${code}`
    await navigator.clipboard.writeText(text)
    setCopied(kind)
  }

  function leave() {
    leaveRoom()
    reset()
    navigate('/')
  }

  function start() {
    setStarting(true)
    startMatch()
  }

  if (closed) {
    return (
      <Screen className="justify-center gap-[26px] px-[30px]">
        <p className="text-center font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
          {t('lobby.closed')}
        </p>
        <Button onClick={leave}>{t('generating.back')}</Button>
      </Screen>
    )
  }

  return (
    <Screen>
      <TopBar
        left={
          <button type="button" onClick={leave}>
            {t('lobby.leave')}
          </button>
        }
        right={t('lobby.title')}
      />

      <Headline text={t(host ? 'lobby.headline' : 'lobby.guestHeadline')} />

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-[18px] px-[22px]">
        <div className="rounded-2xl border border-line bg-surface p-[22px] text-center">
          <p className="font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
            {t('lobby.roomCode')}
          </p>
          <p className="mt-3 font-mono text-[46px] leading-none font-bold tracking-[.14em]">
            {code}
          </p>
          <p className="mt-3 text-sm leading-[1.3] text-label-2">{t('lobby.share')}</p>
          <div className="mt-4 flex gap-[9px]">
            <Button variant="outline" size="sm" onClick={() => copy('code')}>
              {copied === 'code' ? t('lobby.copied') : t('lobby.copyCode')}
            </Button>
            <Button variant="outline" size="sm" onClick={() => copy('link')}>
              {copied === 'link' ? t('lobby.linkCopied') : t('lobby.shareLink')}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-[9px]">
          <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface px-3.5 py-3">
            <LobbyAvatar hero={hero} lit flip={false} />
            <div className="min-w-0 flex-1">
              <Input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={HEROES[hero].name}
                maxLength={14}
                aria-label={t('lobby.nickname')}
                className="h-auto rounded-none border-0 border-b border-dashed border-b-[rgb(27_27_32/.3)] bg-transparent p-0 pb-[3px] text-base leading-[1.1] font-semibold text-ink placeholder:text-faint focus-visible:border-b-ink focus-visible:ring-0 md:text-base"
              />
              <p className="mt-1.5 font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label">
                {t(host ? 'lobby.host' : 'lobby.youGuest', { hero: HEROES[hero].short })}
              </p>
            </div>
            <span
              className={cn(
                'font-mono text-[9px] leading-none font-semibold tracking-[.12em]',
                meReady ? 'text-success-light' : 'text-faint',
              )}
            >
              {meReady ? t('lobby.ready') : '· · ·'}
            </span>
          </div>

          <div
            className={cn(
              'flex items-center gap-3 rounded-[14px] px-3.5 py-3 transition-colors duration-300',
              rival
                ? 'border border-line bg-surface'
                : 'border-[1.5px] border-dashed border-[rgb(27_27_32/.22)] bg-transparent',
            )}
          >
            <LobbyAvatar hero={rival ? rival.hero : rivalHeroIndex(hero)} lit={!!rival} flip />
            <div className="flex-1">
              <p className="text-base leading-none font-semibold">
                {rival ? rival.nickname || HEROES[rival.hero].name : t('lobby.emptySeat')}
              </p>
              <p className="mt-1.5 font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label">
                {rival
                  ? t(rival.host ? 'lobby.rivalHost' : 'lobby.guest', {
                      hero: HEROES[rival.hero].short,
                    })
                  : t('lobby.waitingJoin')}
              </p>
            </div>
            <span
              className={cn(
                'font-mono text-[9px] leading-none font-semibold tracking-[.12em]',
                rivalReady ? 'text-success-light' : 'text-faint',
              )}
            >
              {rivalReady ? t('lobby.ready') : '· · ·'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-none px-[22px] pb-[22px]">
        {host ? (
          <Button
            disabled={!rivalReady || starting}
            onClick={start}
            className={cn(rivalReady && !starting && 'motion-safe:animate-pulse-cta')}
          >
            {rivalReady
              ? t('lobby.toArena')
              : rival
                ? t('lobby.waitingRivalName')
                : t('lobby.waitingRival')}
          </Button>
        ) : (
          <Button disabled>{t('lobby.waitingHost')}</Button>
        )}
      </div>
    </Screen>
  )
}
