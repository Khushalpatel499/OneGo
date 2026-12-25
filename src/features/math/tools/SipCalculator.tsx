import { useState, useMemo } from 'react'

export default function SipCalculator() {
  const [monthly, setMonthly] = useState('5000')
  const [rate, setRate] = useState('12')
  const [years, setYears] = useState('10')

  const result = useMemo(() => {
    const P = parseFloat(monthly) || 0
    const r = (parseFloat(rate) || 0) / 100 / 12
    const n = (parseFloat(years) || 0) * 12
    if (P <= 0 || n <= 0) return null
    const invested = P * n
    let fv = 0
    if (r === 0) {
      fv = invested
    } else {
      fv = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)
    }
    const gains = fv - invested
    return { invested, gains, fv }
  }, [monthly, rate, years])

  const pct = result ? Math.round((result.invested / result.fv) * 100) : 50

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <Slider label="Monthly Investment" value={monthly} onChange={setMonthly}
        min={500} max={100000} step={500} prefix="₹" />
      <Slider label="Expected Return (p.a.)" value={rate} onChange={setRate}
        min={1} max={30} step={0.5} suffix="%" />
      <Slider label="Time Period" value={years} onChange={setYears}
        min={1} max={40} step={1} suffix=" yr" />

      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <div className="relative h-4 rounded-full overflow-hidden bg-muted">
            <div className="absolute left-0 top-0 h-full bg-primary/40 rounded-full transition-all"
              style={{ width: `${pct}%` }} />
            <div className="absolute left-0 top-0 h-full rounded-full transition-all"
              style={{ width: `${100 - pct}%`, marginLeft: `${pct}%`, background: 'hsl(var(--primary))' }} />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Invested</span><span>Returns</span>
          </div>
          <div className="space-y-3 pt-1">
            <Row label="Invested Amount" value={fmt(result.invested)} />
            <Row label="Estimated Returns" value={fmt(result.gains)} />
            <Row label="Total Value" value={fmt(result.fv)} highlight />
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center">
        Returns are estimated. Actual mutual fund returns may vary.
      </p>
    </div>
  )
}

function fmt(n: number) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

function Slider({ label, value, onChange, min, max, step, prefix = '', suffix = '' }:
  { label: string; value: string; onChange: (v: string) => void; min: number; max: number; step: number; prefix?: string; suffix?: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <label className="text-sm font-medium">{label}</label>
        <span className="text-sm font-bold text-primary">{prefix}{parseFloat(value).toLocaleString('en-IN')}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full accent-primary" />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{prefix}{min.toLocaleString('en-IN')}{suffix}</span>
        <span>{prefix}{max.toLocaleString('en-IN')}{suffix}</span>
      </div>
    </div>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`flex justify-between items-center ${highlight ? 'pt-2 border-t' : ''}`}>
      <span className={`text-sm ${highlight ? 'font-bold' : 'text-muted-foreground'}`}>{label}</span>
      <span className={`font-bold ${highlight ? 'text-xl text-primary' : 'text-sm'}`}>{value}</span>
    </div>
  )
}
