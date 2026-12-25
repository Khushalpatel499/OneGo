import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

const ONES = ['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen']
const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']

function toWords(n: number): string {
  if (n === 0) return 'zero'
  if (n < 0) return 'negative ' + toWords(-n)
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + toWords(n % 100) : '')
  if (n < 1_000_000) return toWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + toWords(n % 1000) : '')
  if (n < 1_000_000_000) return toWords(Math.floor(n / 1_000_000)) + ' million' + (n % 1_000_000 ? ' ' + toWords(n % 1_000_000) : '')
  if (n < 1_000_000_000_000) return toWords(Math.floor(n / 1_000_000_000)) + ' billion' + (n % 1_000_000_000 ? ' ' + toWords(n % 1_000_000_000) : '')
  return toWords(Math.floor(n / 1_000_000_000_000)) + ' trillion' + (n % 1_000_000_000_000 ? ' ' + toWords(n % 1_000_000_000_000) : '')
}

function toCurrency(n: number, currency: string): string {
  const whole = Math.floor(Math.abs(n))
  const cents = Math.round((Math.abs(n) - whole) * 100)
  const CURRENCIES: Record<string, { whole: string; fraction: string }> = {
    USD: { whole: 'dollar', fraction: 'cent' },
    EUR: { whole: 'euro', fraction: 'cent' },
    GBP: { whole: 'pound', fraction: 'penny' },
    INR: { whole: 'rupee', fraction: 'paisa' },
  }
  const c = CURRENCIES[currency] ?? CURRENCIES.USD
  const wholeWord = toWords(whole)
  const sign = n < 0 ? 'negative ' : ''
  const wholeStr = `${sign}${wholeWord} ${whole === 1 ? c.whole : c.whole + 's'}`
  if (cents === 0) return wholeStr + ' only'
  const centsStr = `${toWords(cents)} ${cents === 1 ? c.fraction : c.fraction + 's'}`
  return `${wholeStr} and ${centsStr} only`
}

function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1) }

export default function NumberToWords() {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<'number' | 'currency'>('number')
  const [currency, setCurrency] = useState('USD')
  const [copied, setCopied] = useState(false)

  const num = parseFloat(input.replace(/,/g, ''))
  const isValid = !isNaN(num) && isFinite(num)

  const output = (() => {
    if (!isValid || input === '') return ''
    if (mode === 'currency') return capitalize(toCurrency(num, currency))
    const intPart = Math.trunc(num)
    const decStr = input.includes('.') ? input.split('.')[1] : ''
    let result = capitalize(toWords(Math.abs(intPart)))
    if (num < 0) result = 'Negative ' + result
    if (decStr) result += ' point ' + decStr.split('').map(d => toWords(parseInt(d))).join(' ')
    return result
  })()

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  return (
    <div className="max-w-md mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['number', 'currency'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m === 'number' ? 'Number to Words' : 'Currency to Words'}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Enter a number…"
          className="flex-1 px-3 h-10 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
        {mode === 'currency' && (
          <select value={currency} onChange={e => setCurrency(e.target.value)}
            className="px-3 h-10 rounded-xl border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {['USD', 'EUR', 'GBP', 'INR'].map(c => <option key={c}>{c}</option>)}
          </select>
        )}
      </div>

      {output && (
        <div className="relative rounded-xl border bg-card p-4">
          <p className="text-sm leading-relaxed pr-16">{output}</p>
          <button onClick={copy} className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted border text-xs font-medium hover:bg-accent transition-colors">
            {copied ? <><Check className="h-3 w-3 text-green-500" />Copied!</> : <><Copy className="h-3 w-3" />Copy</>}
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[1234, 1000000, 9876543210, 42.5, -99].map(n => (
          <button key={n} onClick={() => setInput(String(n))}
            className="px-3 py-1 rounded-full border bg-card hover:bg-accent text-xs font-mono transition-colors">
            {n.toLocaleString()}
          </button>
        ))}
      </div>
    </div>
  )
}
