import { useState, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface Person {
  id: number
  name: string
  paid: string
  items: string
}

let nextId = 3

export default function SplitBillCalculator() {
  const [people, setPeople] = useState<Person[]>([
    { id: 1, name: 'Alice', paid: '', items: '' },
    { id: 2, name: 'Bob', paid: '', items: '' },
  ])
  const [tax, setTax] = useState('')
  const [tip, setTip] = useState('')
  const [mode, setMode] = useState<'equal' | 'items'>('equal')

  const addPerson = useCallback(() => {
    setPeople(p => [...p, { id: nextId++, name: `Person ${nextId - 1}`, paid: '', items: '' }])
  }, [])

  const remove = useCallback((id: number) => {
    setPeople(p => p.filter(x => x.id !== id))
  }, [])

  const update = useCallback((id: number, field: keyof Person, val: string) => {
    setPeople(p => p.map(x => x.id === id ? { ...x, [field]: val } : x))
  }, [])

  const subtotals = people.map(p => parseFloat(p.items) || 0)
  const subtotal = subtotals.reduce((a, b) => a + b, 0)
  const taxAmt = (parseFloat(tax) || 0) / 100 * subtotal
  const tipAmt = (parseFloat(tip) || 0) / 100 * subtotal
  const grandTotal = subtotal + taxAmt + tipAmt
  const perHead = people.length > 0 ? grandTotal / people.length : 0

  const shares = mode === 'equal'
    ? people.map(() => perHead)
    : people.map((_, i) => {
        const ratio = subtotal > 0 ? subtotals[i] / subtotal : 1 / people.length
        return ratio * grandTotal
      })

  const totalPaid = people.reduce((a, p) => a + (parseFloat(p.paid) || 0), 0)

  const settlements = people.map((p, i) => ({
    name: p.name,
    owes: shares[i],
    paid: parseFloat(p.paid) || 0,
    balance: (parseFloat(p.paid) || 0) - shares[i],
  }))

  return (
    <div className="max-w-lg mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['equal', 'items'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m === 'equal' ? 'Split Equally' : 'By Items'}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {people.map((p, i) => (
          <div key={p.id} className="flex gap-2 items-center">
            <input value={p.name} onChange={e => update(p.id, 'name', e.target.value)}
              className="flex-1 px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            {mode === 'items' && (
              <div className="relative w-28">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">$</span>
                <input type="number" min="0" placeholder="Items" value={p.items}
                  onChange={e => update(p.id, 'items', e.target.value)}
                  className="w-full pl-5 pr-2 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            )}
            <div className="relative w-28">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">$</span>
              <input type="number" min="0" placeholder="Paid" value={p.paid}
                onChange={e => update(p.id, 'paid', e.target.value)}
                className="w-full pl-5 pr-2 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            {people.length > 2 && (
              <button onClick={() => remove(p.id)}
                className="text-muted-foreground hover:text-destructive transition-colors text-lg leading-none">×</button>
            )}
          </div>
        ))}
        <button onClick={addPerson}
          className="text-sm text-primary hover:underline">+ Add person</button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Tax %</label>
          <input type="number" min="0" placeholder="0" value={tax} onChange={e => setTax(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Tip %</label>
          <input type="number" min="0" placeholder="0" value={tip} onChange={e => setTip(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      {grandTotal > 0 && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Grand Total</span><span className="font-medium text-foreground">${grandTotal.toFixed(2)}</span>
          </div>
          <div className="border-t pt-3 space-y-2">
            {settlements.map(s => (
              <div key={s.name} className="flex justify-between items-center text-sm">
                <span className="font-medium">{s.name}</span>
                <div className="text-right">
                  <span className="text-muted-foreground">owes ${s.owes.toFixed(2)}</span>
                  {s.balance !== 0 && (
                    <span className={cn('ml-2 font-semibold', s.balance > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500')}>
                      {s.balance > 0 ? `gets back $${s.balance.toFixed(2)}` : `owes $${Math.abs(s.balance).toFixed(2)}`}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          {totalPaid > 0 && Math.abs(totalPaid - grandTotal) > 0.01 && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              ⚠ Total paid (${totalPaid.toFixed(2)}) doesn't match grand total
            </p>
          )}
        </div>
      )}
    </div>
  )
}
