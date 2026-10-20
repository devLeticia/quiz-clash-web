import { useSettings } from '@/stores/settings'

const VOLUME = {
  click: 0.5,
  select: 0.6,
  reveal: 0.05,
  round: 0.4,
  question: 0.6,
  tick: 0.5,
  correct: 0.6,
  wrong: 1,
  toast: 0.5,
  'hero-enter-1': 0.8,
  'hero-enter-2': 0.8,
  versus: 0.7,
  laser: 0.6,
  win: 0.45,
  lose: 0.8,
  draw: 0.5,
  pick: 1,
  build: 0.9,
  'rival-joined': 0.9,
}

export type Sound = keyof typeof VOLUME

let ctx: AudioContext | undefined
const buffers = new Map<Sound, Promise<AudioBuffer>>()

function load(audio: AudioContext, sound: Sound) {
  let buffer = buffers.get(sound)
  if (!buffer) {
    buffer = fetch(`/sfx/${sound}.mp3`)
      .then((res) => res.arrayBuffer())
      .then((data) => audio.decodeAudioData(data))
    buffers.set(sound, buffer)
  }
  return buffer
}

export function play(sound: Sound, rate = 1) {
  if (!useSettings.getState().sfx || !navigator.userActivation?.hasBeenActive) return
  if (!ctx) {
    ctx = new AudioContext()
    for (const name of Object.keys(VOLUME) as Sound[]) load(ctx, name).catch(() => {})
  }
  const audio = ctx
  if (audio.state === 'suspended') audio.resume()
  load(audio, sound).then(
    (buffer) => {
      const source = audio.createBufferSource()
      source.buffer = buffer
      source.playbackRate.value = rate
      const gain = audio.createGain()
      gain.gain.value = VOLUME[sound]
      source.connect(gain).connect(audio.destination)
      source.start()
    },
    () => {},
  )
}
