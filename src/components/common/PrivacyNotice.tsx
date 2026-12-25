import { useState } from 'react'
import { ShieldCheck, X } from 'lucide-react'

const DISMISSED_KEY = 'onego_privacy_dismissed'

export function PrivacyNotice() {
  const [visible, setVisible] = useState(() => localStorage.getItem(DISMISSED_KEY) !== '1')

  if (!visible) return null

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, '1')
    setVisible(false)
  }

  return (
    <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm dark:border-green-900 dark:bg-green-950/30">
      <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 shrink-0" />
      <p className="text-green-800 dark:text-green-300 flex-1">
        <span className="font-medium">100% private.</span> Your files are processed entirely in your browser and never uploaded to any server.
      </p>
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="shrink-0 text-green-600/60 hover:text-green-700 dark:text-green-400/60 dark:hover:text-green-300 transition-colors mt-0.5"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
