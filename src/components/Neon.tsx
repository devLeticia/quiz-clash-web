type NeonProps = {
  colors: [string, string, string]
  inset: number
  radius: number
  surface: string
  visible?: boolean
}

export function Neon({ colors: [a, b, c], inset, radius, surface, visible = true }: NeonProps) {
  return (
    <div
      className="absolute overflow-hidden transition-opacity duration-300"
      style={{
        inset: -inset,
        borderRadius: radius,
        boxShadow: `0 0 12px ${a}80`,
        opacity: visible ? 1 : 0,
      }}
    >
      <div
        className="absolute top-1/2 left-1/2 -mt-[130px] -ml-[130px] size-[260px] animate-[qc-spin_3.2s_linear_infinite]"
        style={{ background: `conic-gradient(${a}, ${b}, ${c}, ${b}, ${a})` }}
      />
      <div
        className="absolute inset-[3px]"
        style={{ borderRadius: radius - 3, background: surface }}
      />
    </div>
  )
}
