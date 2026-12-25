import { useState, useEffect, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'

const TEXTS = [
  'The quick brown fox jumps over the lazy dog.',
  'Pack my box with five dozen liquor jugs.',
  'How vexingly quick daft zebras jump.',
  'The five boxing wizards jump quickly.',
  'Sphinx of black quartz, judge my vow.',
  'Bright vixens jump; dozy fowl quack.',
  'Jackdaws love my big sphinx of quartz.',
  'Fix problem quickly with galvanized jets.',
]

type State = 'idle' | 'running' | 'done'

export default function TypingSpeedTest() {
  const [textIdx, setTextIdx] = useState(0)
  const [typed, setTyped] = useState('')
  const [state, setState] = useState<State>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [errors, setErrors] = useState(0)
  const startRef = useRef<number>(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const target = TEXTS[textIdx]

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    setState('done')
  }, [])

  useEffect(() => {
    if (state === 'running' && typed === target) stop()
  }, [typed, target, state, stop])

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (state === 'idle' && val.length === 1) {
      setState('running')
      startRef.current = Date.now()
      timerRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 200)
    }
    if (state !== 'running' && state !== 'idle') return
    setTyped(val)
    let errs = 0
    for (let i = 0; i < val.length; i++) if (val[i] !== target[i]) errs++
    setErrors(errs)
  }

  const reset = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setTyped(''); setState('idle'); setElapsed(0); setErrors(0)
    setTextIdx(i => (i + 1) % TEXTS.length)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const wpm = elapsed > 0 ? Math.round((typed.trim().split(/\s+/).length / elapsed) * 60) : 0
  const accuracy = typed.length > 0 ? Math.round(((typed.length - errors) / typed.length) * 100) : 100
  const progress = Math.round((typed.length / target.length) * 100)

  return (
    <div className="max-w-lg mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="WPM" value={state === 'done' ? wpm : state === 'running' ? wpm : '—'} highlight={state === 'done'} />
        <Stat label="Accuracy" value={state !== 'idle' ? `${accuracy}%` : '—'} />
        <Stat label="Time" value={state !== 'idle' ? `${elapsed}s` : '—'} />
      </div>

      <div className="rounded-xl border bg-card p-4 font-mono text-base leading-relaxed select-none">
        {target.split('').map((char, i) => {
          let cls = 'text-muted-foreground'
          if (i < typed.length) cls = typed[i] === char ? 'text-foreground' : 'text-red-500 bg-red-100 dark:bg-red-950/40 rounded'
          if (i === typed.length) cls = 'bg-primary/20 rounded'
          return <span key={i} className={cls}>{char}</span>
        })}
      </div>

      {state !== 'done' && (
        <>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
          <input ref={inputRef} value={typed} onChange={onChange}
            disabled={false}
            placeholder={state === 'idle' ? 'Start typing to begin the test…' : ''}
            className={cn('w-full px-4 h-11 rounded-xl border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono',
              errors > 0 && 'border-red-400 focus:ring-red-400')} />
        </>
      )}

      {state === 'done' && (
        <div className="rounded-xl border bg-card p-4 text-center space-y-3">
          <p className="text-2xl font-bold text-primary">{wpm} WPM</p>
          <p className="text-sm text-muted-foreground">{accuracy}% accuracy · {elapsed}s · {errors} errors</p>
          {wpm >= 60 && <p className="text-sm font-medium text-green-600 dark:text-green-400">🎉 Great speed!</p>}
          {wpm >= 40 && wpm < 60 && <p className="text-sm font-medium text-blue-600 dark:text-blue-400">👍 Above average!</p>}
          {wpm < 40 && <p className="text-sm font-medium text-muted-foreground">Keep practicing!</p>}
          <button onClick={reset}
            className="px-6 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            Try Again
          </button>
        </div>
      )}

      {state === 'idle' && (
        <button onClick={() => inputRef.current?.focus()}
          className="w-full py-2.5 rounded-xl border bg-card hover:bg-accent text-sm font-medium transition-colors">
          Click here or start typing
        </button>
      )}
    </div>
  )
}

function Stat({ label, value, highlight }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div className="rounded-xl border bg-card p-3 text-center">
      <p className={cn('text-2xl font-bold', highlight ? 'text-primary' : '')}>{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  )
}
