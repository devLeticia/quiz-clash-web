export type Hero = {
  name: string
  short: string
  image?: string
}

export const HEROES: Hero[] = [
  { name: 'Ada', short: 'ADA' },
  { name: 'Kai', short: 'KAI' },
]

export function rivalHeroIndex(myHero: number) {
  return myHero === 0 ? 1 : 0
}
