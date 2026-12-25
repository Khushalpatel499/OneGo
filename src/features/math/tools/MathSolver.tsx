import { useState } from 'react'
import { cn } from '@/lib/utils'

type Mode = 'pyth' | 'speed' | 'distance' | 'time'

function fmt2(n: number) { return parseFloat(n.toFixed(4)).toString() }

function fmtTime(secs: number) {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = parseFloat((secs % 60).toFixed(2))
  if (h > 0) return `${h}h ${m}m ${s}s`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

export default function MathSolver() {
  const [mode, setMode] = useState<Mode>('pyth')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [c, setC] = useState('')
  const [speed, setSpeed] = useState('')
  const [distance, setDistance] = useState('')
  const [timeVal, setTimeVal] = useState('')
  const [speedUnit, setSpeedUnit] = useState<'kmh' | 'mph' | 'ms'>('kmh')
  const [distUnit, setDistUnit] = useState<'km' | 'mi' | 'm'>('km')

  const pythResult = (() => {
    const av = parseFloat(a), bv = parseFloat(b), cv = parseFloat(c)
    if (!isNaN(av) && !isNaN(bv) && isNaN(cv)) return { label: 'Hypotenuse (c)', value: fmt2(Math.sqrt(av * av + bv * bv)) }
    if (!isNaN(av) && isNaN(bv) && !isNaN(cv) && cv > av) return { label: 'Side b', value: fmt2(Math.sqrt(cv * cv - av * av)) }
    if (isNaN(av) && !isNaN(bv) && !isNaN(cv) && cv > bv) return { label: 'Side a', value: fmt2(Math.sqrt(cv * cv - bv * bv)) }
    if (!isNaN(av) && !isNaN(bv) && !isNaN(cv)) {
      const check = Math.abs(av * av + bv * bv - cv * cv) < 0.001
      return { label: 'Verification', value: check ? '✅ Valid right triangle' : '❌ Not a right triangle' }
    }
    return null
  })()

  const speedResult = (() => {
    const sv = parseFloat(speed), dv = parseFloat(distance), tv = parseFloat(timeVal)
    const toMs = (v: number, u: string) => u === 'kmh' ? v / 3.6 : u === 'mph' ? v * 0.44704 : v
    const toM = (v: number, u: string) => u === 'km' ? v * 1000 : u === 'mi' ? v * 1609.34 : v
    if (!isNaN(sv) && !isNaN(dv)) {
      const sMs = toMs(sv, speedUnit), dM = toM(dv, distUnit)
      return { label: 'Time', value: fmtTime(dM / sMs) }
    }
    if (!isNaN(sv) && !isNaN(tv)) {
      const sMs = toMs(sv, speedUnit)
      const dM = sMs * tv
      return { label: `Distance (${distUnit})`, value: fmt2(distUnit === 'km' ? dM / 1000 : distUnit === 'mi' ? dM / 1609.34 : dM) }
    }
    if (!isNaN(dv) && !isNaN(tv)) {
      const dM = toM(dv, distUnit)
      const sMs = dM / tv
      const sv2 = speedUnit === 'kmh' ? sMs * 3.6 : speedUnit === 'mph' ? sMs / 0.44704 : sMs
      return { label: `Speed (${speedUnit})`, value: fmt2(sv2) }
    }
    return null
  })()

  const MODES = [
    { id: 'pyth' as Mode, label: 'Pythagorean' },
    { id: 'speed' as Mode, label: 'Speed / Distance / Time' },
  ]

  return (
    <div className="max-w-md mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {MODES.map(m => (
          <button key={m.id} onClick={() => setMode(m.id)}
            className={`flex-1 py-2 font-medium transition-colors ${mode === m.id ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'pyth' && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">Enter any two values — the third will be calculated. Leave one blank.</p>
          <div className="flex items-center gap-3">
            <div className="flex-1 space-y-1">
              <label className="text-xs text-muted-foreground">Side a</label>
              <input type="number" min="0" value={a} onChange={e => setA(e.target.value)} placeholder="?"
                className="w-full px-3 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <span className="text-muted-foreground text-lg mt-4">²+</span>
            <div className="flex-1 space-y-1">
              <label className="text-xs text-muted-foreground">Side b</label>
              <input type="number" min="0" value={b} onChange={e => setB(e.target.value)} placeholder="?"
                className="w-full px-3 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <span className="text-muted-foreground text-lg mt-4">²=</span>
            <div className="flex-1 space-y-1">
              <label className="text-xs text-muted-foreground">Hypotenuse c</label>
              <input type="number" min="0" value={c} onChange={e => setC(e.target.value)} placeholder="?"
                className="w-full px-3 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          {pythResult && (
            <div className="rounded-xl border bg-card p-4 flex justify-between items-center">
              <span className="text-sm text-muted-foreground">{pythResult.label}</span>
              <span className="font-bold text-lg text-primary">{pythResult.value}</span>
            </div>
          )}
          <div className="rounded-xl border bg-muted/50 p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground mb-1">Common triples</p>
            {[[3,4,5],[5,12,13],[8,15,17],[7,24,25]].map(([x,y,z]) => (
              <button key={x} onClick={() => { setA(String(x)); setB(String(y)); setC(String(z)) }}
                className="mr-2 hover:text-primary transition-colors">{x}–{y}–{z}</button>
            ))}
          </div>
        </div>
      )}

      {mode === 'speed' && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">Fill in any two fields — the third will be calculated.</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Speed</label>
              <div className="flex gap-1">
                <input type="number" min="0" value={speed} onChange={e => setSpeed(e.target.value)} placeholder="?"
                  className="flex-1 px-2 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                <select value={speedUnit} onChange={e => setSpeedUnit(e.target.value as 'kmh'|'mph'|'ms')}
                  className="px-1 h-9 rounded-lg border bg-card text-xs focus:outline-none">
                  <option value="kmh">km/h</option><option value="mph">mph</option><option value="ms">m/s</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Distance</label>
              <div className="flex gap-1">
                <input type="number" min="0" value={distance} onChange={e => setDistance(e.target.value)} placeholder="?"
                  className="flex-1 px-2 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                <select value={distUnit} onChange={e => setDistUnit(e.target.value as 'km'|'mi'|'m')}
                  className="px-1 h-9 rounded-lg border bg-card text-xs focus:outline-none">
                  <option value="km">km</option><option value="mi">mi</option><option value="m">m</option>
                </select>
              </div>
            </div>
            <div className="space-y-1 col-span-2">
              <label className="text-xs text-muted-foreground">Time (seconds)</label>
              <input type="number" min="0" value={timeVal} onChange={e => setTimeVal(e.target.value)} placeholder="?"
                className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          {speedResult && (
            <div className="rounded-xl border bg-card p-4 flex justify-between items-center">
              <span className="text-sm text-muted-foreground">{speedResult.label}</span>
              <span className="font-bold text-lg text-primary">{speedResult.value}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
