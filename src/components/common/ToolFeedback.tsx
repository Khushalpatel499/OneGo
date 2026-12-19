import { useState } from 'react'
import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { getToolFeedback, setToolFeedback, clearToolFeedback } from '@/lib/feedback'
import { cn } from '@/lib/utils'

export function ToolFeedback({ toolId }: { toolId: string }) {
  const [value, setValue] = useState(() => getToolFeedback(toolId))

  function handle(next: 'up' | 'down') {
    if (value === next) {
      clearToolFeedback(toolId)
      setValue(null)
    } else {
      setToolFeedback(toolId, next)
      setValue(next)
    }
  }

  return (
    <div className="flex items-center gap-3 pt-2">
      <span className="text-sm text-muted-foreground">Was this tool helpful?</span>
      <button
        onClick={() => handle('up')}
        aria-label="Helpful"
        className={cn(
          'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:border-green-400',
          value === 'up'
            ? 'border-green-400 bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400'
            : 'border-border text-muted-foreground'
        )}
      >
        <ThumbsUp className="h-3.5 w-3.5" />
        Yes
      </button>
      <button
        onClick={() => handle('down')}
        aria-label="Not helpful"
        className={cn(
          'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:border-red-400',
          value === 'down'
            ? 'border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
            : 'border-border text-muted-foreground'
        )}
      >
        <ThumbsDown className="h-3.5 w-3.5" />
        No
      </button>
      {value && (
        <span className="text-xs text-muted-foreground animate-fade-in">
          {value === 'up' ? 'Thanks for the feedback! 🎉' : 'Thanks, we\'ll improve it.'}
        </span>
      )}
    </div>
  )
}
