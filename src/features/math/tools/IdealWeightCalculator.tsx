import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

type Unit = 'metric' | 'imperial'
type Gender = 'male' | 'female'

function idealWeights(h: number, gender: Gender) {
  // h in cm
  const hIn = h / 2.54
  const over5ft = Math.max(0, hIn - 60)
  const devine = gender === 'male' ? 50 + 2.3 * over5ft : 45.5 + 2.3 * over5ft
  const robinson = gender === 'male' ? 52 + 1.9 * over5ft : 49 + 1.7 * over5ft
  const miller = gender === 'male' ? 56.2 + 1.41 * over5ft : 53.1 + 1.36 * over5ft
  const hamwi = gender === 'male' ? 48 + 2.7 * over5ft : 45.5 + 2.2 * over5ft
  const avg = (devine + robinson + miller + hamwi) / 4
  // healthy BMI range 18.5–24.9
  const hM = h / 100
  const low = 18.5 * hM * hM
  const high = 24.9 * hM * hM
  return { devine, robinson, miller, hamwi, avg, low, high }
}

export default function IdealWeightCalculator() {
  const [unit, setUnit] = useState<Unit>('metric')
  const [gender, setGender] = useState<Gender>('male')
  const [height, setHeight] = useState('175')
  const [heightFt, setHeightFt] = useState('5')
  const [heightIn, setHeightIn] = useState('9')
  const [currentWeight, setCurrentWeight] = useState('')

  const heightCm = unit === 'metric'
    ? parseFloat(height) || 0
    : (parseFloat(heightFt) || 0) * 30.48 + (parseFloat(heightIn) || 0) * 2.54

  const result = useMemo(() => {
    if (!heightCm) return null
    return idealWeights(heightCm, gender)
  }, [heightCm, gender])

  const fmt = (kg: number) => unit === 'metric' ? `${kg.toFixed(1)} kg` : `${(kg * 2.20462).toFixed(1)} lbs`

  const currentKg = unit === 'metric'
    ? parseFloat(currentWeight) || 0
    : (parseFloat(currentWeight) || 0) * 0.453592

  const diff = result && currentKg ? currentKg - result.avg : 0

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['metric', 'imperial'] as Unit[]).map(u => (
          <button key={u} onClick={() => setUnit(u)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${unit === u ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>{u}</button>
        ))}
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Gender</label>
        <div className="flex rounded-lg border overflow-hidden text-sm">
          {(['male', 'female'] as Gender[]).map(g => (
            <button key={g} onClick={() => setGender(g)}
              className={`flex-1 py-1.5 capitalize font-medium transition-colors ${gender === g ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>{g}</button>
          ))}
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Height</label>
        {unit === 'metric'
          ? <input type="number" min="100" max="250" value={height} onChange={e => setHeight(e.target.value)} placeholder="cm"
              className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          : <div className="flex gap-2">
              <input type="number" min="4" max="8" value={heightFt} onChange={e => setHeightFt(e.target.value)} placeholder="ft"
                className="w-full px-3 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
              <input type="number" min="0" max="11" value={heightIn} onChange={e => setHeightIn(e.target.value)} placeholder="in"
                className="w-full px-3 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
        }
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Current Weight (optional)</label>
        <input type="number" min="0" value={currentWeight} onChange={e => setCurrentWeight(e.target.value)}
          placeholder={unit === 'metric' ? 'kg' : 'lbs'}
          className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>
      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="text-center pb-2 border-b">
            <p className="text-xs text-muted-foreground mb-1">Healthy BMI Range</p>
            <p className="text-lg font-bold text-primary">{fmt(result.low)} – {fmt(result.high)}</p>
          </div>
          <div className="space-y-1.5">
            {[
              { label: 'Devine Formula', val: result.devine },
              { label: 'Robinson Formula', val: result.robinson },
              { label: 'Miller Formula', val: result.miller },
              { label: 'Hamwi Formula', val: result.hamwi },
            ].map(f => (
              <div key={f.label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{f.label}</span>
                <span className="font-medium">{fmt(f.val)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm pt-2 border-t">
              <span className="font-bold">Average</span>
              <span className="font-bold text-primary">{fmt(result.avg)}</span>
            </div>
          </div>
          {currentKg > 0 && (
            <div className={cn('rounded-lg px-3 py-2 text-sm font-medium text-center', diff > 0 ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400' : 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400')}>
              {diff > 0 ? `${fmt(Math.abs(diff))} above ideal average` : diff < 0 ? `${fmt(Math.abs(diff))} below ideal average` : 'At ideal weight!'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
