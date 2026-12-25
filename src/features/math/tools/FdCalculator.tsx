import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

const FREQ_OPTIONS = [
  { label: 'Monthly', n: 12 },
  { label: 'Quarterly', n: 4 },
  { label: 'Half-Yearly', n: 2 },
  { label: 'Yearly', n: 1 },
]

export default function FdCalculator() {
  const [principal, setPrincipal] = useState('100000')
  const [rate, setRate] = useState('7')
  const [years, setYears] = useState('3')
  const [freq, setFreq] = useState(4)

  const result = useMemo(() => {
    const P = parseFloat(principal) || 0
    const r = (parseFloat(rate) || 0) / 100
    const t = parseFloat(years) || 0
    const n = freq
    if (P <= 0 || t <= 0) return null
    const maturity = P * Math.pow(1 + r / n, n * t)
    const interest = maturity - P
    return { maturity, interest }
  }, [principal, rate, years, freq])

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-1">
        <label className="text-sm font-medium">Principal Amount</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
          <input type="number" min="0" placeholder="100000"
            value={principal} onChange={e => setPrincipal(e.target.value)}
            className="w-full pl-7 pr-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Interest Rate (p.a.)</label>
          <span className="text-sm font-bold text-primary">{rate}%</span>
        </div>
        <input type="range" min={1} max={15} step={0.1} value={rate}
          onChange={e => setRate(e.target.value)} className="w-full accent-primary" />
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Duration</label>
          <span className="text-sm font-bold text-primary">{years} yr</span>
        </div>
        <input type="range" min={1} max={10} step={1} value={years}
          onChange={e => setYears(e.target.value)} className="w-full accent-primary" />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Compounding Frequency</label>
        <div className="grid grid-cols-2 gap-2">
          {FREQ_OPTIONS.map(f => (
            <button key={f.n} onClick={() => setFreq(f.n)}
              className={cn('py-2 rounded-lg border text-sm font-medium transition-colors',
                freq === f.n ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <Row label="Principal" value={`₹${parseFloat(principal).toLocaleString('en-IN')}`} />
          <Row label="Interest Earned" value={`₹${Math.round(result.interest).toLocaleString('en-IN')}`} />
          <Row label="Maturity Amount" value={`₹${Math.round(result.maturity).toLocaleString('en-IN')}`} highlight />
        </div>
      )}
    </div>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn('flex justify-between items-center', highlight && 'pt-2 border-t')}>
      <span className={cn('text-sm', highlight ? 'font-bold' : 'text-muted-foreground')}>{label}</span>
      <span className={cn('font-bold', highlight ? 'text-xl text-primary' : 'text-sm')}>{value}</span>
    </div>
  )
}
