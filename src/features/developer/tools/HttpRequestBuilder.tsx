import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

export default function HttpRequestBuilder() {
  const [method, setMethod] = useState('GET')
  const [url, setUrl] = useState('https://api.example.com/users')
  const [headers, setHeaders] = useState([{ key: 'Content-Type', value: 'application/json' }])
  const [body, setBody] = useState('{\n  "name": "Alice"\n}')
  const [format, setFormat] = useState<'curl' | 'fetch' | 'axios'>('curl')
  const [copied, setCopied] = useState(false)

  const addHeader = () => setHeaders(h => [...h, { key: '', value: '' }])
  const removeHeader = (i: number) => setHeaders(h => h.filter((_, idx) => idx !== i))
  const updateHeader = (i: number, field: 'key' | 'value', val: string) =>
    setHeaders(h => h.map((hdr, idx) => idx === i ? { ...hdr, [field]: val } : hdr))

  const validHeaders = headers.filter(h => h.key.trim())
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(method)

  const output = (() => {
    const hdrs = validHeaders.map(h => `${h.key}: ${h.value}`)
    if (format === 'curl') {
      const parts = [`curl -X ${method} '${url}'`]
      validHeaders.forEach(h => parts.push(`  -H '${h.key}: ${h.value}'`))
      if (hasBody && body) parts.push(`  -d '${body.replace(/'/g, "\\'")}'`)
      return parts.join(' \\\n')
    }
    if (format === 'fetch') {
      const opts: string[] = [`  method: '${method}'`]
      if (validHeaders.length) opts.push(`  headers: {\n${validHeaders.map(h => `    '${h.key}': '${h.value}'`).join(',\n')}\n  }`)
      if (hasBody && body) opts.push(`  body: JSON.stringify(${body})`)
      return `const response = await fetch('${url}', {\n${opts.join(',\n')}\n});\nconst data = await response.json();`
    }
    if (format === 'axios') {
      const config: string[] = []
      if (validHeaders.length) config.push(`  headers: {\n${validHeaders.map(h => `    '${h.key}': '${h.value}'`).join(',\n')}\n  }`)
      if (hasBody && body) config.push(`  data: ${body}`)
      const configStr = config.length ? `, {\n${config.join(',\n')}\n}` : ''
      return `const { data } = await axios.${method.toLowerCase()}('${url}'${configStr});`
    }
    return ''
  })()

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex gap-2">
        <select value={method} onChange={e => setMethod(e.target.value)}
          className="px-3 h-10 rounded-xl border bg-card text-sm font-bold focus:outline-none focus:ring-2 focus:ring-ring">
          {METHODS.map(m => <option key={m}>{m}</option>)}
        </select>
        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://api.example.com/endpoint"
          className="flex-1 px-3 h-10 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Headers</label>
          <button onClick={addHeader} className="text-xs text-primary hover:underline">+ Add</button>
        </div>
        {headers.map((h, i) => (
          <div key={i} className="flex gap-2">
            <input value={h.key} onChange={e => updateHeader(i, 'key', e.target.value)} placeholder="Header name"
              className="flex-1 px-3 h-8 rounded-lg border bg-card text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
            <input value={h.value} onChange={e => updateHeader(i, 'value', e.target.value)} placeholder="Value"
              className="flex-1 px-3 h-8 rounded-lg border bg-card text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
            <button onClick={() => removeHeader(i)} className="text-muted-foreground hover:text-destructive text-lg leading-none">×</button>
          </div>
        ))}
      </div>

      {hasBody && (
        <div className="space-y-1">
          <label className="text-sm font-medium">Request Body</label>
          <textarea value={body} onChange={e => setBody(e.target.value)} rows={4}
            className="w-full px-3 py-2 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
        </div>
      )}

      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['curl', 'fetch', 'axios'] as const).map(f => (
          <button key={f} onClick={() => setFormat(f)}
            className={`flex-1 py-2 font-medium transition-colors ${format === f ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {f === 'fetch' ? 'Fetch API' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-xs font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
          {output}
        </pre>
        <button onClick={copy} className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
          {copied ? <><Check className="h-3 w-3 text-green-500" />Copied!</> : <><Copy className="h-3 w-3" />Copy</>}
        </button>
      </div>
    </div>
  )
}
