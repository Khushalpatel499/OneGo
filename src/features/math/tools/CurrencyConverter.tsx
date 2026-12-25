import { useState, useMemo } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'

// Static rates relative to USD — updated periodically
const RATES: Record<string, number> = {
  USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.5, JPY: 149.5, CAD: 1.36,
  AUD: 1.53, CHF: 0.89, CNY: 7.24, SGD: 1.34, AED: 3.67, MXN: 17.2,
  BRL: 4.97, KRW: 1325, HKD: 7.82, NOK: 10.6, SEK: 10.4, DKK: 6.88,
  NZD: 1.63, ZAR: 18.6, TRY: 32.1, RUB: 90.5, PLN: 3.98, THB: 35.1,
}

const SYMBOLS: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', CAD: 'C$',
  AUD: 'A$', CHF: 'Fr', CNY: '¥', SGD: 'S$', AED: 'د.إ', MXN: '$',
  BRL: 'R$', KRW: '₩', HKD: 'HK$', NOK: 'kr', SEK: 'kr', DKK: 'kr',
  NZD: 'NZ$', ZAR: 'R', TRY: '₺', RUB: '₽', PLN: 'zł', THB: '฿',
}

const CURRENCIES = Object.keys(RATES)

export default function CurrencyConverter() {
  const [amount, setAmount] = useState('1')
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('INR')

  const converted = useMemo(() => {
    const n = parseFloat(amount)
    if (isNaN(n)) return null
    return (n / RATES[from]) * RATES[to]
  }, [amount, from, to])

  function swap() { setFrom(to); setTo(from) }

  const popularPairs = [
    ['USD', 'EUR'], ['USD', 'INR'], ['USD', 'GBP'],
    ['EUR', 'GBP'], ['USD', 'JPY'], ['GBP', 'INR'],
  ]

  return (
    <ToolLayout toolId="currency-converter" name="Currency Converter" description="Convert between 24 major currencies using up-to-date static rates." category="math">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Amount</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min="0" step="any"
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">From</label>
            <select value={from} onChange={e => setFrom(e.target.value)}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button onClick={swap} className="h-10 w-10 rounded-lg border bg-muted hover:bg-accent transition-colors flex items-center justify-center shrink-0 self-end">
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">To</label>
            <select value={to} onChange={e => setTo(e.target.value)}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {converted !== null && (
          <div className="rounded-xl border bg-cyan-50 dark:bg-cyan-950/20 p-5">
            <p className="text-[13px] text-muted-foreground mb-1">{amount} {from} =</p>
            <p className="text-4xl font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums">
              {SYMBOLS[to]}{converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
              <span className="text-xl ml-2">{to}</span>
            </p>
            <p className="text-[11px] text-muted-foreground mt-2">
              1 {from} = {SYMBOLS[to]}{((1 / RATES[from]) * RATES[to]).toFixed(4)} {to} · Static rates, for reference only
            </p>
          </div>
        )}

        {/* Popular pairs */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Popular pairs</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {popularPairs.map(([f, t]) => {
              const rate = ((1 / RATES[f]) * RATES[t])
              return (
                <button key={`${f}-${t}`} onClick={() => { setFrom(f); setTo(t); setAmount('1') }}
                  className="flex items-center justify-between rounded-lg border bg-card px-3 py-2 text-sm hover:border-primary/40 hover:bg-accent transition-colors">
                  <span className="font-medium">{f} → {t}</span>
                  <span className="text-[11px] text-muted-foreground tabular-nums">{rate.toFixed(3)}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}
