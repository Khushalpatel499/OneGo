import { useRef } from 'react'
import { X, Keyboard } from 'lucide-react'
import { useOnClickOutside } from '@/hooks/useOnClickOutside'

const SHORTCUTS = [
  { keys: ['⌘', 'K'], description: 'Open command palette' },
  { keys: ['↑', '↓'], description: 'Navigate results' },
  { keys: ['↵'], description: 'Open selected tool' },
  { keys: ['ESC'], description: 'Close modal / palette' },
  { keys: ['?'], description: 'Show keyboard shortcuts' },
  { keys: ['Tab'], description: 'Navigate interactive elements' },
]

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  const ref = useRef<HTMLDivElement>(null)
  useOnClickOutside(ref, onClose, open)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm">
      <div ref={ref} className="w-full max-w-sm rounded-2xl border bg-background shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-muted-foreground" />
            <span className="font-semibold text-sm">Keyboard Shortcuts</span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <ul className="px-5 py-3 space-y-1">
          {SHORTCUTS.map(({ keys, description }) => (
            <li key={description} className="flex items-center justify-between py-2 border-b last:border-0">
              <span className="text-sm text-muted-foreground">{description}</span>
              <div className="flex items-center gap-1">
                {keys.map(k => (
                  <kbd key={k} className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded border bg-muted px-1.5 text-[11px] font-medium">
                    {k}
                  </kbd>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="px-5 py-3 border-t">
          <p className="text-xs text-muted-foreground text-center">Press <kbd className="rounded border bg-muted px-1 text-[10px]">ESC</kbd> or click outside to close</p>
        </div>
      </div>
    </div>
  )
}
