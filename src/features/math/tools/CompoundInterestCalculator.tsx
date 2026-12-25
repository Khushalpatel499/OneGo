import { useState, useMemo } from 'react'

const FREQ = [
  { label: 'Annually', n: 1 },
  { label: 'Semi-annually', n: 2 },
  { label: 'Quarterly', n: 4 },
  { label: 'Monthly', n: 12 },
  { label: 'Daily', n: 365 },
]

function fmt(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState('10000')
  const [rate, setRate] = useState('8')
  const [years, setYears] = useState('5')
  const [freq, setFreq] = useState(12)
  const [monthly, setMonthly] = useState('')

  const result = useMemo(() => {
    const P = parseFloat(principal) || 0
    const r = (parseFloat(rate) || 0) / 100
    const t = parseFloat(years) || 0
    const n = freq
    const PMT = parseFloat(monthly) || 0

    // A = P(1 + r/n)^(nt)
    const base = P * Math.pow(1 + r / n, n * t)
    // Future value of recurring deposits: PMT * [((1+r/n)^(nt) - 1) / (r/n)]
    const contrib = PMT > 0 && r > 0 ? PMT * ((Math.pow(1 + r / n, n * t) - 1) / (r / n)) : PMT * n * t * 12 / 12
    const total = base + contrib
    const interest = total - P - PMT * 12 * t

    return { total, interest, base, contrib }
  }, [principal, rate, years, freq, monthly])

  const totalInvested = (parseFloat(principal) || 0) + (parseFloat(monthly) || 0) * 12 * (parseFloat(years) || 0)
  const growthPct = totalInvested > 0 ? ((result.total - totalInvested) / totalInvested) * 100 : 0

  return (
    <div className="max-w-md mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Principal ($)" value={principal} onChange={setPrincipal} placeholder="10000" />
        <Field label="Annual Rate (%)" value={rate} onChange={setRate} placeholder="8" />
        <Field label="Time (years)" value={years} onChange={setYears} placeholder="5" />
        <Field label="Monthly Deposit ($)" value={monthly} onChange={setMonthly} placeholder="0 (optional)" />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Compounding Frequency</label>
        <div className="flex flex-wrap gap-1.5">
          {FREQ.map(f => (
            <button key={f.n} onClick={() => setFreq(f.n)}
              className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${freq === f.n ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Total Invested</span>
          <span className="font-medium">${fmt(totalInvested)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Interest Earned</span>
          <span className="font-medium text-green-600 dark:text-green-400">+${fmt(result.interest)}</span>
        </div>
        <div className="flex justify-between items-center pt-2 border-t">
          <span className="font-bold">Final Amount</span>
          <span className="text-2xl font-bold text-primary">${fmt(result.total)}</span>
        </div>
        {growthPct > 0 && (
          <div className="rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200/60 dark:border-green-800/30 px-3 py-2 text-center">
            <span className="text-sm font-semibold text-green-700 dark:text-green-400">
              {growthPct.toFixed(1)}% growth on your investment
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <input type="number" min="0" placeholder={placeholder} value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
    </div>
  )
}
