import { HeroBust } from '@/components/HeroBust'

export function LobbyAvatar({
  hero,
  lit,
  flip,
}: {
  hero: number | null
  lit: boolean
  flip: boolean
}) {
  return (
    <>
      <div className="mx-0.5 size-[52px] flex-none">
        {hero === null ? (
          <div className="size-full rounded-[10px] bg-[#ecebe7]" />
        ) : (
          <HeroBust
            hero={hero}
            radius={10}
            selected
            flip={flip}
            scale={52 / 132}
            glow={4}
            offline={!lit}
            surface="#fff"
            className="size-full"
          />
        )}
      </div>
      <div className="mx-1.5 -my-3 w-px flex-none self-stretch bg-[rgb(27_27_32/.1)]" />
    </>
  )
}
