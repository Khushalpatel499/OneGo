import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { CopyButton } from '@/components/common/CopyButton'

const VALS = [
  [1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],
  [50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I'],
] as [number, string][]

function toRoman(n: number): string {
  if (n < 1 || n > 3999) return 'Out of range (1–3999)'
  let result = ''
  for (const [val, sym] of VALS) {
    while (n >= val) { result += sym; n -= val }
  }
  return result
}

function fromRoman(s: string): number | null {
  const map: Record<string, number> = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 }
  let result = 0
  const upper = s.toUpperCase()
  for (let i = 0; i < upper.length; i++) {
    const cur = map[upper[i]]
    const next = map[upper[i + 1]]
    if (!cur) return null
    result += next > cur ? -cur : cur
  }
  return result > 0 ? result : null
}

export default function RomanNumeralConverter() {
  const [mode, setMode] = useState<'to' | 'from'>('to')
  const [input, setInput] = useState('2024')

  const result = mode === 'to'
    ? toRoman(parseInt(input) || 0)
    : (fromRoman(input)?.toString() ?? 'Invalid roman numeral')

  return (
    <ToolLayout toolId="roman-numeral-converter" name="Roman Numeral Converter" description="Convert numbers to Roman numerals and Roman numerals back to numbers." category="developer">
      <div className="space-y-4">
        <div className="flex gap-2">
          <button onClick={() => { setMode('to'); setInput('2024') }}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${mode === 'to' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
            Number → Roman
          </button>
          <button onClick={() => { setMode('from'); setInput('MMXXIV') }}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${mode === 'from' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
            Roman → Number
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">{mode === 'to' ? 'Number (1–3999)' : 'Roman numeral'}</label>
          <Input value={input} onChange={e => setInput(e.target.value)}
            placeholder={mode === 'to' ? '2024' : 'MMXXIV'}
            className="font-mono text-lg h-12" />
        </div>

        {input && (
          <div className="flex items-center gap-3 rounded-xl border bg-card px-5 py-4">
            <ArrowLeftRight className="h-4 w-4 text-muted-foreground shrink-0" />
            <p className="text-2xl font-bold font-mono flex-1">{result}</p>
            <CopyButton text={result} />
          </div>
        )}

        <div className="rounded-xl border bg-muted/30 p-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Quick reference</p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-xs font-mono">
            {VALS.map(([v, s]) => (
              <button key={s} onClick={() => { setMode('from'); setInput(s) }}
                className="rounded border bg-card px-2 py-1.5 text-center hover:border-primary/50 transition-colors">
                <div className="font-bold">{s}</div>
                <div className="text-muted-foreground">{v}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}
