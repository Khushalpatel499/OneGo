import { useState } from 'react'
import { Download, X, Zap } from 'lucide-react'
import { usePwaInstall } from '@/hooks/usePwaInstall'
import { Button } from '@/components/ui/button'

export function PwaInstallBanner() {
  const { canInstall, install } = usePwaInstall()
  const [dismissed, setDismissed] = useState(() => {
    const ts = localStorage.getItem('pwa_banner_dismissed')
    if (!ts) return false
    return Date.now() - Number(ts) < 30 * 24 * 60 * 60 * 1000
  })

  function dismiss() {
    localStorage.setItem('pwa_banner_dismissed', String(Date.now()))
    setDismissed(true)
  }

  if (!canInstall || dismissed) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 z-40 animate-slide-up">
      <div className="rounded-xl border bg-card shadow-lg p-4 flex items-start gap-3">
        <div className="rounded-lg bg-primary/10 p-2 shrink-0">
          <Zap className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">Install OneGo</p>
          <p className="text-xs text-muted-foreground mt-0.5">Use offline, no browser needed.</p>
          <div className="flex gap-2 mt-3">
            <Button size="sm" onClick={install} className="h-7 text-xs">
              <Download className="h-3 w-3 mr-1.5" />Install
            </Button>
            <Button size="sm" variant="ghost" onClick={dismiss} className="h-7 text-xs">
              Not now
            </Button>
          </div>
        </div>
        <button onClick={dismiss} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
