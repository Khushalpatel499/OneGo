import { useState } from 'react'
import { cn } from '@/lib/utils'

const RATES = [0, 5, 12, 18, 28]

export default function GstCalculator() {
  const [amount, setAmount] = useState('')
  const [rate, setRate] = useState(18)
  const [mode, setMode] = useState<'excl' | 'incl'>('excl')

  const num = parseFloat(amount) || 0
  let base = 0, gst = 0, total = 0

  if (mode === 'excl') {
    base = num
    gst = num * rate / 100
    total = base + gst
  } else {
    total = num
    base = num / (1 + rate / 100)
    gst = total - base
  }

  const cgst = gst / 2
  const sgst = gst / 2

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['excl', 'incl'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m === 'excl' ? 'Exclusive (Add GST)' : 'Inclusive (Remove GST)'}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">{mode === 'excl' ? 'Original Amount' : 'Amount with GST'}</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
          <input type="number" min="0" placeholder="0.00"
            value={amount} onChange={e => setAmount(e.target.value)}
            className="w-full pl-7 pr-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">GST Rate</label>
        <div className="flex gap-2 flex-wrap">
          {RATES.map(r => (
            <button key={r} onClick={() => setRate(r)}
              className={cn('px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors',
                rate === r ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
              {r}%
            </button>
          ))}
        </div>
      </div>

      {num > 0 && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <Row label="Base Amount" value={`₹${base.toFixed(2)}`} />
          <Row label={`GST (${rate}%)`} value={`₹${gst.toFixed(2)}`} />
          {rate > 0 && (
            <>
              <Row label="CGST" value={`₹${cgst.toFixed(2)}`} />
              <Row label="SGST / UTGST" value={`₹${sgst.toFixed(2)}`} />
            </>
          )}
          <Row label="Total Amount" value={`₹${total.toFixed(2)}`} highlight />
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
