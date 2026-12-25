import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

export default function LoanCalculator() {
  const [principal, setPrincipal] = useState('100000')
  const [rate, setRate] = useState('8.5')
  const [tenure, setTenure] = useState('60')
  const [tenureType, setTenureType] = useState<'months' | 'years'>('months')

  const result = useMemo(() => {
    const P = parseFloat(principal)
    const annualRate = parseFloat(rate)
    const months = tenureType === 'years' ? parseFloat(tenure) * 12 : parseFloat(tenure)
    if (!P || !annualRate || !months || P <= 0 || annualRate <= 0 || months <= 0) return null

    const r = annualRate / 12 / 100
    const emi = (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
    const totalPayment = emi * months
    const totalInterest = totalPayment - P

    // Amortization — first 3 and last 3 rows
    const schedule: { month: number; emi: number; principal: number; interest: number; balance: number }[] = []
    let balance = P
    for (let i = 1; i <= months; i++) {
      const interestPart = balance * r
      const principalPart = emi - interestPart
      balance -= principalPart
      schedule.push({ month: i, emi, principal: principalPart, interest: interestPart, balance: Math.max(0, balance) })
    }

    return { emi, totalPayment, totalInterest, schedule, months }
  }, [principal, rate, tenure, tenureType])

  const fmt = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

  return (
    <ToolLayout toolId="loan-calculator" name="Loan / EMI Calculator" description="Calculate monthly EMI, total interest and payment schedule." category="math">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Loan Amount</label>
            <input type="number" value={principal} onChange={e => setPrincipal(e.target.value)} min="1"
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Annual Interest Rate (%)</label>
            <input type="number" value={rate} onChange={e => setRate(e.target.value)} min="0.1" step="0.1"
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Tenure</label>
            <div className="flex gap-2">
              <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} min="1"
                className="flex-1 h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              <select value={tenureType} onChange={e => setTenureType(e.target.value as 'months' | 'years')}
                className="h-10 rounded-lg border bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </div>
          </div>
        </div>

        {result && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Monthly EMI', value: `₹${fmt(result.emi)}`, color: 'text-cyan-600 dark:text-cyan-400' },
                { label: 'Total Interest', value: `₹${fmt(result.totalInterest)}`, color: 'text-red-500' },
                { label: 'Total Payment', value: `₹${fmt(result.totalPayment)}`, color: 'text-foreground' },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl border bg-card p-4 text-center">
                  <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Simple visual bar */}
            <div className="rounded-xl border bg-card p-4 space-y-2">
              <p className="text-sm font-medium">Principal vs Interest</p>
              <div className="flex h-4 rounded-full overflow-hidden">
                <div className="bg-cyan-500 transition-all" style={{ width: `${(parseFloat(principal) / result.totalPayment) * 100}%` }} />
                <div className="bg-red-400 flex-1" />
              </div>
              <div className="flex gap-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500 inline-block" />Principal {((parseFloat(principal) / result.totalPayment) * 100).toFixed(1)}%</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" />Interest {((result.totalInterest / result.totalPayment) * 100).toFixed(1)}%</span>
              </div>
            </div>

            {/* Amortization preview */}
            <div className="rounded-xl border overflow-hidden">
              <table className="w-full text-[12px]">
                <thead className="bg-muted/50">
                  <tr>{['Month', 'EMI', 'Principal', 'Interest', 'Balance'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-medium text-muted-foreground">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {[...result.schedule.slice(0, 3), ...(result.months > 6 ? [null] : []), ...result.schedule.slice(-3)].map((row, i) =>
                    row === null ? (
                      <tr key="ellipsis"><td colSpan={5} className="px-3 py-1.5 text-center text-muted-foreground">⋯</td></tr>
                    ) : (
                      <tr key={i} className="border-t">
                        <td className="px-3 py-1.5 tabular-nums">{row.month}</td>
                        <td className="px-3 py-1.5 tabular-nums">₹{fmt(row.emi)}</td>
                        <td className="px-3 py-1.5 tabular-nums text-cyan-600 dark:text-cyan-400">₹{fmt(row.principal)}</td>
                        <td className="px-3 py-1.5 tabular-nums text-red-500">₹{fmt(row.interest)}</td>
                        <td className="px-3 py-1.5 tabular-nums">₹{fmt(row.balance)}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
