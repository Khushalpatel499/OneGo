import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

type Mode = 'pace' | 'time' | 'distance'

function toSeconds(h: string, m: string, s: string) {
  return (parseInt(h) || 0) * 3600 + (parseInt(m) || 0) * 60 + (parseInt(s) || 0)
}

function fromSeconds(total: number) {
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = Math.round(total % 60)
  return { h, m, s }
}

function fmtTime(total: number) {
  const { h, m, s } = fromSeconds(total)
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  return `${m}:${String(s).padStart(2,'0')}`
}

function fmtPace(secsPerKm: number) {
  const m = Math.floor(secsPerKm / 60)
  const s = Math.round(secsPerKm % 60)
  return `${m}:${String(s).padStart(2,'0')}`
}

const RACES = [
  { label: '5K', km: 5 },
  { label: '10K', km: 10 },
  { label: 'Half Marathon', km: 21.0975 },
  { label: 'Marathon', km: 42.195 },
]

export default function PaceCalculator() {
  const [mode, setMode] = useState<Mode>('pace')
  const [distKm, setDistKm] = useState('5')
  const [paceM, setPaceM] = useState('6')
  const [paceS, setPaceS] = useState('0')
  const [timeH, setTimeH] = useState('0')
  const [timeM, setTimeM] = useState('30')
  const [timeS, setTimeS] = useState('0')
  const [unit, setUnit] = useState<'km' | 'mi'>('km')

  const dist = parseFloat(distKm) || 0
  const paceTotal = toSeconds('0', paceM, paceS)
  const timeTotal = toSeconds(timeH, timeM, timeS)

  const result = useMemo(() => {
    if (mode === 'pace' && dist && paceTotal) {
      const totalSecs = dist * paceTotal
      const speed = dist / (totalSecs / 3600)
      return { time: fmtTime(totalSecs), pace: fmtPace(paceTotal), speed: speed.toFixed(2) }
    }
    if (mode === 'time' && dist && timeTotal) {
      const pacePerKm = timeTotal / dist
      const speed = dist / (timeTotal / 3600)
      return { time: fmtTime(timeTotal), pace: fmtPace(pacePerKm), speed: speed.toFixed(2) }
    }
    if (mode === 'distance' && timeTotal && paceTotal) {
      const d = timeTotal / paceTotal
      const speed = d / (timeTotal / 3600)
      return { distance: d.toFixed(2), pace: fmtPace(paceTotal), speed: speed.toFixed(2) }
    }
    return null
  }, [mode, dist, paceTotal, timeTotal])

  const racePredictions = paceTotal > 0 ? RACES.map(r => ({
    ...r, time: fmtTime(r.km * paceTotal)
  })) : []

  return (
    <div className="max-w-md mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['pace','time','distance'] as Mode[]).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m === 'pace' ? 'Find Time' : m === 'time' ? 'Find Pace' : 'Find Distance'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {mode !== 'distance' && (
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Distance (km)</label>
            <input type="number" min="0" step="0.1" value={distKm} onChange={e => setDistKm(e.target.value)}
              className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        )}
        {mode !== 'time' && (
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Pace (min:sec per km)</label>
            <div className="flex gap-1">
              <input type="number" min="0" max="59" placeholder="min" value={paceM} onChange={e => setPaceM(e.target.value)}
                className="w-full px-2 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
              <input type="number" min="0" max="59" placeholder="sec" value={paceS} onChange={e => setPaceS(e.target.value)}
                className="w-full px-2 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
        )}
        {mode !== 'pace' && (
          <div className="space-y-1 col-span-2">
            <label className="text-xs text-muted-foreground">Time (h : min : sec)</label>
            <div className="flex gap-1">
              {[['h', timeH, setTimeH], ['min', timeM, setTimeM], ['sec', timeS, setTimeS]].map(([p, v, s]) => (
                <input key={p as string} type="number" min="0" max="59" placeholder={p as string}
                  value={v as string} onChange={e => (s as (v:string)=>void)(e.target.value)}
                  className="w-full px-2 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
              ))}
            </div>
          </div>
        )}
      </div>

      {result && (
        <div className="rounded-xl border bg-card p-4 grid grid-cols-3 gap-3 text-center">
          {result.time && <Stat label="Finish Time" value={result.time} />}
          {(result as {distance?: string}).distance && <Stat label="Distance" value={`${(result as {distance?: string}).distance} km`} />}
          <Stat label="Pace /km" value={result.pace} />
          <Stat label="Speed" value={`${result.speed} km/h`} />
        </div>
      )}

      {racePredictions.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Race Predictions</p>
          <div className="grid grid-cols-2 gap-2">
            {racePredictions.map(r => (
              <div key={r.label} className="rounded-xl border bg-card px-3 py-2.5 flex justify-between items-center">
                <span className="text-sm font-medium">{r.label}</span>
                <span className="font-mono text-sm text-primary font-bold">{r.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-lg font-bold text-primary">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  )
}
