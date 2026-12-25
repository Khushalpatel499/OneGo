import { useState, useMemo } from 'react'

export default function HraCalculator() {
  const [basic, setBasic] = useState('50000')
  const [hra, setHra] = useState('25000')
  const [rent, setRent] = useState('20000')
  const [city, setCity] = useState<'metro' | 'non-metro'>('metro')

  const result = useMemo(() => {
    const B = parseFloat(basic) || 0
    const H = parseFloat(hra) || 0
    const R = parseFloat(rent) || 0
    // HRA exemption = min of:
    const a = H                                    // actual HRA received
    const b = R - 0.1 * B                          // rent paid - 10% of basic
    const c = B * (city === 'metro' ? 0.5 : 0.4)  // 50%/40% of basic
    const exempt = Math.max(0, Math.min(a, b, c))
    const taxable = H - exempt
    return { a, b, c, exempt, taxable }
  }, [basic, hra, rent, city])

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      {[
        { label: 'Basic Salary (monthly)', val: basic, set: setBasic },
        { label: 'HRA Received (monthly)', val: hra, set: setHra },
        { label: 'Rent Paid (monthly)', val: rent, set: setRent },
      ].map(({ label, val, set }) => (
        <div key={label} className="space-y-1">
          <label className="text-sm font-medium">{label}</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
            <input type="number" value={val} onChange={e => set(e.target.value)}
              className="w-full rounded-lg border bg-background pl-7 pr-3 py-2 text-sm" />
          </div>
        </div>
      ))}

      <div className="flex gap-3">
        {(['metro', 'non-metro'] as const).map(c => (
          <button key={c} onClick={() => setCity(c)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${city === c ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            {c === 'metro' ? '🏙️ Metro' : '🏘️ Non-Metro'}
          </button>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-4 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Exemption Calculation (least of 3)</p>
        <Row label="① Actual HRA received" value={fmt(result.a)} />
        <Row label="② Rent − 10% of Basic" value={fmt(result.b)} />
        <Row label={`③ ${city === 'metro' ? '50' : '40'}% of Basic`} value={fmt(result.c)} />
        <div className="border-t pt-3 space-y-2">
          <Row label="HRA Exempt" value={fmt(result.exempt)} />
          <Row label="HRA Taxable" value={fmt(result.taxable)} highlight />
        </div>
      </div>
      <p className="text-xs text-muted-foreground text-center">As per Section 10(13A) of Income Tax Act.</p>
    </div>
  )
}

function fmt(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}/mo`
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`flex justify-between items-center ${highlight ? 'pt-1' : ''}`}>
      <span className={`text-sm ${highlight ? 'font-bold' : 'text-muted-foreground'}`}>{label}</span>
      <span className={`font-bold ${highlight ? 'text-lg text-primary' : 'text-sm'}`}>{value}</span>
    </div>
  )
}
