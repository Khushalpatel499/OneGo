import { useState } from 'react'
import { cn } from '@/lib/utils'

function luhn(num: string) {
  const digits = num.replace(/\D/g, '').split('').reverse().map(Number)
  const sum = digits.reduce((acc, d, i) => {
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9 }
    return acc + d
  }, 0)
  return sum % 10 === 0
}

function detectNetwork(num: string) {
  const n = num.replace(/\D/g, '')
  if (/^4/.test(n)) return { name: 'Visa', color: 'text-blue-600 dark:text-blue-400', pattern: '4 × 4' }
  if (/^5[1-5]|^2[2-7]/.test(n)) return { name: 'Mastercard', color: 'text-red-600 dark:text-red-400', pattern: '4 × 4' }
  if (/^3[47]/.test(n)) return { name: 'Amex', color: 'text-green-600 dark:text-green-400', pattern: '4-6-5' }
  if (/^6(?:011|5)/.test(n)) return { name: 'Discover', color: 'text-orange-600 dark:text-orange-400', pattern: '4 × 4' }
  if (/^35(?:2[89]|[3-8])/.test(n)) return { name: 'JCB', color: 'text-purple-600 dark:text-purple-400', pattern: '4 × 4' }
  if (/^3(?:0[0-5]|[68])/.test(n)) return { name: 'Diners Club', color: 'text-gray-600 dark:text-gray-400', pattern: '4-6-4' }
  return null
}

function formatCard(num: string) {
  const n = num.replace(/\D/g, '')
  if (n.startsWith('3') && (n[1] === '4' || n[1] === '7')) {
    return [n.slice(0,4), n.slice(4,10), n.slice(10,15)].filter(Boolean).join(' ')
  }
  return n.match(/.{1,4}/g)?.join(' ') ?? n
}

const TEST_CARDS = [
  { label: 'Visa', num: '4111111111111111' },
  { label: 'Mastercard', num: '5500005555555559' },
  { label: 'Amex', num: '371449635398431' },
  { label: 'Discover', num: '6011111111111117' },
]

export default function CreditCardValidator() {
  const [input, setInput] = useState('')

  const digits = input.replace(/\D/g, '')
  const network = detectNetwork(digits)
  const valid = digits.length >= 13 && luhn(digits)
  const invalid = digits.length >= 13 && !luhn(digits)

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-1">
        <label className="text-sm font-medium">Card Number</label>
        <input
          value={formatCard(digits)}
          onChange={e => setInput(e.target.value.replace(/\D/g, '').slice(0, 19))}
          placeholder="1234 5678 9012 3456"
          className={cn('w-full px-4 h-12 rounded-xl border bg-card text-lg font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-ring',
            valid && 'border-green-400 focus:ring-green-400',
            invalid && 'border-red-400 focus:ring-red-400')}
        />
      </div>

      {digits.length > 0 && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          {network && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Network</span>
              <span className={cn('font-bold', network.color)}>{network.name}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Length</span>
            <span className="font-medium">{digits.length} digits</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Luhn Check</span>
            <span className={cn('font-bold', valid ? 'text-green-600 dark:text-green-400' : digits.length >= 13 ? 'text-red-500' : 'text-muted-foreground')}>
              {digits.length < 13 ? 'Enter more digits' : valid ? '✅ Valid' : '❌ Invalid'}
            </span>
          </div>
          {valid && (
            <div className="rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200/60 dark:border-green-800/30 px-3 py-2 text-center text-sm font-semibold text-green-700 dark:text-green-400">
              ✅ Valid card number
            </div>
          )}
          {invalid && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-800/30 px-3 py-2 text-center text-sm font-semibold text-red-600 dark:text-red-400">
              ❌ Invalid card number
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground font-medium">Test numbers</p>
        <div className="grid grid-cols-2 gap-2">
          {TEST_CARDS.map(c => (
            <button key={c.num} onClick={() => setInput(c.num)}
              className="flex flex-col items-start px-3 py-2 rounded-lg border bg-card hover:bg-accent transition-colors text-left">
              <span className="text-xs font-medium">{c.label}</span>
              <span className="text-[10px] font-mono text-muted-foreground">{formatCard(c.num)}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center">Uses Luhn algorithm · no data is sent anywhere</p>
    </div>
  )
}
