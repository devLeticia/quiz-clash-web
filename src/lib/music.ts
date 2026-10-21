import { useSettings } from '@/stores/settings'

const tracks = {
  menu: new Audio('/music/menu.mp3'),
  versus: new Audio('/music/versus.mp3'),
  battle: new Audio('/music/battle.mp3'),
  result: new Audio('/music/result.mp3'),
}

export type Track = keyof typeof tracks

const volumes: Record<Track, number> = {
  menu: 0.1,
  versus: 0.1,
  battle: 0.03,
  result: 0.1,
}

for (const [name, audio] of Object.entries(tracks)) {
  audio.loop = true
  audio.volume = volumes[name as Track]
}

let current: Track = 'menu'
let fade = 0

function sync() {
  const on = useSettings.getState().music && navigator.userActivation?.hasBeenActive
  for (const [name, audio] of Object.entries(tracks)) {
    if (on && name === current) audio.play().catch(() => {})
    else audio.pause()
  }
}

export function setTrack(track: Track) {
  if (track === current) return
  current = track
  tracks[track].currentTime = 0
  sync()
}

export function duckMusic(ducked: boolean) {
  const audio = tracks[current]
  const from = audio.volume
  const to = ducked ? volumes[current] * 0.4 : volumes[current]
  const startedAt = performance.now()
  cancelAnimationFrame(fade)
  const step = (now: number) => {
    const k = Math.min(1, (now - startedAt) / 500)
    audio.volume = from + (to - from) * k
    if (k < 1) fade = requestAnimationFrame(step)
  }
  fade = requestAnimationFrame(step)
}

useSettings.subscribe(sync)
document.addEventListener('click', sync, { once: true })
document.addEventListener('keydown', sync, { once: true })
