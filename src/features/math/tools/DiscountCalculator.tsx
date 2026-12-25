import { useState } from 'react'

export default function DiscountCalculator() {
  const [original, setOriginal] = useState('')
  const [discount, setDiscount] = useState('')
  const [mode, setMode] = useState<'percent' | 'flat'>('percent')

  const orig = parseFloat(original) || 0
  const disc = parseFloat(discount) || 0
  const discountAmt = mode === 'percent' ? orig * disc / 100 : disc
  const finalPrice = Math.max(0, orig - discountAmt)
  const savedPct = orig > 0 ? (discountAmt / orig) * 100 : 0

  const QUICK = [5, 10, 15, 20, 25, 30, 40, 50]

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-1">
        <label className="text-sm font-medium">Original Price</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
          <input type="number" min="0" placeholder="0.00" value={original}
            onChange={e => setOriginal(e.target.value)}
            className="w-full pl-7 pr-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Discount</label>
          <div className="flex rounded-lg border overflow-hidden text-xs">
            {(['percent', 'flat'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`px-3 py-1 font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
                {m === 'percent' ? '% Off' : 'Flat'}
              </button>
            ))}
          </div>
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            {mode === 'percent' ? '%' : '$'}
          </span>
          <input type="number" min="0" placeholder="0" value={discount}
            onChange={e => setDiscount(e.target.value)}
            className="w-full pl-7 pr-3 h-10 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        {mode === 'percent' && (
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map(q => (
              <button key={q} onClick={() => setDiscount(String(q))}
                className="px-2.5 py-1 rounded-full border text-xs font-medium bg-card hover:bg-accent transition-colors">
                {q}%
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Original</span>
          <span className="font-medium">${orig.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">You save</span>
          <span className="font-medium text-green-600 dark:text-green-400">
            −${discountAmt.toFixed(2)} {mode === 'flat' && orig > 0 && `(${savedPct.toFixed(1)}%)`}
          </span>
        </div>
        <div className="flex justify-between items-center pt-2 border-t">
          <span className="font-bold">Final Price</span>
          <span className="text-2xl font-bold text-primary">${finalPrice.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
