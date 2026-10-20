import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import '@/i18n'
import '@/lib/music'
import { play, type Sound } from '@/lib/sfx'
import { router } from '@/router'
import './index.css'

console.log(
  '%cQuiz Clash%c\n© 2026 Leticia Goncalves. All rights reserved.\nhttps://www.linkedin.com/in/leticia-s-goncalves/',
  'font: 800 20px system-ui',
  'font: 12px system-ui',
)

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('button, a')
  if (!button || button.matches('[data-option], [role="radio"]')) return
  play((button.getAttribute('data-sfx') as Sound | null) ?? 'click')
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
