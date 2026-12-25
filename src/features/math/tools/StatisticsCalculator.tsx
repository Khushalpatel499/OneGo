import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

function stats(nums: number[]) {
  const n = nums.length
  const sorted = [...nums].sort((a, b) => a - b)
  const mean = nums.reduce((s, x) => s + x, 0) / n
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)]
  const freq: Record<number, number> = {}
  nums.forEach(x => { freq[x] = (freq[x] ?? 0) + 1 })
  const maxFreq = Math.max(...Object.values(freq))
  const mode = Object.entries(freq).filter(([, v]) => v === maxFreq).map(([k]) => Number(k))
  const variance = nums.reduce((s, x) => s + (x - mean) ** 2, 0) / n
  const stdDev = Math.sqrt(variance)
  const sum = nums.reduce((s, x) => s + x, 0)
  return { mean, median, mode, variance, stdDev, min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0], sum, count: n }
}

function fmt(n: number) { return parseFloat(n.toPrecision(10)).toString() }

export default function StatisticsCalculator() {
  const [input, setInput] = useState('')

  const nums = useMemo(() => {
    return input.split(/[\s,;]+/).map(Number).filter(n => !isNaN(n) && input.trim() !== '')
  }, [input])

  const result = nums.length >= 2 ? stats(nums) : null

  const rows = result ? [
    { label: 'Count', value: String(result.count) },
    { label: 'Sum', value: fmt(result.sum) },
    { label: 'Mean', value: fmt(result.mean) },
    { label: 'Median', value: fmt(result.median) },
    { label: 'Mode', value: result.mode.join(', ') },
    { label: 'Std Deviation', value: fmt(result.stdDev) },
    { label: 'Variance', value: fmt(result.variance) },
    { label: 'Min', value: fmt(result.min) },
    { label: 'Max', value: fmt(result.max) },
    { label: 'Range', value: fmt(result.range) },
  ] : []

  return (
    <ToolLayout toolId="statistics-calculator" name="Statistics Calculator" description="Calculate mean, median, mode, standard deviation, variance and more." category="math">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Numbers (separated by spaces, commas or newlines)</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={4}
            placeholder="e.g. 4, 8, 15, 16, 23, 42"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
          {nums.length > 0 && <p className="text-xs text-muted-foreground">{nums.length} number{nums.length !== 1 ? 's' : ''} detected</p>}
          {input.trim() && nums.length < 2 && <p className="text-xs text-destructive">Enter at least 2 numbers.</p>}
        </div>

        {rows.length > 0 && (
          <div className="rounded-xl border bg-card divide-y">
            {rows.map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between px-4 py-2.5">
                <span className="text-xs text-muted-foreground w-32 shrink-0">{label}</span>
                <span className="text-sm font-mono font-semibold flex-1">{value}</span>
                <CopyButton text={value} />
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
