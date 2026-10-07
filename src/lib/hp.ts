export function hpBarColor(hp: number) {
  if (hp > 60) return 'bg-ink'
  if (hp > 30) return 'bg-warning'
  return 'bg-danger'
}

export function hpTextColor(hp: number) {
  if (hp > 60) return 'text-success-light'
  if (hp > 30) return 'text-warning-ink'
  return 'text-danger'
}
