import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

type Unit = 'metric' | 'imperial'

const CLIMATE = [
  { label: 'Temperate', factor: 0 },
  { label: 'Hot / Humid', factor: 500 },
  { label: 'Very Hot', factor: 1000 },
]

const ACTIVITY = [
  { label: 'Sedentary', factor: 0 },
  { label: 'Light Exercise', factor: 350 },
  { label: 'Moderate Exercise', factor: 700 },
  { label: 'Heavy Exercise', factor: 1050 },
  { label: 'Athlete', factor: 1400 },
]

export default function WaterIntakeCalculator() {
  const [unit, setUnit] = useState<Unit>('metric')
  const [weight, setWeight] = useState('70')
  const [age, setAge] = useState('25')
  const [climate, setClimate] = useState(0)
  const [activity, setActivity] = useState(0)
  const [pregnant, setPregnant] = useState(false)
  const [breastfeeding, setBreastfeeding] = useState(false)

  const result = useMemo(() => {
    const w = unit === 'metric' ? parseFloat(weight) || 0 : (parseFloat(weight) || 0) * 0.453592
    const a = parseInt(age) || 25
    if (!w) return null
    let base = w * 35
    if (a > 55) base = w * 30
    base += activity + climate
    if (pregnant) base += 300
    if (breastfeeding) base += 500
    const ml = Math.round(base / 50) * 50
    const glasses = Math.round(ml / 250)
    const bottles = (ml / 1000).toFixed(1)
    const oz = Math.round(ml / 29.574)
    return { ml, glasses, bottles, oz }
  }, [unit, weight, age, climate, activity, pregnant, breastfeeding])

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['metric', 'imperial'] as Unit[]).map(u => (
          <button key={u} onClick={() => setUnit(u)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${unit === u ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>{u}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Weight ({unit === 'metric' ? 'kg' : 'lbs'})</label>
          <input type="number" min="0" value={weight} onChange={e => setWeight(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Age</label>
          <input type="number" min="1" max="120" value={age} onChange={e => setAge(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Climate</label>
        <div className="flex gap-2">
          {CLIMATE.map(c => (
            <button key={c.factor} onClick={() => setClimate(c.factor)}
              className={cn('flex-1 py-1.5 rounded-lg border text-xs font-medium transition-colors', climate === c.factor ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Activity Level</label>
        <div className="flex flex-wrap gap-1.5">
          {ACTIVITY.map(a => (
            <button key={a.factor} onClick={() => setActivity(a.factor)}
              className={cn('px-3 py-1 rounded-full border text-xs font-medium transition-colors', activity === a.factor ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-4">
        {[['Pregnant', pregnant, setPregnant], ['Breastfeeding', breastfeeding, setBreastfeeding]].map(([label, val, set]) => (
          <label key={label as string} className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={val as boolean} onChange={e => (set as (v: boolean) => void)(e.target.checked)} className="rounded" />
            {label as string}
          </label>
        ))}
      </div>
      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="text-center">
            <p className="text-4xl font-bold text-primary">{result.ml} <span className="text-lg font-normal text-muted-foreground">ml</span></p>
            <p className="text-sm text-muted-foreground mt-1">per day</p>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center">
            <div><p className="font-bold text-lg">{result.glasses}</p><p className="text-xs text-muted-foreground">glasses (250ml)</p></div>
            <div><p className="font-bold text-lg">{result.bottles}L</p><p className="text-xs text-muted-foreground">bottles (1L)</p></div>
            <div><p className="font-bold text-lg">{result.oz} oz</p><p className="text-xs text-muted-foreground">fluid ounces</p></div>
          </div>
          <div className="flex gap-1 pt-1">
            {Array.from({ length: Math.min(result.glasses, 12) }, (_, i) => (
              <div key={i} className="flex-1 h-6 rounded bg-blue-100 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 flex items-end justify-center pb-0.5">
                <div className="w-full bg-blue-400 dark:bg-blue-500 rounded-sm" style={{ height: '60%' }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
