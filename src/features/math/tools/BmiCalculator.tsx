import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

type Unit = 'metric' | 'imperial'

const BMI_RANGES = [
  { max: 18.5, label: 'Underweight', color: 'text-blue-500',  bg: 'bg-blue-50 dark:bg-blue-950/30',  bar: 'bg-blue-400' },
  { max: 25,   label: 'Normal',      color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950/30', bar: 'bg-green-500' },
  { max: 30,   label: 'Overweight',  color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/30', bar: 'bg-amber-400' },
  { max: Infinity, label: 'Obese',   color: 'text-red-500',   bg: 'bg-red-50 dark:bg-red-950/30',    bar: 'bg-red-500' },
]

function getRange(bmi: number) {
  return BMI_RANGES.find(r => bmi < r.max)!
}

export default function BmiCalculator() {
  const [unit, setUnit] = useState<Unit>('metric')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [heightFt, setHeightFt] = useState('')
  const [heightIn, setHeightIn] = useState('')

  const bmi = (() => {
    const w = parseFloat(weight)
    if (!w || w <= 0) return null
    if (unit === 'metric') {
      const h = parseFloat(height) / 100
      if (!h || h <= 0) return null
      return w / (h * h)
    } else {
      const ft = parseFloat(heightFt) || 0
      const inches = parseFloat(heightIn) || 0
      const totalIn = ft * 12 + inches
      if (!totalIn) return null
      const lbs = w
      return (703 * lbs) / (totalIn * totalIn)
    }
  })()

  const range = bmi ? getRange(bmi) : null
  // Bar position: BMI 10–40 mapped to 0–100%
  const barPct = bmi ? Math.min(100, Math.max(0, ((bmi - 10) / 30) * 100)) : 0

  return (
    <ToolLayout toolId="bmi-calculator" name="BMI Calculator" description="Calculate Body Mass Index with healthy weight range guidance." category="math">
      <div className="space-y-6">
        {/* Unit toggle */}
        <div className="inline-flex rounded-lg border p-1 gap-1">
          {(['metric', 'imperial'] as Unit[]).map(u => (
            <button key={u} onClick={() => setUnit(u)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${unit === u ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              {u}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Weight ({unit === 'metric' ? 'kg' : 'lbs'})</label>
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)} min="1" placeholder={unit === 'metric' ? '70' : '154'}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          {unit === 'metric' ? (
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} min="1" placeholder="175"
                className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Height</label>
              <div className="flex gap-2">
                <input type="number" value={heightFt} onChange={e => setHeightFt(e.target.value)} placeholder="5" min="0"
                  className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                <span className="flex items-center text-sm text-muted-foreground shrink-0">ft</span>
                <input type="number" value={heightIn} onChange={e => setHeightIn(e.target.value)} placeholder="9" min="0" max="11"
                  className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                <span className="flex items-center text-sm text-muted-foreground shrink-0">in</span>
              </div>
            </div>
          )}
        </div>

        {bmi && range && (
          <div className="space-y-4">
            {/* Result card */}
            <div className={`rounded-xl border p-5 text-center ${range.bg}`}>
              <p className={`text-5xl font-extrabold tabular-nums ${range.color}`}>{bmi.toFixed(1)}</p>
              <p className={`text-lg font-semibold mt-1 ${range.color}`}>{range.label}</p>
            </div>

            {/* Visual scale */}
            <div className="space-y-2">
              <div className="relative h-3 rounded-full overflow-hidden flex">
                <div className="flex-1 bg-blue-400" />
                <div className="flex-1 bg-green-500" />
                <div className="flex-1 bg-amber-400" />
                <div className="flex-1 bg-red-500" />
              </div>
              {/* Needle */}
              <div className="relative h-2">
                <div className="absolute w-0.5 h-3 -top-1 bg-foreground rounded-full transition-all duration-500"
                  style={{ left: `${barPct}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>10</span><span>18.5</span><span>25</span><span>30</span><span>40+</span>
              </div>
            </div>

            {/* Category table */}
            <div className="rounded-xl border overflow-hidden">
              <table className="w-full text-[12px]">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground">Category</th>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground">BMI Range</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Underweight', range: '< 18.5' },
                    { label: 'Normal weight', range: '18.5 – 24.9' },
                    { label: 'Overweight', range: '25 – 29.9' },
                    { label: 'Obese', range: '≥ 30' },
                  ].map(row => (
                    <tr key={row.label} className={`border-t ${row.label.toLowerCase().startsWith(range.label.toLowerCase().split(' ')[0]) ? 'bg-accent font-semibold' : ''}`}>
                      <td className="px-3 py-2">{row.label}</td>
                      <td className="px-3 py-2 tabular-nums">{row.range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
