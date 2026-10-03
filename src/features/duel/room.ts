import { z } from 'zod'
import { create } from 'zustand'
import { questionSchema, roomSocketUrl } from '@/lib/api'

const playerSchema = z.object({
  id: z.string(),
  nickname: z.string(),
  hero: z.number().int(),
  host: z.boolean(),
})

const base = z.object({ server_now: z.number() })

const welcomeSchema = base.extend({
  type: z.literal('welcome'),
  player_id: z.string(),
  code: z.string(),
})

const roundStartSchema = base.extend({
  type: z.literal('round_start'),
  index: z.number().int(),
  question: questionSchema,
  shows_at: z.number(),
  opens_at: z.number(),
  ends_at: z.number(),
})

const roundEndSchema = base.extend({
  type: z.literal('round_end'),
  strikes: z.array(z.object({ attacker_id: z.string(), damage: z.number() })),
  hp: z.record(z.string(), z.number()),
})

const matchEndSchema = base.extend({
  type: z.literal('match_end'),
  winner_id: z.string().nullable(),
  reason: z.enum(['hp', 'questions', 'forfeit']),
})

const messageSchema = z.discriminatedUnion('type', [
  welcomeSchema,
  base.extend({
    type: z.literal('lobby'),
    title: z.string(),
    total: z.number().int(),
    players: z.array(playerSchema),
  }),
  base.extend({ type: z.literal('match_starting'), starts_at: z.number(), total: z.number() }),
  roundStartSchema,
  base.extend({ type: z.literal('answer_result'), correct_option_index: z.number().int() }),
  base.extend({ type: z.literal('answered'), player_id: z.string() }),
  roundEndSchema,
  matchEndSchema,
  base.extend({ type: z.literal('rematch_requested'), player_id: z.string() }),
  base.extend({ type: z.literal('rematch_generating') }),
  base.extend({ type: z.literal('rematch_failed') }),
  base.extend({ type: z.literal('opponent_left') }),
  base.extend({ type: z.literal('room_closed') }),
])

export type RoomPlayer = z.infer<typeof playerSchema>
export type RoundStart = z.infer<typeof roundStartSchema>
export type RoundEnd = z.infer<typeof roundEndSchema>
export type MatchEnd = z.infer<typeof matchEndSchema>
export type Rematch = 'idle' | 'requested' | 'generating' | 'failed'

export const ROOM_NOT_FOUND = 4404

export class RoomError extends Error {
  code: number

  constructor(code: number) {
    super(`Room connection closed (${code})`)
    this.code = code
  }
}

type RoomState = {
  code: string
  myId: string
  players: RoomPlayer[]
  title: string
  total: number
  startsAt: number | null
  round: RoundStart | null
  answerResult: number | null
  answered: string[]
  roundEnd: RoundEnd | null
  matchEnd: MatchEnd | null
  rematch: Rematch
  rematchBy: string | null
  opponentLeft: boolean
  closed: boolean
}

const initialRoom: RoomState = {
  code: '',
  myId: '',
  players: [],
  title: '',
  total: 0,
  startsAt: null,
  round: null,
  answerResult: null,
  answered: [],
  roundEnd: null,
  matchEnd: null,
  rematch: 'idle',
  rematchBy: null,
  opponentLeft: false,
  closed: false,
}

export const useRoom = create<RoomState>(() => initialRoom)

let socket: WebSocket | null = null
let offset = 0

export function serverNow() {
  return Date.now() + offset
}

function handle(message: z.infer<typeof messageSchema>) {
  const set = useRoom.setState
  switch (message.type) {
    case 'lobby':
      set({ players: message.players, title: message.title, total: message.total })
      break
    case 'match_starting':
      set({
        startsAt: message.starts_at,
        total: message.total,
        round: null,
        answerResult: null,
        answered: [],
        roundEnd: null,
        matchEnd: null,
        rematch: 'idle',
        rematchBy: null,
      })
      break
    case 'round_start':
      set({ round: message, answerResult: null, answered: [], roundEnd: null })
      break
    case 'answer_result':
      set({ answerResult: message.correct_option_index })
      break
    case 'answered':
      set((s) => ({ answered: [...s.answered, message.player_id] }))
      break
    case 'round_end':
      set({ roundEnd: message })
      break
    case 'match_end':
      set({ matchEnd: message })
      break
    case 'rematch_requested':
      set({ rematch: 'requested', rematchBy: message.player_id })
      break
    case 'rematch_generating':
      set({ rematch: 'generating' })
      break
    case 'rematch_failed':
      set({ rematch: 'failed', rematchBy: null })
      break
    case 'opponent_left':
      set({ opponentLeft: true })
      break
    case 'room_closed':
      set({ closed: true })
      break
  }
}

export function connectRoom(code: string, token?: string) {
  leaveRoom()
  return new Promise<void>((resolve, reject) => {
    const ws = new WebSocket(roomSocketUrl(code, token))
    socket = ws

    ws.onmessage = (event) => {
      const message = messageSchema.parse(JSON.parse(event.data))
      offset = message.server_now - Date.now()
      if (message.type === 'welcome') {
        useRoom.setState({ ...initialRoom, code: message.code, myId: message.player_id })
        resolve()
      } else {
        handle(message)
      }
    }

    ws.onclose = (event) => {
      if (socket !== ws) return
      socket = null
      reject(new RoomError(event.code))
      useRoom.setState({ closed: true })
    }
  })
}

export function leaveRoom() {
  const ws = socket
  socket = null
  ws?.close()
  useRoom.setState(initialRoom)
}

function send(message: object) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
}

export const sendProfile = (nickname: string, hero: number) =>
  send({ type: 'profile', nickname, hero })
export const startMatch = () => send({ type: 'start' })
export const sendAnswer = (questionId: string, option: number) =>
  send({ type: 'answer', question_id: questionId, option })
export const requestRematch = () => send({ type: 'rematch_request' })
export const acceptRematch = () => send({ type: 'rematch_accept' })
export const sendRematchQuiz = (quizId: string, token: string) =>
  send({ type: 'rematch_quiz', quiz_id: quizId, token })
export const failRematch = () => send({ type: 'rematch_failed' })

export function useMe() {
  const { players, myId } = useRoom()
  return {
    me: players.find((p) => p.id === myId),
    rival: players.find((p) => p.id !== myId),
  }
}
