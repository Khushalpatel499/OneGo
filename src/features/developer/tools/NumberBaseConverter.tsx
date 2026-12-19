import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const BASES = [
  { label: 'Binary', base: 2, prefix: '0b', placeholder: '1010' },
  { label: 'Octal', base: 8, prefix: '0o', placeholder: '12' },
  { label: 'Decimal', base: 10, prefix: '', placeholder: '10' },
  { label: 'Hexadecimal', base: 16, prefix: '0x', placeholder: 'A' },
]

function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  function copy() { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={copy}>
      {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  )
}

export default function NumberBaseConverter() {
  const [values, setValues] = useState<Record<number, string>>({ 2: '', 8: '', 10: '', 16: '' })
  const [error, setError] = useState('')

  function handleChange(base: number, raw: string) {
    setError('')
    const val = raw.trim()
    if (!val) { setValues({ 2: '', 8: '', 10: '', 16: '' }); return }
    try {
      const decimal = parseInt(val, base)
      if (isNaN(decimal) || decimal < 0) throw new Error('Invalid input')
      setValues({
        2: decimal.toString(2),
        8: decimal.toString(8),
        10: decimal.toString(10),
        16: decimal.toString(16).toUpperCase(),
      })
    } catch { setError(`Invalid ${BASES.find(b => b.base === base)?.label ?? ''} number`) }
  }

  return (
    <ToolLayout toolId="number-base-converter" name="Number Base Converter" description="Convert numbers between binary, octal, decimal and hex." category="developer">
      <div className="space-y-3">
        {BASES.map(({ label, base, prefix, placeholder }) => (
          <div key={base} className="rounded-xl border bg-card p-4">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">
              {label} (base {base})
            </label>
            <div className="flex items-center gap-2">
              {prefix && <span className="font-mono text-sm text-muted-foreground shrink-0">{prefix}</span>}
              <Input
                value={values[base]}
                onChange={e => handleChange(base, e.target.value)}
                placeholder={placeholder}
                className="font-mono"
              />
              {values[base] && <CopyBtn value={values[base]} />}
            </div>
          </div>
        ))}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    </ToolLayout>
  )
}
