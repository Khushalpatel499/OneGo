import { useState, useMemo } from 'react'

export default function PpfCalculator() {
  const [yearly, setYearly] = useState('150000')
  const [rate, setRate] = useState('7.1')
  const [years, setYears] = useState('15')

  const result = useMemo(() => {
    const P = parseFloat(yearly) || 0
    const r = (parseFloat(rate) || 0) / 100
    const n = Math.min(Math.max(Math.round(parseFloat(years) || 15), 15), 50)
    if (P <= 0) return null
    // PPF: M = P * [((1+r)^n - 1) / r] * (1+r)
    const maturity = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)
    const invested = P * n
    return { invested, interest: maturity - invested, maturity, n }
  }, [yearly, rate, years])

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <Slider label="Yearly Investment" value={yearly} onChange={setYearly} min={500} max={150000} step={500} prefix="₹" />
      <Slider label="Interest Rate (p.a.)" value={rate} onChange={setRate} min={5} max={10} step={0.1} suffix="%" />
      <Slider label="Tenure (min 15 yrs)" value={years} onChange={setYears} min={15} max={50} step={1} suffix=" yr" />

      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <Row label={`Total Invested (${result.n} yrs)`} value={fmt(result.invested)} />
          <Row label="Interest Earned" value={fmt(result.interest)} />
          <Row label="Maturity Amount" value={fmt(result.maturity)} highlight />
        </div>
      )}

      <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-3 text-xs text-yellow-800 dark:text-yellow-300 space-y-1">
        <p className="font-semibold">PPF Key Facts</p>
        <p>• Lock-in: 15 years (extendable in 5-yr blocks)</p>
        <p>• Max deposit: ₹1.5 L/year • Tax-free returns (EEE)</p>
        <p>• Current rate: 7.1% p.a. (subject to govt revision)</p>
      </div>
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
