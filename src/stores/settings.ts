import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Language = 'EN' | 'PT' | 'ES'

function detectLanguage(): Language {
  for (const tag of navigator.languages) {
    const code = tag.slice(0, 2).toUpperCase()
    if (code === 'PT' || code === 'ES' || code === 'EN') return code
  }
  return 'EN'
}

type SettingsState = {
  music: boolean
  sfx: boolean
  language: Language
  toggleMusic: () => void
  toggleSfx: () => void
  setLanguage: (language: Language) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      music: true,
      sfx: true,
      language: detectLanguage(),
      toggleMusic: () => set((s) => ({ music: !s.music })),
      toggleSfx: () => set((s) => ({ sfx: !s.sfx })),
      setLanguage: (language) => set({ language }),
    }),
    { name: 'quiz-clash-settings' },
  ),
)
