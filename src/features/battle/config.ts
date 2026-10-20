export type BotDifficulty = 'easy' | 'normal' | 'hard'

export const BATTLE_CONFIG = {
  baseDamage: 10,
  speedBonus: 6,
  roundSeconds: 15,
  botDifficulty: 'normal' as BotDifficulty,
  botAccuracy: 0.9,
  revealStagger: 620,
  strikeGap: 1500,
}

export const BOT_ANSWER_RANGE: Record<BotDifficulty, [number, number]> = {
  easy: [8000, 13500],
  normal: [5000, 11000],
  hard: [3000, 7000],
}
