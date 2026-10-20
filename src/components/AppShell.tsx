import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { AppHeader } from '@/components/AppHeader'
import { Footer } from '@/components/Footer'
import { Intro } from '@/components/Intro'
import { setTrack } from '@/lib/music'

const GAME_ROUTES = ['/versus', '/battle', '/generating']

function fitToScreen() {
  const style = document.documentElement.style
  if (innerWidth < 700 || !matchMedia('(pointer: fine)').matches) {
    style.removeProperty('--qc-zoom')
    style.removeProperty('--qc-h')
    return
  }
  const zoom = Math.max(1, Math.min(innerHeight / 740, (innerWidth - 48) / 390, 1.7))
  style.setProperty('--qc-zoom', String(zoom))
  style.setProperty('--qc-h', `${Math.max(720, Math.min(840, innerHeight / zoom))}px`)
}

export function AppShell() {
  const [intro, setIntro] = useState(true)
  const [introGone, setIntroGone] = useState(false)
  const finishIntro = useCallback(() => setIntro(false), [])
  const { pathname } = useLocation()

  useEffect(() => {
    setTrack(pathname === '/versus' ? 'versus' : pathname === '/battle' ? 'battle' : 'menu')
  }, [pathname])

  useEffect(() => {
    fitToScreen()
    addEventListener('resize', fitToScreen)
    return () => removeEventListener('resize', fitToScreen)
  }, [])

  return (
    <div className="relative flex min-h-(--qc-h) w-[min(390px,100vw)] flex-none [zoom:var(--qc-zoom)] flex-col bg-bg text-ink">
      <AppHeader intro={!introGone} />
      <Outlet context={{ intro: !introGone }} />
      {introGone && !GAME_ROUTES.includes(pathname) && <Footer />}
      <AnimatePresence onExitComplete={() => setIntroGone(true)}>
        {intro && <Intro onDone={finishIntro} />}
      </AnimatePresence>
    </div>
  )
}
