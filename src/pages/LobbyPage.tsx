import { cn } from 'cn'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { HeroArt } from '@/components/HeroArt'
import { Screen } from '@/components/Screen'
import { TopBar } from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { HEROES, rivalHeroIndex } from '@/features/heroes'
import { useGame } from '@/stores/game'

function Thumb({ hero }: { hero: number | null }) {
  return (
    <div className="flex size-[52px] flex-none items-center justify-center overflow-hidden rounded-[10px] bg-[#faf9f6]">
      {hero !== null && <HeroArt hero={hero} className="size-11" />}
    </div>
  )
}

export function LobbyPage() {
  const navigate = useNavigate()
  const { hero, nickname, setNickname, roomCode, rival, setRival, reset } = useGame()
  const [copied, setCopied] = useState<'code' | 'link' | null>(null)

  useEffect(() => {
    if (rival) return
    const timer = setTimeout(() => setRival({ nickname: 'Rafa', hero: rivalHeroIndex(hero) }), 2400)
    return () => clearTimeout(timer)
  }, [rival, hero, setRival])

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(null), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy(kind: 'code' | 'link') {
    const text = kind === 'code' ? roomCode : `${window.location.origin}/room/${roomCode}`
    await navigator.clipboard.writeText(text)
    setCopied(kind)
  }

  function leave() {
    reset()
    navigate('/')
  }

  return (
    <Screen>
      <TopBar
        left={
          <button type="button" onClick={leave}>
            ‹ LEAVE
          </button>
        }
        right="1V1 LOBBY"
      />

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-[18px] px-[22px]">
        <div className="rounded-2xl border border-line bg-surface p-[22px] text-center">
          <p className="font-mono text-[9px] leading-none font-semibold tracking-[.2em] text-label">
            ROOM CODE
          </p>
          <p className="mt-3 font-mono text-[46px] leading-none font-bold tracking-[.14em]">
            {roomCode}
          </p>
          <p className="mt-3 text-sm leading-[1.3] text-label-2">
            Share this code with a friend. You both get the same quiz.
          </p>
          <div className="mt-4 flex gap-[9px]">
            <Button variant="outline" size="sm" onClick={() => copy('code')}>
              {copied === 'code' ? 'Copied' : 'Copy code'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => copy('link')}>
              {copied === 'link' ? 'Link copied' : 'Share link'}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-[9px]">
          <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface px-3.5 py-3">
            <Thumb hero={hero} />
            <div className="min-w-0 flex-1">
              <Input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={HEROES[hero].name}
                maxLength={14}
                aria-label="Your nickname"
                className="h-auto rounded-none border-0 border-b border-dashed border-b-[rgb(27_27_32/.3)] bg-transparent p-0 pb-[3px] text-base leading-[1.1] font-semibold text-ink placeholder:text-faint focus-visible:border-b-ink focus-visible:ring-0 md:text-base"
              />
              <p className="mt-1.5 font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label">
                YOUR NICKNAME · {HEROES[hero].short} · HOST
              </p>
            </div>
            <span className="font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-success">
              READY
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
            <Thumb hero={rival ? rival.hero : null} />
            <div className="flex-1">
              <p className="text-base leading-none font-semibold">
                {rival ? rival.nickname : 'Empty seat'}
              </p>
              <p className="mt-1.5 font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label">
                {rival ? `${HEROES[rival.hero].short} · GUEST` : 'WAITING FOR SOMEONE TO JOIN'}
              </p>
            </div>
            <span
              className={cn(
                'font-mono text-[9px] leading-none font-semibold tracking-[.12em]',
                rival ? 'text-success' : 'text-faint',
              )}
            >
              {rival ? 'READY' : '· · ·'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-none px-[22px] pb-[22px]">
        <Button disabled={!rival} onClick={() => navigate('/versus')}>
          {rival ? 'To the arena' : 'Waiting for rival…'}
        </Button>
      </div>
    </Screen>
  )
}
