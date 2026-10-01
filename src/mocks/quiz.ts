import type { Material, Quiz } from '@/stores/game'

const QUESTIONS = [
  {
    question: 'Which organelle is known as the powerhouse of the cell?',
    options: ['Ribosome', 'Mitochondria', 'Nucleus', 'Golgi body'],
    correct: 1,
  },
  {
    question: 'In which year did the Berlin Wall fall?',
    options: ['1991', '1989', '1985', '1993'],
    correct: 1,
  },
  {
    question: 'What is the derivative of sin(x)?',
    options: ['cos(x)', '-cos(x)', '-sin(x)', 'tan(x)'],
    correct: 0,
  },
  {
    question: 'Which process do plants use to convert light into sugar?',
    options: ['Respiration', 'Fermentation', 'Photosynthesis', 'Osmosis'],
    correct: 2,
  },
  {
    question: 'Which molecule carries genetic instructions in most organisms?',
    options: ['DNA', 'ATP', 'RNA polymerase', 'Lipid'],
    correct: 0,
  },
  {
    question: 'What is the SI unit of electric current?',
    options: ['Volt', 'Watt', 'Ohm', 'Ampere'],
    correct: 3,
  },
]

const answerKey = new Map<string, number>()

export function mockGenerateQuiz(material: Material): Quiz {
  const questions = QUESTIONS.map((q, index) => {
    const id = `q${index + 1}`
    answerKey.set(id, q.correct)
    return { id, question: q.question, options: q.options }
  })

  return {
    id: 'mock-quiz',
    title: material.type === 'file' ? material.file.name : material.text,
    questions,
  }
}

export function mockCheckAnswer(questionId: string, optionIndex: number) {
  const correctOptionIndex = answerKey.get(questionId) ?? -1
  return { correct: correctOptionIndex === optionIndex, correctOptionIndex }
}
