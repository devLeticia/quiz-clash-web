import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import '@/i18n'
import '@/lib/music'
import { play, type Sound } from '@/lib/sfx'
import { router } from '@/router'
import './index.css'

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
