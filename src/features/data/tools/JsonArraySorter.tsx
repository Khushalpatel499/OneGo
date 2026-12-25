import { useState, useMemo } from 'react'

export default function JsonArraySorter() {
  const [input, setInput] = useState(`[
  { "name": "Charlie", "age": 25, "score": 88 },
  { "name": "Alice", "age": 30, "score": 95 },
  { "name": "Bob", "age": 22, "score": 72 },
  { "name": "Diana", "age": 28, "score": 91 }
]`)
  const [key, setKey] = useState('name')
  const [dir, setDir] = useState<'asc' | 'desc'>('asc')
  const [copied, setCopied] = useState(false)

  const { keys, output, error } = useMemo(() => {
    try {
      const arr = JSON.parse(input)
      if (!Array.isArray(arr)) return { keys: [], output: '', error: 'Input must be a JSON array' }
      const keys = arr.length > 0 && typeof arr[0] === 'object' ? Object.keys(arr[0]) : []
      const sorted = [...arr].sort((a, b) => {
        const av = a[key], bv = b[key]
        if (av == null && bv == null) return 0
        if (av == null) return 1
        if (bv == null) return -1
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
        return dir === 'asc' ? cmp : -cmp
      })
      return { keys, output: JSON.stringify(sorted, null, 2), error: '' }
    } catch (e) {
      return { keys: [], output: '', error: `Invalid JSON: ${e}` }
    }
  }, [input, key, dir])

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      {/* Controls */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-[140px] space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Sort by key</label>
          {keys.length > 0 ? (
            <select value={key} onChange={e => setKey(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
              {keys.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          ) : (
            <input value={key} onChange={e => setKey(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder="key name" />
          )}
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Direction</label>
          <div className="flex gap-2">
            {(['asc', 'desc'] as const).map(d => (
              <button key={d} onClick={() => setDir(d)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${dir === d ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {d === 'asc' ? '↑ Asc' : '↓ Desc'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">JSON Array Input</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={16}
            className="w-full rounded-xl border bg-muted/30 p-3 text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Sorted Output</label>
            <button onClick={copy} disabled={!!error || !output}
              className="text-xs px-3 py-1 rounded-lg bg-muted hover:bg-muted/80 disabled:opacity-50">
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          {error ? (
            <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive">{error}</div>
          ) : (
            <pre className="w-full rounded-xl border bg-muted/30 p-3 text-xs font-mono overflow-auto h-[calc(16*1.5rem+1.5rem)] whitespace-pre-wrap">{output}</pre>
          )}
        </div>
      </div>
    </div>
  )
}
