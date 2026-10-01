import { useNavigate } from 'react-router'
import { Screen } from '@/components/Screen'
import { Button } from '@/components/ui/button'
import { HeroPicker } from '@/features/setup/HeroPicker'
import { MaterialPicker } from '@/features/setup/MaterialPicker'
import { ModeToggle } from '@/features/setup/ModeToggle'
import { hasMaterial, useGame } from '@/stores/game'

export function HomePage() {
  const navigate = useNavigate()
  const ready = useGame((s) => hasMaterial(s.material))

  return (
    <Screen>
      <header className="flex-none px-[22px] pt-[26px] text-center">
        <h1 className="text-[30px] leading-none font-extrabold tracking-[.04em]">QUIZ CLASH</h1>
        <p className="mt-2 font-mono text-[9px] leading-none font-semibold tracking-[.22em] text-label">
          KNOWLEDGE IS POWER
        </p>
      </header>

      <h2 className="mx-[22px] mt-[22px] flex-none text-[15px] leading-none font-semibold">
        Choose your hero
      </h2>
      <HeroPicker />

      <div className="mx-[22px] my-4 flex min-h-0 flex-1 flex-col gap-[10px]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] leading-none font-semibold">Pick what to study</h2>
          <span className="font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-faint">
            REQUIRED
          </span>
        </div>
        <MaterialPicker />
        <ModeToggle />

        <div className="mt-auto flex flex-col gap-[9px]">
          <Button disabled={!ready} onClick={() => navigate('/generating')}>
            Build my battle
          </Button>
          {!ready && (
            <p className="text-center font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-faint">
              ADD A FILE OR A SUBJECT TO CONTINUE
            </p>
          )}
        </div>
      </div>
    </Screen>
  )
}
