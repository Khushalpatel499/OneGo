import { useState } from 'react'
import { cn } from '@/lib/utils'

const TIPS = [10, 15, 18, 20, 25]

export default function TipCalculator() {
  const [bill, setBill] = useState('')
  const [tip, setTip] = useState(18)
  const [custom, setCustom] = useState('')
  const [people, setPeople] = useState(1)

  const billNum = parseFloat(bill) || 0
  const tipPct = custom !== '' ? parseFloat(custom) || 0 : tip
  const tipAmt = billNum * tipPct / 100
  const total = billNum + tipAmt
  const perPerson = people > 0 ? total / people : total

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-1">
        <label className="text-sm font-medium">Bill Amount</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
          <input
            type="number" min="0" placeholder="0.00"
            value={bill} onChange={e => setBill(e.target.value)}
            className="w-full pl-7 pr-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Tip %</label>
        <div className="flex gap-2 flex-wrap">
          {TIPS.map(t => (
            <button key={t}
              onClick={() => { setTip(t); setCustom('') }}
              className={cn('px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors',
                tip === t && custom === '' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}
            >{t}%</button>
          ))}
        </div>
        <input
          type="number" min="0" max="100" placeholder="Custom %"
          value={custom} onChange={e => setCustom(e.target.value)}
          className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Split between</label>
        <div className="flex items-center gap-3">
          <button onClick={() => setPeople(p => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-lg border bg-card hover:bg-accent text-lg font-bold flex items-center justify-center">−</button>
          <span className="text-lg font-bold w-6 text-center">{people}</span>
          <button onClick={() => setPeople(p => p + 1)}
            className="w-8 h-8 rounded-lg border bg-card hover:bg-accent text-lg font-bold flex items-center justify-center">+</button>
          <span className="text-sm text-muted-foreground">{people === 1 ? 'person' : 'people'}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 space-y-3">
        <Row label="Tip amount" value={`$${tipAmt.toFixed(2)}`} />
        <Row label="Total" value={`$${total.toFixed(2)}`} />
        {people > 1 && <Row label={`Per person (${people})`} value={`$${perPerson.toFixed(2)}`} highlight />}
        {people === 1 && <Row label="Total to pay" value={`$${total.toFixed(2)}`} highlight />}
      </div>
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
