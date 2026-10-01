export function TopBar({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="flex flex-none items-center justify-between px-[22px] pt-6 font-mono text-[10px] leading-none font-semibold tracking-[.14em] text-label">
      {left}
      <span>{right}</span>
    </div>
  )
}
