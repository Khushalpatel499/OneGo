import { useState, useRef } from 'react'

type AnimType = 'fade' | 'slide' | 'bounce' | 'spin' | 'pulse' | 'shake' | 'zoom' | 'flip'

const PRESETS: Record<AnimType, { label: string; keyframes: string; defaults: Record<string, string> }> = {
  fade:   { label: 'Fade In', keyframes: 'from { opacity: 0; } to { opacity: 1; }', defaults: { duration: '0.5', timing: 'ease', iteration: '1', direction: 'normal', fillMode: 'both' } },
  slide:  { label: 'Slide In', keyframes: 'from { transform: translateX(-40px); opacity: 0; } to { transform: translateX(0); opacity: 1; }', defaults: { duration: '0.5', timing: 'ease-out', iteration: '1', direction: 'normal', fillMode: 'both' } },
  bounce: { label: 'Bounce', keyframes: '0%,100% { transform: translateY(0); } 50% { transform: translateY(-30px); }', defaults: { duration: '0.8', timing: 'ease', iteration: 'infinite', direction: 'normal', fillMode: 'none' } },
  spin:   { label: 'Spin', keyframes: 'from { transform: rotate(0deg); } to { transform: rotate(360deg); }', defaults: { duration: '1', timing: 'linear', iteration: 'infinite', direction: 'normal', fillMode: 'none' } },
  pulse:  { label: 'Pulse', keyframes: '0%,100% { transform: scale(1); } 50% { transform: scale(1.15); }', defaults: { duration: '1', timing: 'ease-in-out', iteration: 'infinite', direction: 'normal', fillMode: 'none' } },
  shake:  { label: 'Shake', keyframes: '0%,100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); }', defaults: { duration: '0.4', timing: 'ease-in-out', iteration: '3', direction: 'normal', fillMode: 'none' } },
  zoom:   { label: 'Zoom In', keyframes: 'from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; }', defaults: { duration: '0.4', timing: 'ease-out', iteration: '1', direction: 'normal', fillMode: 'both' } },
  flip:   { label: 'Flip', keyframes: 'from { transform: rotateY(90deg); opacity: 0; } to { transform: rotateY(0deg); opacity: 1; }', defaults: { duration: '0.6', timing: 'ease-out', iteration: '1', direction: 'normal', fillMode: 'both' } },
}

const TIMINGS = ['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'cubic-bezier(0.34,1.56,0.64,1)']
const DIRECTIONS = ['normal', 'reverse', 'alternate', 'alternate-reverse']
const FILL_MODES = ['none', 'forwards', 'backwards', 'both']

export default function CssAnimationGenerator() {
  const [type, setType] = useState<AnimType>('fade')
  const [duration, setDuration] = useState('0.5')
  const [timing, setTiming] = useState('ease')
  const [delay, setDelay] = useState('0')
  const [iteration, setIteration] = useState('1')
  const [direction, setDirection] = useState('normal')
  const [fillMode, setFillMode] = useState('both')
  const [copied, setCopied] = useState(false)
  const [playing, setPlaying] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)

  const animName = `onego-${type}`
  const css = `@keyframes ${animName} {\n  ${PRESETS[type].keyframes}\n}\n\n.animated {\n  animation: ${animName} ${duration}s ${timing} ${delay}s ${iteration} ${direction} ${fillMode};\n}`

  function play() {
    const el = previewRef.current
    if (!el || playing) return
    setPlaying(true)
    el.style.animation = 'none'
    void el.offsetWidth
    el.style.animation = `${animName} ${duration}s ${timing} ${delay}s ${iteration} ${direction} ${fillMode}`
    setTimeout(() => setPlaying(false), (parseFloat(duration) + parseFloat(delay)) * 1000 + 200)
  }

  function copy() {
    navigator.clipboard.writeText(css)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function applyPreset(t: AnimType) {
    setType(t)
    const d = PRESETS[t].defaults
    setDuration(d.duration); setTiming(d.timing); setIteration(d.iteration)
    setDirection(d.direction); setFillMode(d.fillMode)
  }

  return (
    <div className="max-w-lg mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(PRESETS) as AnimType[]).map(t => (
          <button key={t} onClick={() => applyPreset(t)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${type === t ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}>
            {PRESETS[t].label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Duration (s)">
          <input type="number" value={duration} onChange={e => setDuration(e.target.value)} step="0.1" min="0.1"
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
        </Field>
        <Field label="Delay (s)">
          <input type="number" value={delay} onChange={e => setDelay(e.target.value)} step="0.1" min="0"
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
        </Field>
        <Field label="Timing Function">
          <select value={timing} onChange={e => setTiming(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
            {TIMINGS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Iteration Count">
          <input type="text" value={iteration} onChange={e => setIteration(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder="1 or infinite" />
        </Field>
        <Field label="Direction">
          <select value={direction} onChange={e => setDirection(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
            {DIRECTIONS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Fill Mode">
          <select value={fillMode} onChange={e => setFillMode(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
            {FILL_MODES.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </Field>
      </div>

      {/* Preview */}
      <style>{`@keyframes ${animName} { ${PRESETS[type].keyframes} }`}</style>
      <div className="rounded-xl border bg-muted/30 p-8 flex items-center justify-center min-h-[140px]">
        <div ref={previewRef}
          className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground text-3xl shadow-lg">
          ✨
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={play} disabled={playing}
          className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm disabled:opacity-50">
          ▶ Play
        </button>
        <button onClick={copy}
          className="flex-1 py-2 rounded-lg bg-muted font-medium text-sm">
          {copied ? '✓ Copied!' : 'Copy CSS'}
        </button>
      </div>

      <pre className="rounded-xl bg-muted p-4 text-xs overflow-x-auto whitespace-pre-wrap font-mono">{css}</pre>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  )
}
