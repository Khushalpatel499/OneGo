import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

function isPrime(n: number): boolean {
  if (n < 2) return false
  if (n === 2) return true
  if (n % 2 === 0) return false
  for (let i = 3; i <= Math.sqrt(n); i += 2) if (n % i === 0) return false
  return true
}

function primeFactors(n: number): number[] {
  const factors: number[] = []
  let d = 2
  while (d * d <= n) {
    while (n % d === 0) { factors.push(d); n = Math.floor(n / d) }
    d++
  }
  if (n > 1) factors.push(n)
  return factors
}

function nextPrimes(n: number, count = 5): number[] {
  const result: number[] = []
  let candidate = n + 1
  while (result.length < count) { if (isPrime(candidate)) result.push(candidate); candidate++ }
  return result
}

function generatePrimes(limit: number): number[] {
  const sieve = Array(limit + 1).fill(true)
  sieve[0] = sieve[1] = false
  for (let i = 2; i * i <= limit; i++) if (sieve[i]) for (let j = i * i; j <= limit; j += i) sieve[j] = false
  return sieve.map((v, i) => v ? i : -1).filter(v => v > 0)
}

export default function PrimeChecker() {
  const [input, setInput] = useState('')
  const [sieveLimit, setSieveLimit] = useState('100')

  const num = parseInt(input)
  const valid = !isNaN(num) && num >= 0 && num <= 10_000_000
  const prime = valid ? isPrime(num) : null
  const factors = valid && !prime && num > 1 ? primeFactors(num) : []
  const next = valid ? nextPrimes(num) : []

  const sieveNum = parseInt(sieveLimit)
  const sievePrimes = !isNaN(sieveNum) && sieveNum >= 2 && sieveNum <= 1000
    ? generatePrimes(sieveNum)
    : []

  return (
    <ToolLayout toolId="prime-checker" name="Prime Checker" description="Check if a number is prime, get its factors, and generate primes up to a limit." category="math">
      <div className="space-y-4">
        {/* Checker */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <p className="text-sm font-semibold">Check a number</p>
          <input
            type="number"
            placeholder="Enter a number (up to 10,000,000)"
            value={input}
            onChange={e => setInput(e.target.value)}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {input !== '' && !valid && (
            <p className="text-sm text-destructive">Enter a number between 0 and 10,000,000</p>
          )}
          {prime !== null && (
            <div className={`rounded-lg px-4 py-3 ${prime ? 'bg-green-500/10 border border-green-500/30' : 'bg-muted'}`}>
              <p className={`text-lg font-bold ${prime ? 'text-green-600 dark:text-green-400' : ''}`}>
                {num} is {prime ? '✓ Prime' : '✗ Not Prime'}
              </p>
              {!prime && num > 1 && (
                <p className="text-sm text-muted-foreground mt-1">
                  Factors: {factors.join(' × ')}
                </p>
              )}
              {num === 1 && <p className="text-sm text-muted-foreground mt-1">1 is neither prime nor composite.</p>}
              {num === 0 && <p className="text-sm text-muted-foreground mt-1">0 is not a prime number.</p>}
            </div>
          )}
          {next.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Next primes after {num}: <span className="font-mono font-medium text-foreground">{next.join(', ')}</span>
            </p>
          )}
        </div>

        {/* Sieve */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <p className="text-sm font-semibold">Generate primes up to N</p>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Limit (max 1000)"
              value={sieveLimit}
              onChange={e => setSieveLimit(e.target.value)}
              className="flex-1 rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <span className="flex items-center text-sm text-muted-foreground px-2">
              {sievePrimes.length} primes
            </span>
          </div>
          {sievePrimes.length > 0 && (
            <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto scrollbar-thin">
              {sievePrimes.map(p => (
                <span key={p} className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-mono text-primary">
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
