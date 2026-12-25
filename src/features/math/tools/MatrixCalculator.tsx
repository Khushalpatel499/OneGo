import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'

type Matrix = number[][]

function makeMatrix(r: number, c: number): Matrix {
  return Array.from({ length: r }, () => Array(c).fill(0))
}

function transpose(m: Matrix): Matrix {
  return m[0].map((_, ci) => m.map(row => row[ci]))
}

function add(a: Matrix, b: Matrix): Matrix | string {
  if (a.length !== b.length || a[0].length !== b[0].length) return 'Matrices must have the same dimensions to add.'
  return a.map((row, i) => row.map((v, j) => v + b[i][j]))
}

function multiply(a: Matrix, b: Matrix): Matrix | string {
  if (a[0].length !== b.length) return 'Columns of A must equal rows of B to multiply.'
  return a.map((row, i) => b[0].map((_, j) => row.reduce((sum, _, k) => sum + a[i][k] * b[k][j], 0)))
}

function det2(m: Matrix): number { return m[0][0] * m[1][1] - m[0][1] * m[1][0] }
function det3(m: Matrix): number {
  return m[0][0] * (m[1][1]*m[2][2] - m[1][2]*m[2][1])
       - m[0][1] * (m[1][0]*m[2][2] - m[1][2]*m[2][0])
       + m[0][2] * (m[1][0]*m[2][1] - m[1][1]*m[2][0])
}
function det4(m: Matrix): number {
  const minor = (r: number, c: number): Matrix =>
    m.filter((_, i) => i !== r).map(row => row.filter((_, j) => j !== c))
  return m[0].reduce((sum, v, j) => sum + (j % 2 === 0 ? 1 : -1) * v * det3(minor(0, j)), 0)
}
function determinant(m: Matrix): number | string {
  if (m.length !== m[0].length) return 'Determinant requires a square matrix.'
  if (m.length === 2) return det2(m)
  if (m.length === 3) return det3(m)
  if (m.length === 4) return det4(m)
  return 'Determinant supported up to 4×4.'
}

function matrixToString(m: Matrix): string {
  return m.map(row => row.map(v => String(v)).join('\t')).join('\n')
}

function MatrixInput({ label, matrix, onChange }: { label: string; matrix: Matrix; onChange: (m: Matrix) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                {row.map((val, j) => (
                  <td key={j} className="p-0.5">
                    <input type="number" value={val}
                      onChange={e => {
                        const next = matrix.map((r, ri) => r.map((v, ci) => ri === i && ci === j ? Number(e.target.value) : v))
                        onChange(next)
                      }}
                      className="w-14 text-center rounded border bg-background px-1 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ResultMatrix({ label, result }: { label: string; result: Matrix | string | number }) {
  if (typeof result === 'string') return <p className="text-sm text-destructive">{result}</p>
  if (typeof result === 'number') return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{label}</p>
      <p className="text-2xl font-bold font-mono">{result % 1 === 0 ? result : result.toFixed(4)}</p>
    </div>
  )
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
        <CopyButton text={matrixToString(result)} />
      </div>
      <table className="border-collapse">
        <tbody>
          {result.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j} className="px-3 py-1.5 text-sm font-mono text-center border border-border/50 bg-muted/30">
                  {typeof v === 'number' && v % 1 !== 0 ? v.toFixed(3) : v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function MatrixCalculator() {
  const [rowsA, setRowsA] = useState(2); const [colsA, setColsA] = useState(2)
  const [rowsB, setRowsB] = useState(2); const [colsB, setColsB] = useState(2)
  const [matA, setMatA] = useState<Matrix>(makeMatrix(2, 2))
  const [matB, setMatB] = useState<Matrix>(makeMatrix(2, 2))
  const [op, setOp] = useState<'add' | 'multiply' | 'transposeA' | 'detA'>('multiply')

  function resizeA(r: number, c: number) {
    setRowsA(r); setColsA(c)
    setMatA(m => Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => m[i]?.[j] ?? 0)))
  }
  function resizeB(r: number, c: number) {
    setRowsB(r); setColsB(c)
    setMatB(m => Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => m[i]?.[j] ?? 0)))
  }

  const result = useMemo(() => {
    if (op === 'add') return add(matA, matB)
    if (op === 'multiply') return multiply(matA, matB)
    if (op === 'transposeA') return transpose(matA)
    if (op === 'detA') return determinant(matA)
    return null
  }, [op, matA, matB])

  const SIZES = [1, 2, 3, 4]
  const OPS = [
    { key: 'multiply', label: 'A × B' },
    { key: 'add', label: 'A + B' },
    { key: 'transposeA', label: 'Transpose A' },
    { key: 'detA', label: 'Det(A)' },
  ] as const

  return (
    <ToolLayout toolId="matrix-calculator" name="Matrix Calculator" description="Add, multiply, transpose matrices and calculate determinants up to 4×4." category="math">
      <div className="space-y-4">
        {/* Operation selector */}
        <div className="flex flex-wrap gap-2">
          {OPS.map(o => (
            <button key={o.key} onClick={() => setOp(o.key)}
              className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${op === o.key ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
              {o.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Matrix A */}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm">Matrix A</span>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <select value={rowsA} onChange={e => resizeA(Number(e.target.value), colsA)} className="rounded border bg-background px-1 py-0.5 text-xs">
                  {SIZES.map(s => <option key={s}>{s}</option>)}
                </select>
                ×
                <select value={colsA} onChange={e => resizeA(rowsA, Number(e.target.value))} className="rounded border bg-background px-1 py-0.5 text-xs">
                  {SIZES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <MatrixInput label="" matrix={matA} onChange={setMatA} />
          </div>

          {/* Matrix B — hide for single-matrix ops */}
          {(op === 'add' || op === 'multiply') && (
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm">Matrix B</span>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <select value={rowsB} onChange={e => resizeB(Number(e.target.value), colsB)} className="rounded border bg-background px-1 py-0.5 text-xs">
                    {SIZES.map(s => <option key={s}>{s}</option>)}
                  </select>
                  ×
                  <select value={colsB} onChange={e => resizeB(rowsB, Number(e.target.value))} className="rounded border bg-background px-1 py-0.5 text-xs">
                    {SIZES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <MatrixInput label="" matrix={matB} onChange={setMatB} />
            </div>
          )}
        </div>

        {result !== null && <ResultMatrix label="Result" result={result} />}
      </div>
    </ToolLayout>
  )
}
