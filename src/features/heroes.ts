export type Pose = {
  src: string
  width: number
  aspect: number
  waist: number
  offset: number
  mirror: boolean
}

export type Artwork = {
  head: string
  headHeight: number
  headRatio: number
  faceX: number
  flip: boolean
  me: Pose
  rival: Pose
  neon: [string, string, string]
  shot: string
  soft: string
  ink: string
}

export type Hero = {
  name: string
  short: string
  art?: Artwork
}

const kaiPose = {
  src: '/heroes/kai-battle.webp',
  width: 150,
  aspect: 1,
  waist: 1,
  offset: -8,
}

const druidPose = {
  src: '/heroes/druid-battle.webp',
  width: 180,
  aspect: 1313 / 981,
  waist: 0.6,
  offset: -16,
}

export const HEROES: Hero[] = [
  {
    name: 'Ada',
    short: 'ADA',
    art: {
      head: '/heroes/ada-head.webp',
      headHeight: 158,
      headRatio: 384 / 528,
      faceX: 0.64,
      flip: false,
      me: {
        src: '/heroes/ada-back.webp',
        width: 190,
        aspect: 1.5,
        waist: 0.56,
        offset: -30,
        mirror: true,
      },
      rival: {
        src: '/heroes/ada-battle.webp',
        width: 232,
        aspect: 1327 / 1186,
        waist: 0.54,
        offset: -30,
        mirror: true,
      },
      neon: ['#39ff88', '#00d47e', '#b6ff3b'],
      shot: '#00d47e',
      soft: '#dcefe2',
      ink: '#1f6b43',
    },
  },
  {
    name: 'Kai',
    short: 'KAI',
    art: {
      head: '/heroes/kai-head.webp',
      headHeight: 136,
      headRatio: 375 / 466,
      faceX: 0.55,
      flip: true,
      me: { ...kaiPose, mirror: false },
      rival: { ...kaiPose, mirror: true },
      neon: ['#2ee6ff', '#3a7bff', '#8a5cff'],
      shot: '#1fa8ff',
      soft: '#dde8f8',
      ink: '#1f4f9e',
    },
  },
  {
    name: 'Druid',
    short: 'DRUID',
    art: {
      head: '/heroes/druid-head.webp',
      headHeight: 112,
      headRatio: 672 / 974,
      faceX: 0.56,
      flip: false,
      me: { ...druidPose, mirror: false },
      rival: { ...druidPose, mirror: true },
      neon: ['#d26bff', '#9b3dff', '#ff5cc8'],
      shot: '#c04dff',
      soft: '#ece0f5',
      ink: '#5b2a86',
    },
  },
]

export const MACHINE_HERO = 2

export function rivalHeroIndex(myHero: number) {
  return myHero === 0 ? 1 : 0
}

export function heroShot(hero: number) {
  return HEROES[hero].art?.shot ?? '#9a9a92'
}
