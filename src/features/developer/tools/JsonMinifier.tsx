import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

export default function JsonMinifier() {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState<'min' | 'pretty' | null>(null)
  const [error, setError] = useState('')

  const process = (raw: string) => {
    if (!raw.trim()) return { minified: '', pretty: '', saved: 0, ratio: 0 }
    try {
      const parsed = JSON.parse(raw)
      const minified = JSON.stringify(parsed)
      const pretty = JSON.stringify(parsed, null, 2)
      const saved = raw.length - minified.length
      const ratio = raw.length > 0 ? Math.round((saved / raw.length) * 100) : 0
      setError('')
      return { minified, pretty, saved, ratio }
    } catch (e) {
      setError((e as Error).message)
      return { minified: '', pretty: '', saved: 0, ratio: 0 }
    }
  }

  const { minified, pretty, saved, ratio } = process(input)

  const copy = (text: string, type: 'min' | 'pretty') => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={'{\n  "name": "Alice",\n  "age": 30,\n  "city": "New York"\n}'}
        rows={8}
        className="w-full px-3 py-2.5 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-none" />

      {error && <p className="text-xs text-red-500 font-mono">{error}</p>}

      {minified && (
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border bg-card p-3">
            <p className="text-lg font-bold">{input.length}</p>
            <p className="text-xs text-muted-foreground">Original</p>
          </div>
          <div className="rounded-xl border bg-card p-3">
            <p className="text-lg font-bold text-primary">{minified.length}</p>
            <p className="text-xs text-muted-foreground">Minified</p>
          </div>
          <div className="rounded-xl border bg-green-50 dark:bg-green-950/30 border-green-200/60 dark:border-green-800/30 p-3">
            <p className="text-lg font-bold text-green-600 dark:text-green-400">{ratio}%</p>
            <p className="text-xs text-muted-foreground">Saved</p>
          </div>
        </div>
      )}

      {minified && (
        <div className="space-y-3">
          <div className="relative">
            <p className="text-xs font-medium text-muted-foreground mb-1">Minified</p>
            <pre className="rounded-xl border bg-muted p-3 text-xs font-mono whitespace-pre-wrap break-all max-h-32 overflow-y-auto scrollbar-thin leading-relaxed">
              {minified}
            </pre>
            <button onClick={() => copy(minified, 'min')} className="absolute top-6 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
              {copied === 'min' ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
            </button>
          </div>
          <div className="relative">
            <p className="text-xs font-medium text-muted-foreground mb-1">Prettified</p>
            <pre className="rounded-xl border bg-muted p-3 text-xs font-mono whitespace-pre-wrap max-h-48 overflow-y-auto scrollbar-thin leading-relaxed">
              {pretty}
            </pre>
            <button onClick={() => copy(pretty, 'pretty')} className="absolute top-6 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
              {copied === 'pretty' ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
