import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

type Op = '+' | '-' | '×' | '÷'

function gcd(a: number, b: number): number { return b === 0 ? Math.abs(a) : gcd(b, a % b) }

function simplify(n: number, d: number) {
  if (d === 0) return { n: 0, d: 0, valid: false }
  const g = gcd(Math.abs(n), Math.abs(d))
  const sign = d < 0 ? -1 : 1
  return { n: sign * n / g, d: sign * d / g, valid: true }
}

function calc(n1: number, d1: number, n2: number, d2: number, op: Op) {
  switch (op) {
    case '+': return simplify(n1 * d2 + n2 * d1, d1 * d2)
    case '-': return simplify(n1 * d2 - n2 * d1, d1 * d2)
    case '×': return simplify(n1 * n2, d1 * d2)
    case '÷': return simplify(n1 * d2, d1 * n2)
  }
}

function FractionInput({ label, num, den, onNum, onDen }: {
  label: string; num: string; den: string
  onNum: (v: string) => void; onDen: (v: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      <div className="flex flex-col items-center gap-0.5 w-24">
        <input value={num} onChange={e => onNum(e.target.value)} placeholder="1"
          className="w-full h-9 rounded-lg border bg-background px-3 text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
        <div className="w-full h-px bg-foreground" />
        <input value={den} onChange={e => onDen(e.target.value)} placeholder="1"
          className="w-full h-9 rounded-lg border bg-background px-3 text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>
    </div>
  )
}

export default function FractionCalculator() {
  const [n1, setN1] = useState('1'); const [d1, setD1] = useState('2')
  const [n2, setN2] = useState('1'); const [d2, setD2] = useState('3')
  const [op, setOp] = useState<Op>('+')

  const result = useMemo(() => {
    const a = parseInt(n1), b = parseInt(d1), c = parseInt(n2), d = parseInt(d2)
    if (isNaN(a) || isNaN(b) || isNaN(c) || isNaN(d) || b === 0 || d === 0) return null
    return calc(a, b, c, d, op)
  }, [n1, d1, n2, d2, op])

  const decimal = result?.valid ? result.n / result.d : null

  return (
    <ToolLayout toolId="fraction-calculator" name="Fraction Calculator" description="Add, subtract, multiply and divide fractions with automatic simplification." category="math">
      <div className="space-y-6">
        <div className="flex items-center gap-4 flex-wrap">
          <FractionInput label="Fraction 1" num={n1} den={d1} onNum={setN1} onDen={setD1} />

          <div className="space-y-1.5 self-end pb-1">
            <div className="flex gap-1">
              {(['+', '-', '×', '÷'] as Op[]).map(o => (
                <button key={o} onClick={() => setOp(o)}
                  className={`w-9 h-9 rounded-lg border text-sm font-bold transition-colors ${op === o ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent'}`}>
                  {o}
                </button>
              ))}
            </div>
          </div>

          <FractionInput label="Fraction 2" num={n2} den={d2} onNum={setN2} onDen={setD2} />
        </div>

        {result && (
          <div className="rounded-xl border bg-cyan-50 dark:bg-cyan-950/20 p-5 space-y-3">
            <p className="text-[12px] text-muted-foreground font-medium">
              {n1}/{d1} {op} {n2}/{d2} =
            </p>
            {!result.valid ? (
              <p className="text-red-500 font-semibold">Division by zero</p>
            ) : (
              <>
                <div className="flex flex-col items-start">
                  <span className="text-3xl font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums border-b-2 border-cyan-600 dark:border-cyan-400 leading-tight px-1">{result.n}</span>
                  <span className="text-3xl font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums px-1">{result.d}</span>
                </div>
                {decimal !== null && (
                  <p className="text-[13px] text-muted-foreground">
                    = <span className="font-semibold text-foreground tabular-nums">{decimal.toFixed(6).replace(/\.?0+$/, '')}</span> (decimal)
                  </p>
                )}
                {result.n > result.d && result.d !== 1 && (
                  <p className="text-[12px] text-muted-foreground">
                    Mixed: <span className="font-semibold text-foreground">{Math.floor(result.n / result.d)} {result.n % result.d}/{result.d}</span>
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
