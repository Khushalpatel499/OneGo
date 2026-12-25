import { useState, useMemo } from 'react'

export default function SalaryCalculator() {
  const [ctc, setCtc] = useState('1200000')
  const [basicPct, setBasicPct] = useState('40')
  const [hraCity, setHraCity] = useState<'metro' | 'non-metro'>('metro')
  const [pfOpt, setPfOpt] = useState(true)

  const result = useMemo(() => {
    const annual = parseFloat(ctc) || 0
    const basic = annual * (parseFloat(basicPct) / 100)
    const hra = basic * (hraCity === 'metro' ? 0.5 : 0.4)
    const pf = pfOpt ? Math.min(basic * 0.12, 21600) : 0   // 12% of basic, max ₹1800/mo
    const specialAllowance = annual - basic - hra - pf * 2  // employer PF also in CTC
    const grossMonthly = (basic + hra + specialAllowance) / 12
    const deductions = pf / 12
    const netMonthly = grossMonthly - deductions
    return { annual, basic, hra, pf, specialAllowance, grossMonthly, deductions, netMonthly }
  }, [ctc, basicPct, hraCity, pfOpt])

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-2">
        <label className="text-sm font-medium">Annual CTC (₹)</label>
        <input type="number" value={ctc} onChange={e => setCtc(e.target.value)}
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder="e.g. 1200000" />
      </div>

      <Slider label="Basic % of CTC" value={basicPct} onChange={setBasicPct} min={30} max={60} step={5} suffix="%" />

      <div className="flex gap-3">
        {(['metro', 'non-metro'] as const).map(c => (
          <button key={c} onClick={() => setHraCity(c)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${hraCity === c ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            {c === 'metro' ? 'Metro (50% HRA)' : 'Non-Metro (40%)'}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={pfOpt} onChange={e => setPfOpt(e.target.checked)} className="accent-primary w-4 h-4" />
        <span className="text-sm">Include PF (12% of Basic)</span>
      </label>

      <div className="rounded-xl border bg-card p-4 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Monthly Breakdown</p>
        <Row label="Basic" value={fmt(result.basic / 12)} />
        <Row label="HRA" value={fmt(result.hra / 12)} />
        <Row label="Special Allowance" value={fmt(result.specialAllowance / 12)} />
        <Row label="Gross Salary" value={fmt(result.grossMonthly)} />
        {pfOpt && <Row label="PF Deduction" value={`− ${fmt(result.deductions)}`} />}
        <Row label="In-Hand (est.)" value={fmt(result.netMonthly)} highlight />
      </div>
      <p className="text-xs text-muted-foreground text-center">Excludes income tax. Actual take-home depends on tax slab.</p>
    </div>
  )
}

function fmt(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

function Slider({ label, value, onChange, min, max, step, suffix = '' }:
  { label: string; value: string; onChange: (v: string) => void; min: number; max: number; step: number; suffix?: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <label className="text-sm font-medium">{label}</label>
        <span className="text-sm font-bold text-primary">{value}{suffix}</span>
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
