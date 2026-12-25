import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

type Unit = 'metric' | 'imperial'
type Gender = 'male' | 'female'

const ACTIVITY = [
  { label: 'Sedentary', factor: 1.2 },
  { label: 'Light (1-3x/week)', factor: 1.375 },
  { label: 'Moderate (3-5x/week)', factor: 1.55 },
  { label: 'Active (6-7x/week)', factor: 1.725 },
  { label: 'Very Active', factor: 1.9 },
]

const GOALS = [
  { label: 'Lose Weight', protein: 2.2, carbs: 2.0, fat: 0.8 },
  { label: 'Maintain', protein: 1.8, carbs: 3.0, fat: 1.0 },
  { label: 'Build Muscle', protein: 2.5, carbs: 4.0, fat: 1.0 },
]

export default function MacroCalculator() {
  const [unit, setUnit] = useState<Unit>('metric')
  const [gender, setGender] = useState<Gender>('male')
  const [age, setAge] = useState('25')
  const [weight, setWeight] = useState('75')
  const [height, setHeight] = useState('175')
  const [activity, setActivity] = useState(1.55)
  const [goalIdx, setGoalIdx] = useState(1)

  const result = useMemo(() => {
    const a = parseFloat(age) || 0
    const w = unit === 'metric' ? parseFloat(weight) || 0 : (parseFloat(weight) || 0) * 0.453592
    const h = unit === 'metric' ? parseFloat(height) || 0 : (parseFloat(height) || 0) * 2.54
    if (!a || !w || !h) return null
    const bmr = gender === 'male' ? 10 * w + 6.25 * h - 5 * a + 5 : 10 * w + 6.25 * h - 5 * a - 161
    const tdee = Math.round(bmr * activity)
    const goal = GOALS[goalIdx]
    const protein = Math.round(w * goal.protein)
    const fat = Math.round(w * goal.fat)
    const carbCals = tdee - protein * 4 - fat * 9
    const carbs = Math.round(Math.max(0, carbCals / 4))
    return { tdee, protein, carbs, fat, proteinCal: protein * 4, carbCal: carbs * 4, fatCal: fat * 9 }
  }, [unit, gender, age, weight, height, activity, goalIdx])

  const total = result ? result.proteinCal + result.carbCal + result.fatCal : 0

  return (
    <div className="max-w-md mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['metric', 'imperial'] as Unit[]).map(u => (
          <button key={u} onClick={() => setUnit(u)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${unit === u ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>{u}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Gender</label>
          <div className="flex rounded-lg border overflow-hidden text-sm">
            {(['male', 'female'] as Gender[]).map(g => (
              <button key={g} onClick={() => setGender(g)}
                className={`flex-1 py-1.5 capitalize font-medium transition-colors ${gender === g ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>{g}</button>
            ))}
          </div>
        </div>
        <Field label="Age" value={age} onChange={setAge} />
        <Field label={`Weight (${unit === 'metric' ? 'kg' : 'lbs'})`} value={weight} onChange={setWeight} />
        <Field label={`Height (${unit === 'metric' ? 'cm' : 'in'})`} value={height} onChange={setHeight} />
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
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Goal</label>
        <div className="grid grid-cols-3 gap-2">
          {GOALS.map((g, i) => (
            <button key={g.label} onClick={() => setGoalIdx(i)}
              className={cn('py-2 rounded-lg border text-xs font-medium transition-colors', goalIdx === i ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
              {g.label}
            </button>
          ))}
        </div>
      </div>
      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Daily Calories (TDEE)</span><span className="font-bold">{result.tdee} kcal</span></div>
          <div className="border-t pt-3 space-y-2">
            {[
              { label: 'Protein', g: result.protein, cal: result.proteinCal, color: 'bg-blue-500', pct: Math.round(result.proteinCal / total * 100) },
              { label: 'Carbs', g: result.carbs, cal: result.carbCal, color: 'bg-amber-500', pct: Math.round(result.carbCal / total * 100) },
              { label: 'Fat', g: result.fat, cal: result.fatCal, color: 'bg-rose-500', pct: Math.round(result.fatCal / total * 100) },
            ].map(m => (
              <div key={m.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{m.label}</span>
                  <span className="text-muted-foreground">{m.g}g · {m.cal} kcal · {m.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      <input type="number" min="0" value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
    </div>
  )
}
