import { useState, useEffect, useCallback, useRef } from 'react'
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'

type Phase = 'work' | 'short' | 'long'

const PHASES: Record<Phase, { label: string; color: string; bg: string; default: number }> = {
  work:  { label: 'Focus',       color: 'text-red-500',   bg: 'bg-red-500',   default: 25 },
  short: { label: 'Short Break', color: 'text-green-500', bg: 'bg-green-500', default: 5  },
  long:  { label: 'Long Break',  color: 'text-blue-500',  bg: 'bg-blue-500',  default: 15 },
}

function pad(n: number) { return String(n).padStart(2, '0') }

function beep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
    osc.start(); osc.stop(ctx.currentTime + 0.6)
  } catch { /* AudioContext not available */ }
}

export default function PomodoroTimer() {
  const [durations, setDurations] = useState({ work: 25, short: 5, long: 15 })
  const [phase, setPhase] = useState<Phase>('work')
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [log, setLog] = useState<{ phase: string; at: string }[]>([])
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const total = durations[phase] * 60
  const progress = ((total - seconds) / total) * 100

  const nextPhase = useCallback((current: Phase, sess: number): Phase => {
    if (current !== 'work') return 'work'
    return (sess + 1) % 4 === 0 ? 'long' : 'short'
  }, [])

  const switchPhase = useCallback((p: Phase, sess: number) => {
    setPhase(p)
    setSeconds(durations[p] * 60)
    setRunning(false)
    setSessions(sess)
    setLog(prev => [{ phase: PHASES[p].label, at: new Date().toLocaleTimeString() }, ...prev.slice(0, 9)])
    beep()
  }, [durations])

  useEffect(() => {
    if (!running) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) {
          const newSess = phase === 'work' ? sessions + 1 : sessions
          switchPhase(nextPhase(phase, newSess), newSess)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running, phase, sessions, switchPhase, nextPhase])

  function handleReset() { setRunning(false); setSeconds(durations[phase] * 60) }
  function handleSkip() { const newSess = phase === 'work' ? sessions + 1 : sessions; switchPhase(nextPhase(phase, newSess), newSess) }
  function setDuration(p: Phase, val: number) {
    const v = Math.max(1, Math.min(60, val))
    setDurations(d => ({ ...d, [p]: v }))
    if (p === phase && !running) setSeconds(v * 60)
  }

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const ph = PHASES[phase]

  return (
    <ToolLayout toolId="pomodoro-timer" name="Pomodoro Timer" description="Focus timer using the Pomodoro technique. 25 min work, 5 min break, 15 min long break." category="text">
      <div className="space-y-4">
        {/* Phase selector */}
        <div className="flex gap-2">
          {(Object.keys(PHASES) as Phase[]).map(p => (
            <button key={p} onClick={() => { setRunning(false); setPhase(p); setSeconds(durations[p] * 60) }}
              className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-colors ${phase === p ? `${PHASES[p].bg} text-white border-transparent` : 'border-border hover:border-primary/50'}`}>
              {PHASES[p].label}
            </button>
          ))}
        </div>

        {/* Timer display */}
        <div className="rounded-xl border bg-card p-8 text-center space-y-4">
          <p className={`text-xs font-semibold uppercase tracking-widest ${ph.color}`}>{ph.label}</p>
          <p className="text-7xl font-extrabold tabular-nums font-mono tracking-tight">
            {pad(mins)}<span className="animate-pulse">:</span>{pad(secs)}
          </p>

          {/* Progress ring */}
          <div className="relative mx-auto w-48 h-2 rounded-full bg-muted overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-1000 ${ph.bg}`} style={{ width: `${progress}%` }} />
          </div>

          <p className="text-xs text-muted-foreground">Session #{sessions + 1} · {sessions} completed today</p>

          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            <Button size="lg" onClick={() => setRunning(r => !r)} className="px-10">
              {running ? <><Pause className="h-5 w-5 mr-2" />Pause</> : <><Play className="h-5 w-5 mr-2" />Start</>}
            </Button>
            <Button variant="outline" size="icon" onClick={handleSkip}><SkipForward className="h-4 w-4" /></Button>
          </div>
        </div>

        {/* Duration settings */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Durations (minutes)</p>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(PHASES) as Phase[]).map(p => (
              <div key={p}>
                <label className="text-xs text-muted-foreground">{PHASES[p].label}</label>
                <input type="number" min={1} max={60} value={durations[p]}
                  onChange={e => setDuration(p, Number(e.target.value))}
                  className="mt-1 w-full rounded-md border bg-background px-3 py-1.5 text-sm text-center font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            ))}
          </div>
        </div>

        {/* Session log */}
        {log.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Session log</p>
            <div className="space-y-1">
              {log.map((l, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{l.phase}</span>
                  <span className="font-mono text-xs text-muted-foreground">{l.at}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
