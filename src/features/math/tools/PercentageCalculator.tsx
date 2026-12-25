import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

interface Calc {
  label: string
  inputs: { id: string; label: string; placeholder: string }[]
  compute: (vals: Record<string, number>) => string
}

const CALCS: Calc[] = [
  {
    label: 'X% of Y',
    inputs: [
      { id: 'pct', label: 'Percentage (%)', placeholder: '25' },
      { id: 'val', label: 'Value', placeholder: '200' },
    ],
    compute: ({ pct, val }) => ((pct / 100) * val).toFixed(4).replace(/\.?0+$/, ''),
  },
  {
    label: 'X is what % of Y',
    inputs: [
      { id: 'x', label: 'X', placeholder: '50' },
      { id: 'y', label: 'Y', placeholder: '200' },
    ],
    compute: ({ x, y }) => y === 0 ? 'Error' : ((x / y) * 100).toFixed(4).replace(/\.?0+$/, '') + '%',
  },
  {
    label: '% change from X to Y',
    inputs: [
      { id: 'from', label: 'From', placeholder: '80' },
      { id: 'to', label: 'To', placeholder: '100' },
    ],
    compute: ({ from, to }) => from === 0 ? 'Error' : (((to - from) / Math.abs(from)) * 100).toFixed(4).replace(/\.?0+$/, '') + '%',
  },
  {
    label: 'Increase X by Y%',
    inputs: [
      { id: 'base', label: 'Value', placeholder: '100' },
      { id: 'inc', label: 'Increase (%)', placeholder: '15' },
    ],
    compute: ({ base, inc }) => (base * (1 + inc / 100)).toFixed(4).replace(/\.?0+$/, ''),
  },
  {
    label: 'Decrease X by Y%',
    inputs: [
      { id: 'base', label: 'Value', placeholder: '100' },
      { id: 'dec', label: 'Decrease (%)', placeholder: '15' },
    ],
    compute: ({ base, dec }) => (base * (1 - dec / 100)).toFixed(4).replace(/\.?0+$/, ''),
  },
]

function CalcCard({ calc }: { calc: Calc }) {
  const [vals, setVals] = useState<Record<string, string>>({})

  const numVals = Object.fromEntries(
    calc.inputs.map(i => [i.id, parseFloat(vals[i.id] ?? '') || 0])
  )
  const allFilled = calc.inputs.every(i => vals[i.id] !== undefined && vals[i.id] !== '')
  const result = allFilled ? calc.compute(numVals) : ''

  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <p className="text-sm font-semibold">{calc.label}</p>
      <div className="grid grid-cols-2 gap-3">
        {calc.inputs.map(inp => (
          <div key={inp.id} className="space-y-1">
            <label className="text-xs text-muted-foreground">{inp.label}</label>
            <input
              type="number"
              placeholder={inp.placeholder}
              value={vals[inp.id] ?? ''}
              onChange={e => setVals(v => ({ ...v, [inp.id]: e.target.value }))}
              className="w-full rounded-md border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        ))}
      </div>
      {result && (
        <div className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2">
          <span className="text-lg font-bold text-primary">{result}</span>
          <CopyButton text={result} />
        </div>
      )}
    </div>
  )
}

export default function PercentageCalculator() {
  return (
    <ToolLayout toolId="percentage-calculator" name="Percentage Calculator" description="Calculate percentages, changes, increases and decreases instantly." category="math">
      <div className="space-y-3">
        {CALCS.map(c => <CalcCard key={c.label} calc={c} />)}
      </div>
    </ToolLayout>
  )
}
