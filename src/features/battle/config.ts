export type BotDifficulty = 'easy' | 'normal' | 'hard'

export const BATTLE_CONFIG = {
  baseDamage: 20,
  roundSeconds: 15,
  botDifficulty: 'normal' as BotDifficulty,
  revealStagger: 620,
  strikeGap: 1500,
}

export const BOT_STRIKE_RANGE: Record<BotDifficulty, [number, number]> = {
  easy: [11000, 17000],
  normal: [7500, 13000],
  hard: [5000, 9000],
}
