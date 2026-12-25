import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

type Unit = 'metric' | 'imperial'
type Goal = 'lose' | 'maintain' | 'gain'

const ACTIVITY = [
  { label: 'Sedentary', desc: 'Little or no exercise', factor: 1.2 },
  { label: 'Light', desc: '1–3 days/week', factor: 1.375 },
  { label: 'Moderate', desc: '3–5 days/week', factor: 1.55 },
  { label: 'Active', desc: '6–7 days/week', factor: 1.725 },
  { label: 'Very Active', desc: 'Hard exercise + physical job', factor: 1.9 },
]

export default function CalorieCalculator() {
  const [unit, setUnit] = useState<Unit>('metric')
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const [age, setAge] = useState('25')
  const [weight, setWeight] = useState('70')
  const [height, setHeight] = useState('175')
  const [heightFt, setHeightFt] = useState('5')
  const [heightIn, setHeightIn] = useState('9')
  const [activity, setActivity] = useState(1.55)
  const [goal, setGoal] = useState<Goal>('maintain')

  const result = useMemo(() => {
    const a = parseFloat(age) || 0
    const w = unit === 'metric' ? parseFloat(weight) || 0 : (parseFloat(weight) || 0) * 0.453592
    const h = unit === 'metric'
      ? parseFloat(height) || 0
      : (parseFloat(heightFt) || 0) * 30.48 + (parseFloat(heightIn) || 0) * 2.54

    if (!a || !w || !h) return null

    // Mifflin-St Jeor
    const bmr = gender === 'male'
      ? 10 * w + 6.25 * h - 5 * a + 5
      : 10 * w + 6.25 * h - 5 * a - 161

    const tdee = bmr * activity
    const lose = tdee - 500
    const gain = tdee + 300

    return { bmr: Math.round(bmr), tdee: Math.round(tdee), lose: Math.round(lose), gain: Math.round(gain) }
  }, [unit, gender, age, weight, height, heightFt, heightIn, activity])

  const goalCalories = result ? (goal === 'lose' ? result.lose : goal === 'gain' ? result.gain : result.tdee) : 0

  return (
    <div className="max-w-md mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['metric', 'imperial'] as Unit[]).map(u => (
          <button key={u} onClick={() => setUnit(u)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${unit === u ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {u}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Gender</label>
          <div className="flex rounded-lg border overflow-hidden text-sm">
            {(['male', 'female'] as const).map(g => (
              <button key={g} onClick={() => setGender(g)}
                className={`flex-1 py-1.5 capitalize font-medium transition-colors ${gender === g ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
                {g}
              </button>
            ))}
          </div>
        </div>
        <Field label="Age (years)" value={age} onChange={setAge} />
        <Field label={`Weight (${unit === 'metric' ? 'kg' : 'lbs'})`} value={weight} onChange={setWeight} />
        {unit === 'metric'
          ? <Field label="Height (cm)" value={height} onChange={setHeight} />
          : <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Height</label>
              <div className="flex gap-1">
                <input type="number" min="0" placeholder="ft" value={heightFt} onChange={e => setHeightFt(e.target.value)}
                  className="w-full px-2 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
                <input type="number" min="0" max="11" placeholder="in" value={heightIn} onChange={e => setHeightIn(e.target.value)}
                  className="w-full px-2 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
        }
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Activity Level</label>
        {ACTIVITY.map(a => (
          <button key={a.factor} onClick={() => setActivity(a.factor)}
            className={cn('w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm transition-colors',
              activity === a.factor ? 'border-primary bg-primary/5 text-primary' : 'bg-card hover:bg-accent')}>
            <span className="font-medium">{a.label}</span>
            <span className="text-xs text-muted-foreground">{a.desc}</span>
          </button>
        ))}
      </div>

      {result && (
        <>
          <div className="space-y-2">
            <label className="text-sm font-medium">Goal</label>
            <div className="grid grid-cols-3 gap-2">
              {([['lose','Lose Weight'],['maintain','Maintain'],['gain','Gain Muscle']] as [Goal,string][]).map(([g, l]) => (
                <button key={g} onClick={() => setGoal(g)}
                  className={cn('py-2 rounded-lg border text-xs font-medium transition-colors',
                    goal === g ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">BMR (base metabolic rate)</span>
              <span className="font-medium">{result.bmr} kcal</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">TDEE (maintenance)</span>
              <span className="font-medium">{result.tdee} kcal</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="font-bold">Daily Target</span>
              <span className="text-2xl font-bold text-primary">{goalCalories} kcal</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {goal === 'lose' ? '500 kcal deficit = ~0.5kg/week loss' : goal === 'gain' ? '300 kcal surplus for lean muscle gain' : 'Eat this to maintain your current weight'}
            </p>
          </div>
        </>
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
