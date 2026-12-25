import { useState, useEffect } from 'react'
import { X, Search, Shuffle, Moon, Keyboard } from 'lucide-react'

const SHORTCUTS = [
  { keys: ['⌘', 'K'],   label: 'Open search',        icon: Search },
  { keys: ['?'],         label: 'Show shortcuts',      icon: Keyboard },
  { keys: ['↑↑↓↓←→←→BA'], label: 'Easter egg 🎉',   icon: Shuffle },
  { keys: ['⌘', 'D'],   label: 'Toggle dark mode',    icon: Moon },
]

export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === '?') setOpen(o => !o)
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[9996] flex items-center justify-center p-4"
      onClick={() => setOpen(false)}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm rounded-2xl border bg-card shadow-2xl p-6 animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-primary" />
            <h2 className="font-bold text-[15px]">Keyboard shortcuts</h2>
          </div>
          <button onClick={() => setOpen(false)} className="p-1 rounded-md hover:bg-accent transition-colors">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
        <div className="space-y-2">
          {SHORTCUTS.map(({ keys, label, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between py-2 border-b last:border-0">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </div>
              <div className="flex items-center gap-1">
                {keys.map(k => (
                  <kbd key={k} className="inline-flex items-center rounded border bg-muted px-1.5 py-0.5 text-[11px] font-mono font-medium text-foreground shadow-sm">
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-muted-foreground text-center">Press <kbd className="rounded border bg-muted px-1 text-[10px]">Esc</kbd> or <kbd className="rounded border bg-muted px-1 text-[10px]">?</kbd> to close</p>
      </div>
    </div>
  )
}
