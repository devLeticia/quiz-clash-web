import { z } from 'zod'
import { useSettings } from '@/stores/settings'

const API_URL = import.meta.env.VITE_API_URL

export const QUESTION_COUNT = 10

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const questionSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).length(4),
})

const createdQuizSchema = z.object({
  quiz_id: z.string(),
  requested_questions: z.number(),
  warning: z.string().nullable(),
  questions: z.array(questionSchema),
})

const participantSchema = z.object({
  access_token: z.string(),
})

const roomSchema = z.object({
  code: z.string(),
  token: z.string(),
})

const answerSchema = z.object({
  correct_option_index: z.number().int(),
})

export type Question = z.infer<typeof questionSchema>
export type AnswerResult = z.infer<typeof answerSchema>

async function request<T>(path: string, init: RequestInit, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { ...init.headers, 'Accept-Language': useSettings.getState().language.toLowerCase() },
  })
  if (response.ok) return schema.parse(await response.json())

  const body = await response.json().catch(() => null)
  throw new ApiError(response.status, typeof body?.detail === 'string' ? body.detail : '')
}

export function errorKey(error: unknown) {
  if (!(error instanceof ApiError)) return 'errors.generic'
  if (error.status === 400 || error.status === 422) return 'errors.badInput'
  if (error.status === 409) return 'errors.quizFull'
  if (error.status === 429) return 'errors.rateLimited'
  if (error.status === 502) return 'errors.generationFailed'
  return 'errors.generic'
}

function postJson<T>(path: string, body: unknown, schema: z.ZodType<T>, token?: string) {
  return request(
    path,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    },
    schema,
  )
}

export function isUrl(text: string) {
  const value = text.trim()
  if (/\s/.test(value)) return false
  return /^(https?:\/\/|www\.)/i.test(value) || /^[^/]+\.[a-z]{2,}\/\S*$/i.test(value)
}

export function createQuizFromText(text: string) {
  const value = text.trim()
  return isUrl(value)
    ? postJson('/quiz/from-url', { url: value, num_questions: QUESTION_COUNT }, createdQuizSchema)
    : postJson(
        '/quiz/from-topic',
        { topic: value, num_questions: QUESTION_COUNT },
        createdQuizSchema,
      )
}

export function createQuizFromFile(file: File) {
  const kind = file.type.startsWith('image/')
    ? 'image'
    : file.type.startsWith('audio/')
      ? 'audio'
      : 'document'
  const body = new FormData()
  body.append('file', file)
  return request(
    `/quiz/from-${kind}?num_questions=${QUESTION_COUNT}`,
    { method: 'POST', body },
    createdQuizSchema,
  )
}

export async function createParticipant(quizId: string) {
  const { access_token } = await postJson(`/quiz/${quizId}/participants`, {}, participantSchema)
  return access_token
}

export function createNextQuiz(quizId: string, token: string) {
  return postJson(`/quiz/${quizId}/next`, {}, createdQuizSchema, token)
}

export function submitAnswer(
  quizId: string,
  token: string,
  questionId: string,
  optionIndex: number,
) {
  return postJson(
    `/quiz/${quizId}/answer`,
    { question_id: questionId, selected_option_index: optionIndex },
    answerSchema,
    token,
  )
}

export function createRoom(quizId: string, token: string, title: string) {
  return postJson('/rooms', { quiz_id: quizId, title }, roomSchema, token)
}

export function roomSocketUrl(code: string, token?: string) {
  const url = new URL(`${API_URL}/rooms/${encodeURIComponent(code)}/ws`)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  if (token) url.searchParams.set('token', token)
  return url.toString()
}
