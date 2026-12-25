import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b) }
function lcm(a: number, b: number): number { return (a / gcd(a, b)) * b }

function gcdSteps(a: number, b: number): string[] {
  const steps: string[] = []
  let x = Math.abs(a), y = Math.abs(b)
  while (y !== 0) {
    const q = Math.floor(x / y), r = x % y
    steps.push(`${x} = ${y} × ${q} + ${r}`)
    x = y; y = r
  }
  steps.push(`GCD = ${x}`)
  return steps
}

function multiGcd(nums: number[]): number { return nums.reduce((a, b) => gcd(a, b)) }
function multiLcm(nums: number[]): number { return nums.reduce((a, b) => lcm(a, b)) }

export default function GcdLcm() {
  const [input, setInput] = useState('')
  const [showSteps, setShowSteps] = useState(false)

  const nums = input.split(/[\s,]+/).map(Number).filter(n => Number.isInteger(n) && n > 0)
  const valid = nums.length >= 2

  const gcdResult = valid ? multiGcd(nums) : null
  const lcmResult = valid ? multiLcm(nums) : null
  const steps = valid && nums.length === 2 ? gcdSteps(nums[0], nums[1]) : []

  return (
    <ToolLayout toolId="gcd-lcm" name="GCD & LCM Calculator" description="Calculate Greatest Common Divisor and Least Common Multiple for multiple numbers." category="math">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Numbers (separated by spaces or commas)</label>
          <input value={input} onChange={e => setInput(e.target.value)}
            placeholder="e.g. 12, 18, 24"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
          {input.trim() && !valid && <p className="text-xs text-destructive">Enter at least 2 positive integers.</p>}
        </div>

        {gcdResult !== null && lcmResult !== null && (
          <div className="grid grid-cols-2 gap-3">
            {[{ label: 'GCD', sub: 'Greatest Common Divisor', value: gcdResult }, { label: 'LCM', sub: 'Least Common Multiple', value: lcmResult }].map(({ label, sub, value }) => (
              <div key={label} className="rounded-xl border bg-card p-4 space-y-1">
                <p className="text-xs text-muted-foreground">{sub}</p>
                <div className="flex items-center justify-between">
                  <p className="text-3xl font-bold font-mono">{value}</p>
                  <CopyButton text={String(value)} />
                </div>
                <p className="text-xs text-muted-foreground font-semibold">{label}</p>
              </div>
            ))}
          </div>
        )}

        {steps.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <button onClick={() => setShowSteps(s => !s)} className="text-xs text-primary hover:underline">
              {showSteps ? 'Hide' : 'Show'} Euclidean algorithm steps
            </button>
            {showSteps && (
              <div className="space-y-1 font-mono text-xs bg-muted/30 rounded-lg p-3">
                {steps.map((s, i) => <p key={i} className={i === steps.length - 1 ? 'font-bold text-primary' : 'text-muted-foreground'}>{s}</p>)}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
