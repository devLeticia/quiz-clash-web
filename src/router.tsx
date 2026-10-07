import { createBrowserRouter, Navigate } from 'react-router'
import { AppShell } from '@/components/AppShell'
import { RequireMaterial, RequireQuiz } from '@/components/RouteGuards'
import { BattlePage } from '@/pages/BattlePage'
import { GeneratingPage } from '@/pages/GeneratingPage'
import { HomePage } from '@/pages/HomePage'
import { JoinPage } from '@/pages/JoinPage'
import { LobbyPage } from '@/pages/LobbyPage'
import { PreviewPage } from '@/pages/PreviewPage'
import { VersusPage } from '@/pages/VersusPage'

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/join', element: <JoinPage /> },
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
      ...(import.meta.env.DEV ? [{ path: '/preview/:screen', element: <PreviewPage /> }] : []),
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
