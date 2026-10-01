import { Outlet } from 'react-router'

export function AppShell() {
  return (
    <div className="relative flex h-[max(720px,min(820px,100dvh))] w-[min(390px,100vw)] flex-none flex-col overflow-hidden bg-bg text-ink">
      <Outlet />
    </div>
  )
}
