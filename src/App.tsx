import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { ToastProvider } from '@/app/providers/ToastProvider'
import { Toaster } from '@/components/common/Toaster'
import { AppRouter } from '@/app/router'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppRouter />
        <Toaster />
      </ToastProvider>
    </ThemeProvider>
  )
}
