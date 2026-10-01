import { create } from 'zustand'
import { HEROES, rivalHeroIndex } from '@/features/heroes'

export type Material = { type: 'file'; file: File } | { type: 'topic'; text: string }

export type Mode = 'solo' | 'duel'

export type Question = {
  id: string
  question: string
  options: string[]
}

export type Quiz = {
  id: string
  title: string
  questions: Question[]
}

export type Rival = {
  nickname: string
  hero: number
}

type GameState = {
  hero: number
  material: Material | null
  mode: Mode
  nickname: string
  quiz: Quiz | null
  roomCode: string
  rival: Rival | null
  setHero: (hero: number) => void
  setMaterial: (material: Material | null) => void
  setMode: (mode: Mode) => void
  setNickname: (nickname: string) => void
  setQuiz: (quiz: Quiz) => void
  setRival: (rival: Rival | null) => void
  reset: () => void
}

export const useGame = create<GameState>((set) => ({
  hero: 0,
  material: null,
  mode: 'solo',
  nickname: '',
  quiz: null,
  roomCode: 'KQ7X',
  rival: null,
  setHero: (hero) => set({ hero }),
  setMaterial: (material) => set({ material }),
  setMode: (mode) => set({ mode }),
  setNickname: (nickname) => set({ nickname }),
  setQuiz: (quiz) => set({ quiz }),
  setRival: (rival) => set({ rival }),
  reset: () => set({ material: null, quiz: null, rival: null }),
}))

export function hasMaterial(material: Material | null) {
  if (!material) return false
  return material.type === 'file' || material.text.trim().length > 1
}

export function usePlayers() {
  const { hero, mode, nickname, rival } = useGame()
  const duel = mode === 'duel'
  const rivalHero = duel && rival ? rival.hero : rivalHeroIndex(hero)

  return {
    duel,
    myHero: hero,
    rivalHero,
    myName: duel && nickname.trim() ? nickname.trim() : HEROES[hero].name,
    rivalName: duel ? (rival?.nickname ?? 'Rafa') : HEROES[rivalHero].name,
  }
}

export function materialLabel(material: Material | null) {
  if (!material) return ''
  return material.type === 'file' ? material.file.name : material.text.trim()
}
