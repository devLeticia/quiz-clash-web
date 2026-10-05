import { AnimatePresence } from 'motion/react'
import { useCallback, useState } from 'react'
import { Outlet } from 'react-router'
import { Intro } from '@/components/Intro'

export function AppShell() {
  const [intro, setIntro] = useState(true)
  const finishIntro = useCallback(() => setIntro(false), [])

  return (
    <div className="relative flex h-[max(720px,min(820px,100dvh))] w-[min(390px,100vw)] flex-none flex-col overflow-hidden bg-bg text-ink">
      <Outlet />
      <AnimatePresence>{intro && <Intro onDone={finishIntro} />}</AnimatePresence>
    </div>
  )
}
