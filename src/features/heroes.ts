export type Hero = {
  name: string
  short: string
  image?: string
}

export const HEROES: Hero[] = [
  { name: 'Ada', short: 'ADA' },
  { name: 'Kai', short: 'KAI' },
  { name: 'Druid', short: 'DRUID' },
]

export const MACHINE_HERO = 2

export function rivalHeroIndex(myHero: number) {
  return myHero === 0 ? 1 : 0
}
