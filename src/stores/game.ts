import type { ParseKeys } from 'i18next'
import { z } from 'zod'
import { create } from 'zustand'
import { useMe } from '@/features/duel/room'
import { HEROES, MACHINE_HERO, rivalHeroIndex } from '@/features/heroes'
import {
  createNextQuiz,
  createParticipant,
  createQuizFromFile,
  createQuizFromText,
  isUrl,
  type Question,
} from '@/lib/api'

export type Material = { type: 'file'; file: File } | { type: 'topic'; text: string }

export type Mode = 'solo' | 'duel'

export const MAX_FILE_SIZE = 20 * 1024 * 1024

export const ACCEPTED_FILES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'text/plain': ['.txt'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'audio/mpeg': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/x-wav': ['.wav'],
  'audio/mp4': ['.m4a'],
  'audio/ogg': ['.ogg'],
}

const acceptedTypes = Object.keys(ACCEPTED_FILES)
const acceptedExtensions = Object.values(ACCEPTED_FILES).flat()

function isAcceptedFile(file: File) {
  const extension = `.${file.name.split('.').pop()?.toLowerCase()}`
  return acceptedTypes.includes(file.type) || acceptedExtensions.includes(extension)
}

const materialSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('file'),
    file: z
      .instanceof(File)
      .refine((file) => file.size <= MAX_FILE_SIZE, 'errors.fileTooLarge')
      .refine(isAcceptedFile, 'errors.unsupportedFile'),
  }),
  z.object({
    type: z.literal('topic'),
    text: z
      .string()
      .trim()
      .max(200, 'errors.maxChars')
      .refine(
        (text) => isUrl(text) || (text.match(/[a-zA-ZÀ-ÿ]/g)?.length ?? 0) >= 3,
        'errors.minLetters',
      ),
  }),
])

export type Quiz = {
  id: string
  token: string
  warning: string | null
  questions: Question[]
}

type GameState = {
  hero: number
  material: Material | null
  mode: Mode
  nickname: string
  quiz: Quiz | null
  setHero: (hero: number) => void
  setMaterial: (material: Material | null) => void
  setMode: (mode: Mode) => void
  setNickname: (nickname: string) => void
  setQuiz: (quiz: Quiz) => void
  reset: () => void
}

export const useGame = create<GameState>((set) => ({
  hero: 0,
  material: null,
  mode: 'solo',
  nickname: '',
  quiz: null,
  setHero: (hero) => set({ hero }),
  setMaterial: (material) => set({ material }),
  setMode: (mode) => set({ mode }),
  setNickname: (nickname) => set({ nickname }),
  setQuiz: (quiz) => set({ quiz }),
  reset: () => set({ material: null, quiz: null }),
}))

export function hasMaterial(material: Material | null) {
  return material !== null && materialSchema.safeParse(material).success
}

export function materialError(material: Material | null) {
  if (!material || (material.type === 'topic' && !material.text.trim())) return null
  const result = materialSchema.safeParse(material)
  return result.success ? null : (result.error.issues[0].message as ParseKeys)
}

export function usePlayers() {
  const { hero, mode, nickname } = useGame()
  const { rival } = useMe()
  const duel = mode === 'duel'
  const rivalHero = duel ? (rival?.hero ?? rivalHeroIndex(hero)) : MACHINE_HERO

  return {
    duel,
    myHero: hero,
    rivalHero,
    myName: duel && nickname.trim() ? nickname.trim() : HEROES[hero].name,
    rivalName: duel && rival?.nickname ? rival.nickname : HEROES[rivalHero].name,
  }
}

export function materialLabel(material: Material | null) {
  if (!material) return ''
  return material.type === 'file' ? material.file.name : material.text.trim()
}

async function withParticipant(created: Awaited<ReturnType<typeof createNextQuiz>>) {
  const token = await createParticipant(created.quiz_id)
  return { id: created.quiz_id, token, warning: created.warning, questions: created.questions }
}

export async function generateQuiz(material: Material): Promise<Quiz> {
  return withParticipant(
    material.type === 'file'
      ? await createQuizFromFile(material.file)
      : await createQuizFromText(material.text),
  )
}

export async function rematchQuiz(quiz: Quiz | null, material: Material): Promise<Quiz> {
  if (quiz) {
    try {
      return await withParticipant(await createNextQuiz(quiz.id, quiz.token))
    } catch {
      return generateQuiz(material)
    }
  }
  return generateQuiz(material)
}
