import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { QueryProvider } from '@/providers/query-provider'
import { ThemeProvider } from '@/providers/theme-provider'
import { Toaster } from '@/providers/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ErrorBoundary } from '@/components/shared/error-boundary'
import { useAuthStore } from '@/store/auth'
import { toast } from '@/store/toast'
import 'leaflet/dist/leaflet.css'
import './index.css'

window.addEventListener('covidy:unauthorized', () => {
  const { user, logout } = useAuthStore.getState()
  if (user) {
    logout()
    toast('Session expired', { description: 'Please sign in again to sync your data.', variant: 'warning' })
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryProvider>
        <ThemeProvider>
          <TooltipProvider delayDuration={200}>
            <App />
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  </StrictMode>,
)
