export type Pose = {
  src: string
  width: number
  aspect: number
  waist: number
  offset: number
  mirror: boolean
}

export type Mood = {
  src: string
  face: [number, number]
  aspect: number
}

export type Artwork = {
  head: string
  headHeight: number
  headRatio: number
  faceX: number
  flip: boolean
  me: Pose
  rival: Pose
  cry: Mood
  cheer: Mood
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

const druidPose = {
  src: '/heroes/druid-battle.webp',
  width: 124,
  aspect: 1.5,
  waist: 1,
  offset: -10,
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
      cry: { src: '/heroes/ada-cry.webp', face: [0.52, 0.31], aspect: 1.5 },
      cheer: { src: '/heroes/ada-battle.webp', face: [0.66, 0.19], aspect: 519 / 464 },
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
      me: {
        src: '/heroes/kai-back.webp',
        width: 190,
        aspect: 1.5,
        waist: 0.56,
        offset: -30,
        mirror: true,
      },
      rival: {
        src: '/heroes/kai-battle.webp',
        width: 150,
        aspect: 1,
        waist: 1,
        offset: -8,
        mirror: true,
      },
      cry: { src: '/heroes/kai-cry.webp', face: [0.6, 0.3], aspect: 1.5 },
      cheer: { src: '/heroes/kai-battle.webp', face: [0.6, 0.3], aspect: 1 },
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
      headHeight: 128,
      headRatio: 779 / 1024,
      faceX: 0.52,
      flip: false,
      me: { ...druidPose, mirror: false },
      rival: { ...druidPose, mirror: true },
      cry: { src: '/heroes/druid-cry.webp', face: [0.52, 0.3], aspect: 1250 / 1280 },
      cheer: { src: '/heroes/druid-battle.webp', face: [0.54, 0.34], aspect: 1.5 },
      neon: ['#e94cff', '#a63cff', '#ff4fc8'],
      shot: '#d63cff',
      soft: '#efe2f6',
      ink: '#6a2d91',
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
