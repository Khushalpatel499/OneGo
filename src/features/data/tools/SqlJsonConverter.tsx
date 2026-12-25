import { useState } from 'react'
import { Copy, Check, ArrowRightLeft } from 'lucide-react'

function sqlToJson(sql: string): string {
  try {
    const insertRe = /INSERT\s+INTO\s+\S+\s*\(([^)]+)\)\s*VALUES\s*([\s\S]+)/gi
    const rows: Record<string, unknown>[] = []
    let match
    while ((match = insertRe.exec(sql)) !== null) {
      const cols = match[1].split(',').map(c => c.trim().replace(/[`"[\]]/g, ''))
      const valuesBlock = match[2]
      const rowRe = /\(([^)]+)\)/g
      let rowMatch
      while ((rowMatch = rowRe.exec(valuesBlock)) !== null) {
        const vals = rowMatch[1].split(',').map(v => {
          v = v.trim()
          if (/^'.*'$/.test(v)) return v.slice(1, -1)
          if (v === 'NULL' || v === 'null') return null
          const n = Number(v)
          return isNaN(n) ? v : n
        })
        const row: Record<string, unknown> = {}
        cols.forEach((c, i) => { row[c] = vals[i] })
        rows.push(row)
      }
    }
    return rows.length ? JSON.stringify(rows, null, 2) : '// No INSERT statements found'
  } catch (e) {
    return `// Error: ${(e as Error).message}`
  }
}

function jsonToSql(json: string, table: string): string {
  try {
    const data = JSON.parse(json)
    const arr = Array.isArray(data) ? data : [data]
    if (!arr.length) return '-- Empty array'
    const cols = Object.keys(arr[0])
    const header = `INSERT INTO \`${table || 'table_name'}\` (${cols.map(c => `\`${c}\``).join(', ')}) VALUES`
    const rows = arr.map(row => {
      const vals = cols.map(c => {
        const v = row[c]
        if (v === null || v === undefined) return 'NULL'
        if (typeof v === 'number' || typeof v === 'boolean') return String(v)
        return `'${String(v).replace(/'/g, "''")}'`
      })
      return `  (${vals.join(', ')})`
    })
    return `${header}\n${rows.join(',\n')};`
  } catch (e) {
    return `-- Error: ${(e as Error).message}`
  }
}

export default function SqlJsonConverter() {
  const [mode, setMode] = useState<'sql2json' | 'json2sql'>('sql2json')
  const [input, setInput] = useState('')
  const [table, setTable] = useState('users')
  const [copied, setCopied] = useState(false)

  const output = mode === 'sql2json' ? sqlToJson(input) : jsonToSql(input, table)

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const PLACEHOLDER_SQL = `INSERT INTO users (\`id\`, \`name\`, \`email\`) VALUES\n  (1, 'Alice', 'alice@example.com'),\n  (2, 'Bob', 'bob@example.com');`
  const PLACEHOLDER_JSON = `[\n  { "id": 1, "name": "Alice", "email": "alice@example.com" },\n  { "id": 2, "name": "Bob", "email": "bob@example.com" }\n]`

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="flex rounded-xl border overflow-hidden text-sm flex-1">
          {(['sql2json','json2sql'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setInput('') }}
              className={`flex-1 py-2 font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
              {m === 'sql2json' ? 'SQL → JSON' : 'JSON → SQL'}
            </button>
          ))}
        </div>
        <button onClick={() => { setMode(m => m === 'sql2json' ? 'json2sql' : 'sql2json'); setInput('') }}
          className="p-2 rounded-xl border bg-card hover:bg-accent transition-colors">
          <ArrowRightLeft className="h-4 w-4" />
        </button>
      </div>

      {mode === 'json2sql' && (
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Table name</label>
          <input value={table} onChange={e => setTable(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      )}

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={mode === 'sql2json' ? PLACEHOLDER_SQL : PLACEHOLDER_JSON}
        rows={8}
        className="w-full px-3 py-2.5 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-none" />

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-xs font-mono whitespace-pre-wrap max-h-64 overflow-y-auto scrollbar-thin leading-relaxed">
          {output || `// Output will appear here`}
        </pre>
        <button onClick={copy}
          className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
          {copied ? <><Check className="h-3 w-3 text-green-500" /> Copied!</> : <><Copy className="h-3 w-3" /> Copy</>}
        </button>
      </div>
    </div>
  )
}
