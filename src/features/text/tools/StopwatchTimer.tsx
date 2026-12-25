import { useState, useEffect, useRef, useCallback } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Play, Pause, RotateCcw, Flag, Timer } from 'lucide-react'
import { cn } from '@/lib/utils'

function pad(n: number) { return String(n).padStart(2, '0') }
function pad3(n: number) { return String(n).padStart(3, '0') }

function beep(freq = 880, dur = 0.4) {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
    osc.start(); osc.stop(ctx.currentTime + dur)
  } catch { /* noop */ }
}

// ── Stopwatch ────────────────────────────────────────────────────────────────
function StopwatchTab() {
  const [ms, setMs] = useState(0)
  const [running, setRunning] = useState(false)
  const [laps, setLaps] = useState<number[]>([])
  const startRef = useRef<number>(0)
  const baseRef = useRef<number>(0)
  const rafRef = useRef<number>(0)

  const tick = useCallback(() => {
    setMs(baseRef.current + (Date.now() - startRef.current))
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  useEffect(() => {
    if (running) { startRef.current = Date.now(); rafRef.current = requestAnimationFrame(tick) }
    else { cancelAnimationFrame(rafRef.current); baseRef.current = ms }
    return () => cancelAnimationFrame(rafRef.current)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  function reset() { setRunning(false); setMs(0); setLaps([]); baseRef.current = 0 }
  function lap() { setLaps(l => [ms, ...l]) }

  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  const centis = Math.floor((ms % 1000) / 10)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-8 text-center space-y-5">
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Stopwatch</p>
        <p className="text-6xl sm:text-7xl font-extrabold tabular-nums font-mono tracking-tight">
          {h > 0 && <>{pad(h)}:</>}{pad(m)}:{pad(s)}<span className="text-3xl text-muted-foreground">.{pad(centis)}</span>
        </p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={reset}
            className="h-10 w-10 rounded-full border flex items-center justify-center text-muted-foreground hover:bg-accent transition-colors">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button onClick={() => setRunning(r => !r)}
            className={cn('h-14 w-14 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-lg transition-all active:scale-95',
              running ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:opacity-90')}>
            {running ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 translate-x-0.5" />}
          </button>
          <button onClick={lap} disabled={!running}
            className="h-10 w-10 rounded-full border flex items-center justify-center text-muted-foreground hover:bg-accent transition-colors disabled:opacity-30">
            <Flag className="h-4 w-4" />
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="px-4 py-2.5 border-b bg-muted/30 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Laps</span>
            <span className="text-[11px] text-muted-foreground">{laps.length} recorded</span>
          </div>
          <div className="divide-y max-h-60 overflow-y-auto scrollbar-thin">
            {laps.map((lapMs, i) => {
              const lh = Math.floor(lapMs / 3600000)
              const lm = Math.floor((lapMs % 3600000) / 60000)
              const ls = Math.floor((lapMs % 60000) / 1000)
              const lc = Math.floor((lapMs % 1000) / 10)
              const prev = laps[i + 1] ?? 0
              const diff = lapMs - prev
              const dh = Math.floor(diff / 3600000)
              const dm = Math.floor((diff % 3600000) / 60000)
              const ds = Math.floor((diff % 60000) / 1000)
              const dc = Math.floor((diff % 1000) / 10)
              return (
                <div key={i} className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-muted-foreground font-mono text-[12px]">Lap {laps.length - i}</span>
                  <span className="font-mono tabular-nums text-[13px]">
                    {lh > 0 && <>{pad(lh)}:</>}{pad(lm)}:{pad(ls)}.{pad(lc)}
                  </span>
                  <span className="font-mono tabular-nums text-[12px] text-muted-foreground">
                    +{dh > 0 && <>{pad(dh)}:</>}{pad(dm)}:{pad(ds)}.{pad(dc)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Countdown Timer ──────────────────────────────────────────────────────────
const PRESETS = [
  { label: '1 min', s: 60 },
  { label: '3 min', s: 180 },
  { label: '5 min', s: 300 },
  { label: '10 min', s: 600 },
  { label: '15 min', s: 900 },
  { label: '30 min', s: 1800 },
]

function CountdownTab() {
  const [total, setTotal] = useState(300)
  const [remaining, setRemaining] = useState(300)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [hInput, setHInput] = useState('0')
  const [mInput, setMInput] = useState('5')
  const [sInput, setSInput] = useState('0')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!running) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(intervalRef.current!)
          setRunning(false); setDone(true)
          beep(660, 0.3); setTimeout(() => beep(880, 0.5), 350)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running])

  function applyInputs() {
    const t = (parseInt(hInput) || 0) * 3600 + (parseInt(mInput) || 0) * 60 + (parseInt(sInput) || 0)
    if (t <= 0) return
    setTotal(t); setRemaining(t); setRunning(false); setDone(false)
  }

  function applyPreset(s: number) {
    setTotal(s); setRemaining(s); setRunning(false); setDone(false)
    setHInput('0'); setMInput(String(Math.floor(s / 60))); setSInput(String(s % 60))
  }

  function reset() { setRemaining(total); setRunning(false); setDone(false) }

  const progress = total > 0 ? ((total - remaining) / total) * 100 : 0
  const rh = Math.floor(remaining / 3600)
  const rm = Math.floor((remaining % 3600) / 60)
  const rs = remaining % 60

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(p => (
          <button key={p.s} onClick={() => applyPreset(p.s)}
            className={cn('rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors hover:bg-accent',
              total === p.s && remaining === p.s ? 'bg-primary text-primary-foreground border-primary' : '')}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom input */}
      <div className="flex items-center gap-2 rounded-xl border bg-card p-4">
        {[
          { label: 'H', val: hInput, set: setHInput, max: 23 },
          { label: 'M', val: mInput, set: setMInput, max: 59 },
          { label: 'S', val: sInput, set: setSInput, max: 59 },
        ].map(({ label, val, set, max }) => (
          <div key={label} className="flex-1 text-center">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">{label}</label>
            <input type="number" min={0} max={max} value={val}
              onChange={e => set(e.target.value)}
              className="w-full rounded-lg border bg-background px-2 py-1.5 text-center text-lg font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
        ))}
        <button onClick={applyInputs}
          className="mt-5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          Set
        </button>
      </div>

      {/* Display */}
      <div className={cn('rounded-xl border p-8 text-center space-y-5 transition-colors', done ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' : 'bg-card')}>
        {done && <p className="text-sm font-semibold text-green-600 dark:text-green-400 animate-pulse">⏰ Time's up!</p>}
        <p className="text-6xl sm:text-7xl font-extrabold tabular-nums font-mono tracking-tight">
          {rh > 0 && <>{pad(rh)}:</>}{pad(rm)}:{pad(rs)}
        </p>
        <div className="h-2 rounded-full bg-muted overflow-hidden mx-auto max-w-xs">
          <div className={cn('h-full rounded-full transition-all duration-1000', done ? 'bg-green-500' : 'bg-primary')}
            style={{ width: `${progress}%` }} />
        </div>
        <div className="flex items-center justify-center gap-3">
          <button onClick={reset}
            className="h-10 w-10 rounded-full border flex items-center justify-center text-muted-foreground hover:bg-accent transition-colors">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button onClick={() => { setRunning(r => !r); setDone(false) }} disabled={remaining === 0 && !done}
            className={cn('h-14 w-14 rounded-full flex items-center justify-center text-white shadow-lg transition-all active:scale-95 disabled:opacity-40',
              running ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:opacity-90')}>
            {running ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 translate-x-0.5" />}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function StopwatchTimer() {
  const [tab, setTab] = useState<'stopwatch' | 'countdown'>('stopwatch')
  return (
    <ToolLayout toolId="stopwatch-timer" name="Stopwatch & Timer" description="Precision stopwatch with lap tracking and a countdown timer with audio alert." category="text">
      <div className="space-y-4">
        <div className="flex rounded-xl border bg-muted/30 p-1 gap-1">
          {(['stopwatch', 'countdown'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn('flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors',
                tab === t ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {t === 'stopwatch' ? <><Timer className="h-3.5 w-3.5" />Stopwatch</> : <><Timer className="h-3.5 w-3.5" />Countdown</>}
            </button>
          ))}
        </div>
        {tab === 'stopwatch' ? <StopwatchTab /> : <CountdownTab />}
      </div>
    </ToolLayout>
  )
}
