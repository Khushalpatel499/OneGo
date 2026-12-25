import { useState, useCallback } from 'react'
import { RefreshCw, Copy, Trash2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { useClipboard } from '@/hooks/useClipboard'

export default function RandomNumberGenerator() {
  const [min, setMin] = useState('1')
  const [max, setMax] = useState('100')
  const [count, setCount] = useState('1')
  const [unique, setUnique] = useState(false)
  const [results, setResults] = useState<number[]>([])
  const [error, setError] = useState('')
  const { copy, copied } = useClipboard()

  const generate = useCallback(() => {
    setError('')
    const lo = parseInt(min), hi = parseInt(max), n = parseInt(count)
    if (isNaN(lo) || isNaN(hi) || isNaN(n)) return setError('Enter valid numbers.')
    if (lo >= hi) return setError('Min must be less than Max.')
    if (n < 1 || n > 1000) return setError('Count must be between 1 and 1000.')
    if (unique && n > hi - lo + 1) return setError(`Can't generate ${n} unique numbers in range [${lo}, ${hi}].`)

    const nums: number[] = []
    if (unique) {
      const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]]
      }
      nums.push(...pool.slice(0, n))
    } else {
      for (let i = 0; i < n; i++) nums.push(Math.floor(Math.random() * (hi - lo + 1)) + lo)
    }
    setResults(nums)
  }, [min, max, count, unique])

  return (
    <ToolLayout toolId="random-number-generator" name="Random Number Generator" description="Generate random numbers in a range, with optional uniqueness." category="math">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Min</label>
            <input type="number" value={min} onChange={e => setMin(e.target.value)}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Max</label>
            <input type="number" value={max} onChange={e => setMax(e.target.value)}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Count (max 1000)</label>
            <input type="number" value={count} onChange={e => setCount(e.target.value)} min="1" max="1000"
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input type="checkbox" checked={unique} onChange={e => setUnique(e.target.checked)}
              className="rounded border-input" />
            No duplicates (unique)
          </label>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex gap-2">
          <button onClick={generate}
            className="flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
            <RefreshCw className="h-4 w-4" /> Generate
          </button>
          {results.length > 0 && (
            <>
              <button onClick={() => copy(results.join(', '))}
                className="flex items-center gap-2 h-10 px-4 rounded-lg border text-sm hover:bg-muted transition-colors">
                <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied!' : 'Copy all'}
              </button>
              <button onClick={() => setResults([])}
                className="flex items-center gap-2 h-10 px-4 rounded-lg border text-sm hover:bg-muted transition-colors">
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </button>
            </>
          )}
        </div>

        {results.length > 0 && (
          <div className="space-y-3">
            {results.length === 1 ? (
              <div className="rounded-xl border bg-cyan-50 dark:bg-cyan-950/20 p-8 text-center">
                <p className="text-6xl font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums">{results[0]}</p>
              </div>
            ) : (
              <div className="rounded-xl border bg-card p-4">
                <div className="flex flex-wrap gap-2">
                  {results.map((n, i) => (
                    <span key={i} className="inline-flex items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200/60 dark:border-cyan-800/30 text-cyan-700 dark:text-cyan-300 text-sm font-mono font-semibold px-3 py-1.5 tabular-nums">
                      {n}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground mt-3">
                  {results.length} numbers · min {Math.min(...results)} · max {Math.max(...results)} · avg {(results.reduce((a, b) => a + b, 0) / results.length).toFixed(1)}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
