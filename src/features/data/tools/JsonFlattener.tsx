import { useState } from 'react'
import { Copy, CheckCircle2, ArrowRightLeft } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

function flatten(obj: unknown, prefix = '', sep = '.'): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  function walk(val: unknown, key: string) {
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        walk(v, key ? `${key}${sep}${k}` : k)
      }
    } else if (Array.isArray(val)) {
      val.forEach((v, i) => walk(v, `${key}[${i}]`))
    } else {
      result[key] = val
    }
  }
  walk(obj, prefix)
  return result
}

function unflatten(flat: Record<string, unknown>, sep = '.'): unknown {
  const result: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(flat)) {
    const parts = key.split(sep)
    let cur: Record<string, unknown> = result
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i]
      if (!(p in cur) || typeof cur[p] !== 'object') cur[p] = {}
      cur = cur[p] as Record<string, unknown>
    }
    cur[parts[parts.length - 1]] = val
  }
  return result
}

export default function JsonFlattener() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState<'flatten' | 'unflatten'>('flatten')
  const [sep, setSep] = useState('.')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function process() {
    setError('')
    try {
      const parsed = JSON.parse(input)
      const result = mode === 'flatten'
        ? flatten(parsed, '', sep)
        : unflatten(parsed as Record<string, unknown>, sep)
      setOutput(JSON.stringify(result, null, 2))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
      setOutput('')
    }
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolLayout toolId="json-flattener" name="JSON Flattener" description="Flatten nested JSON to dot-notation keys, or unflatten back to nested objects." category="data">
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg border overflow-hidden">
            {(['flatten', 'unflatten'] as const).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setOutput(''); setError('') }}
                className={`px-4 py-1.5 text-sm transition-colors capitalize ${mode === m ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Separator</span>
            {['.', '_', '/'].map(s => (
              <button
                key={s}
                onClick={() => setSep(s)}
                className={`px-2.5 py-1 rounded-md border font-mono text-xs transition-colors ${sep === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Input JSON</label>
            <Textarea
              placeholder={mode === 'flatten' ? '{\n  "user": {\n    "name": "Alice",\n    "address": { "city": "NYC" }\n  }\n}' : '{\n  "user.name": "Alice",\n  "user.address.city": "NYC"\n}'}
              value={input}
              onChange={e => { setInput(e.target.value); setOutput(''); setError('') }}
              className="min-h-[280px] font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Output</label>
              {output && (
                <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" onClick={copy}>
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </Button>
              )}
            </div>
            <Textarea readOnly value={output} placeholder="Result appears here…" className="min-h-[280px] font-mono text-xs bg-muted/30" />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button onClick={process} disabled={!input.trim()} className="w-full">
          <ArrowRightLeft className="h-4 w-4 mr-2" />
          {mode === 'flatten' ? 'Flatten JSON' : 'Unflatten JSON'}
        </Button>
      </div>
    </ToolLayout>
  )
}
