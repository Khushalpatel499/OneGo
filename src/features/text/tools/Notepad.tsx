import { useState, useEffect, useRef } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Download, Trash2, CheckCircle2, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

const KEY = 'onego_notepad'
const AUTOSAVE_MS = 800

function load(): string {
  try { return localStorage.getItem(KEY) ?? '' } catch { return '' }
}

function save(text: string) {
  try { localStorage.setItem(KEY, text) } catch { /* noop */ }
}

export default function Notepad() {
  const [text, setText] = useState(load)
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved'>('saved')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setSaveState('unsaved')
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      save(text)
      setSaveState('saved')
    }, AUTOSAVE_MS)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [text])

  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = text.length
  const lines = text ? text.split('\n').length : 0

  function download() {
    const blob = new Blob([text], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `note-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function clear() {
    if (!text || !confirm('Clear all content? This cannot be undone.')) return
    setText('')
  }

  return (
    <ToolLayout
      toolId="notepad"
      name="Notepad"
      description="Persistent scratchpad that auto-saves to your browser. Your notes stay private — nothing is uploaded."
      category="text"
    >
      <div className="space-y-3">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
            <span><span className="font-semibold text-foreground tabular-nums">{words}</span> words</span>
            <span className="text-border">·</span>
            <span><span className="font-semibold text-foreground tabular-nums">{chars}</span> chars</span>
            <span className="text-border">·</span>
            <span><span className="font-semibold text-foreground tabular-nums">{lines}</span> lines</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Save indicator */}
            <span className={cn('flex items-center gap-1 text-[11px] font-medium transition-colors',
              saveState === 'saved' ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground')}>
              {saveState === 'saved'
                ? <><CheckCircle2 className="h-3 w-3" />Saved</>
                : <><Clock className="h-3 w-3" />Saving…</>}
            </span>
            <button onClick={download} disabled={!text}
              className="flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-[12px] font-medium hover:bg-accent transition-colors disabled:opacity-40">
              <Download className="h-3 w-3" />Download
            </button>
            <button onClick={clear} disabled={!text}
              className="flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-[12px] font-medium text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40">
              <Trash2 className="h-3 w-3" />Clear
            </button>
          </div>
        </div>

        {/* Editor */}
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Start typing… your notes are saved automatically."
          spellCheck
          className="w-full min-h-[480px] rounded-xl border bg-card px-4 py-3 text-sm leading-relaxed font-mono resize-y focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/50 scrollbar-thin"
        />

        <p className="text-[11px] text-muted-foreground">
          Notes are stored in your browser's localStorage. They persist across sessions and are never uploaded.
        </p>
      </div>
    </ToolLayout>
  )
}
