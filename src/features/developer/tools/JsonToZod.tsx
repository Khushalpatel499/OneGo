import { useState, useMemo } from 'react'

function jsonToZod(val: unknown, indent = 0): string {
  const pad = '  '.repeat(indent)
  const inner = '  '.repeat(indent + 1)

  if (val === null) return 'z.null()'
  if (typeof val === 'boolean') return 'z.boolean()'
  if (typeof val === 'number') return Number.isInteger(val) ? 'z.number().int()' : 'z.number()'
  if (typeof val === 'string') return 'z.string()'

  if (Array.isArray(val)) {
    if (val.length === 0) return 'z.array(z.unknown())'
    return `z.array(${jsonToZod(val[0], indent)})`
  }

  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>)
    if (entries.length === 0) return 'z.object({})'
    const fields = entries.map(([k, v]) => `${inner}${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)}: ${jsonToZod(v, indent + 1)},`).join('\n')
    return `z.object({\n${fields}\n${pad}})`
  }

  return 'z.unknown()'
}

export default function JsonToZod() {
  const [input, setInput] = useState('{\n  "name": "Alice",\n  "age": 30,\n  "active": true,\n  "tags": ["admin", "user"],\n  "address": {\n    "city": "Mumbai",\n    "pin": 400001\n  }\n}')
  const [copied, setCopied] = useState(false)

  const output = useMemo(() => {
    try {
      const parsed = JSON.parse(input)
      return `import { z } from 'zod'\n\nconst schema = ${jsonToZod(parsed)}\n\ntype Schema = z.infer<typeof schema>`
    } catch {
      return '// Invalid JSON'
    }
  }, [input])

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">JSON Input</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={16}
            className="w-full rounded-xl border bg-muted/30 p-3 text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Zod Schema</label>
            <button onClick={copy} className="text-xs px-3 py-1 rounded-lg bg-muted hover:bg-muted/80">
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          <pre className="w-full rounded-xl border bg-muted/30 p-3 text-xs font-mono overflow-auto h-[calc(16*1.5rem+1.5rem)] whitespace-pre-wrap">{output}</pre>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Requires <code className="bg-muted px-1 rounded">zod</code> package. Arrays use first element as type.</p>
    </div>
  )
}
