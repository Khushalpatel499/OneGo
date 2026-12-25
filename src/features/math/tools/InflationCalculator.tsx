import { useState, useMemo } from 'react'

const CUR_YEAR = new Date().getFullYear()

export default function InflationCalculator() {
  const [amount, setAmount] = useState('1000')
  const [fromYear, setFromYear] = useState('2000')
  const [toYear, setToYear] = useState(String(CUR_YEAR))
  const [rate, setRate] = useState('6')

  const result = useMemo(() => {
    const P = parseFloat(amount) || 0
    const r = (parseFloat(rate) || 0) / 100
    const n = (parseFloat(toYear) || CUR_YEAR) - (parseFloat(fromYear) || 2000)
    if (P <= 0 || n === 0) return null
    const adjusted = P * Math.pow(1 + r, n)
    const diff = adjusted - P
    const pctChange = (diff / P) * 100
    return { adjusted, diff, pctChange, n }
  }, [amount, fromYear, toYear, rate])

  const years = Array.from({ length: CUR_YEAR - 1950 + 1 }, (_, i) => 1950 + i)

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-1">
        <label className="text-sm font-medium">Amount</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
          <input type="number" min="0" placeholder="1000"
            value={amount} onChange={e => setAmount(e.target.value)}
            className="w-full pl-7 pr-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium">From Year</label>
          <select value={fromYear} onChange={e => setFromYear(e.target.value)}
            className="w-full px-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {years.map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">To Year</label>
          <select value={toYear} onChange={e => setToYear(e.target.value)}
            className="w-full px-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {years.map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Avg. Inflation Rate (p.a.)</label>
          <span className="text-sm font-bold text-primary">{rate}%</span>
        </div>
        <input type="range" min={1} max={20} step={0.5} value={rate}
          onChange={e => setRate(e.target.value)} className="w-full accent-primary" />
        <p className="text-xs text-muted-foreground">India avg ~6%, US avg ~3.5%</p>
      </div>

      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          {result.n > 0 ? (
            <>
              <div className="text-center py-2">
                <p className="text-xs text-muted-foreground">₹{parseFloat(amount).toLocaleString('en-IN')} in {fromYear} is worth</p>
                <p className="text-3xl font-bold text-primary mt-1">
                  ₹{Math.round(result.adjusted).toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-muted-foreground">in {toYear}</p>
              </div>
              <div className="pt-2 border-t space-y-2">
                <Row label="Years" value={`${result.n} years`} />
                <Row label="Value increase" value={`₹${Math.round(result.diff).toLocaleString('en-IN')}`} />
                <Row label="Total change" value={`+${result.pctChange.toFixed(1)}%`} />
              </div>
            </>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-2">Select different years</p>
          )}
        </div>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-bold">{value}</span>
    </div>
  )
}
