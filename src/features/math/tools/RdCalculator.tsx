import { useState, useMemo } from 'react'

export default function RdCalculator() {
  const [monthly, setMonthly] = useState('5000')
  const [rate, setRate] = useState('7')
  const [months, setMonths] = useState('24')

  const result = useMemo(() => {
    const P = parseFloat(monthly) || 0
    const r = (parseFloat(rate) || 0) / 100 / 4   // quarterly compounding
    const n = parseFloat(months) || 0
    if (P <= 0 || n <= 0) return null
    // RD maturity = P * n + P * n*(n+1)/2 * r/3  (approx quarterly)
    // Exact: M = P * [(1+r)^n - 1] / (1 - (1+r)^(-1/3))
    let maturity = 0
    for (let i = 1; i <= n; i++) {
      maturity += P * Math.pow(1 + r, i / 3)
    }
    const invested = P * n
    const interest = maturity - invested
    return { invested, interest, maturity }
  }, [monthly, rate, months])

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <Slider label="Monthly Deposit" value={monthly} onChange={setMonthly} min={500} max={100000} step={500} prefix="₹" />
      <Slider label="Annual Interest Rate" value={rate} onChange={setRate} min={1} max={15} step={0.1} suffix="%" />
      <Slider label="Tenure" value={months} onChange={setMonths} min={6} max={120} step={1} suffix=" mo" />

      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <Row label="Total Deposited" value={fmt(result.invested)} />
          <Row label="Interest Earned" value={fmt(result.interest)} />
          <Row label="Maturity Amount" value={fmt(result.maturity)} highlight />
        </div>
      )}
      <p className="text-xs text-muted-foreground text-center">Quarterly compounding. Actual bank rates may vary.</p>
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
        onChange={e => onChange(e.target.value)} className="w-full accent-primary" />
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
