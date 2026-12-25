import { WifiOff } from 'lucide-react'
import { useOnline } from '@/hooks/useOnline'

export function OfflineBanner() {
  const online = useOnline()
  if (online) return null

  return (
    <div className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-medium text-white shadow-sm">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      You're offline — all tools still work locally in your browser.
    </div>
  )
}
