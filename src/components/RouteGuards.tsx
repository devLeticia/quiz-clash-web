import { Navigate } from 'react-router'
import { hasMaterial, useGame } from '@/stores/game'

export function RequireMaterial({ children }: { children: React.ReactNode }) {
  const material = useGame((s) => s.material)
  return hasMaterial(material) ? children : <Navigate to="/" replace />
}

export function RequireQuiz({ children }: { children: React.ReactNode }) {
  const quiz = useGame((s) => s.quiz)
  return quiz ? children : <Navigate to="/" replace />
}
