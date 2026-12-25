import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { ToastProvider } from '@/app/providers/ToastProvider'
import { Toaster } from '@/components/common/Toaster'
import { ScrollProgressBar } from '@/components/common/ScrollProgressBar'
import { KonamiConfetti } from '@/components/common/KonamiConfetti'
import { AppRouter } from '@/app/router'
import { useCursorTrail } from '@/hooks/useCursorTrail'
import { useStarField } from '@/hooks/useStarField'

function GlobalEffects() {
  useCursorTrail()
  useStarField()
  return null
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ScrollProgressBar />
        <GlobalEffects />
        <KonamiConfetti />
        <AppRouter />
        <Toaster />
      </ToastProvider>
    </ThemeProvider>
  )
}
