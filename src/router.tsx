import { createBrowserRouter, Navigate } from 'react-router'
import { AppShell } from '@/components/AppShell'
import { RequireMaterial, RequireQuiz } from '@/components/RouteGuards'
import { BattlePage } from '@/pages/BattlePage'
import { GeneratingPage } from '@/pages/GeneratingPage'
import { HomePage } from '@/pages/HomePage'
import { LobbyPage } from '@/pages/LobbyPage'
import { VersusPage } from '@/pages/VersusPage'

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomePage /> },
      {
        path: '/generating',
        element: (
          <RequireMaterial>
            <GeneratingPage />
          </RequireMaterial>
        ),
      },
      {
        path: '/lobby',
        element: (
          <RequireQuiz>
            <LobbyPage />
          </RequireQuiz>
        ),
      },
      {
        path: '/versus',
        element: (
          <RequireQuiz>
            <VersusPage />
          </RequireQuiz>
        ),
      },
      {
        path: '/battle',
        element: (
          <RequireQuiz>
            <BattlePage />
          </RequireQuiz>
        ),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
