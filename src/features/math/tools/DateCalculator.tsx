import { useState } from 'react'

type Mode = 'diff' | 'add'

function daysBetween(a: Date, b: Date) {
  return Math.round(Math.abs(b.getTime() - a.getTime()) / 86400000)
}

function addDuration(base: Date, years: number, months: number, days: number, op: 'add' | 'sub') {
  const d = new Date(base)
  const sign = op === 'add' ? 1 : -1
  d.setFullYear(d.getFullYear() + sign * years)
  d.setMonth(d.getMonth() + sign * months)
  d.setDate(d.getDate() + sign * days)
  return d
}

const fmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
const toInput = (d: Date) => d.toISOString().split('T')[0]

export default function DateCalculator() {
  const [mode, setMode] = useState<Mode>('diff')
  const today = toInput(new Date())

  // diff mode
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)

  // add mode
  const [base, setBase] = useState(today)
  const [years, setYears] = useState('')
  const [months, setMonths] = useState('')
  const [days, setDays] = useState('')
  const [op, setOp] = useState<'add' | 'sub'>('add')

  const fromD = new Date(from)
  const toD = new Date(to)
  const totalDays = daysBetween(fromD, toD)
  const weeks = Math.floor(totalDays / 7)
  const remDays = totalDays % 7
  const diffMonths = Math.abs((toD.getFullYear() - fromD.getFullYear()) * 12 + toD.getMonth() - fromD.getMonth())

  const resultDate = addDuration(new Date(base), parseInt(years) || 0, parseInt(months) || 0, parseInt(days) || 0, op)

  return (
    <div className="max-w-md mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['diff', 'add'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m === 'diff' ? 'Date Difference' : 'Add / Subtract'}
          </button>
        ))}
      </div>

      {mode === 'diff' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">From</label>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)}
                className="w-full px-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">To</label>
              <input type="date" value={to} onChange={e => setTo(e.target.value)}
                className="w-full px-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <div className="rounded-xl border bg-card p-4 grid grid-cols-3 gap-3 text-center">
            <Stat label="Days" value={totalDays} />
            <Stat label="Weeks" value={`${weeks}w ${remDays}d`} />
            <Stat label="Months" value={`~${diffMonths}`} />
          </div>
          <button onClick={() => { setFrom(today); setTo(today) }}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors">Reset to today</button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Start Date</label>
            <input type="date" value={base} onChange={e => setBase(e.target.value)}
              className="w-full px-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex rounded-xl border overflow-hidden text-sm">
            {(['add', 'sub'] as const).map(o => (
              <button key={o} onClick={() => setOp(o)}
                className={`flex-1 py-2 font-medium transition-colors ${op === o ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
                {o === 'add' ? '+ Add' : '− Subtract'}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[['Years', years, setYears], ['Months', months, setMonths], ['Days', days, setDays]].map(([label, val, set]) => (
              <div key={label as string} className="space-y-1">
                <label className="text-xs text-muted-foreground">{label as string}</label>
                <input type="number" min="0" placeholder="0" value={val as string}
                  onChange={e => (set as (v: string) => void)(e.target.value)}
                  className="w-full px-2 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border bg-card p-4 space-y-1">
            <p className="text-xs text-muted-foreground">Result</p>
            <p className="font-bold text-primary">{fmt(resultDate)}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-2xl font-bold text-primary">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  )
}
