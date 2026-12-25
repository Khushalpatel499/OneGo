import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'
import { cn } from '@/lib/utils'

// ── Minimal JSONPath engine (subset: $, ., .., [], *, [n], ['key'], [?()]) ──
function jsonPath(obj: unknown, path: string): unknown[] {
  if (!path.startsWith('$')) return []

  function getKeys(o: unknown): string[] {
    if (Array.isArray(o)) return o.map((_, i) => String(i))
    if (o && typeof o === 'object') return Object.keys(o as object)
    return []
  }

  function get(o: unknown, key: string): unknown {
    if (o == null) return undefined
    if (Array.isArray(o)) return o[parseInt(key)]
    return (o as Record<string, unknown>)[key]
  }

  function descend(o: unknown): unknown[] {
    const results: unknown[] = [o]
    if (Array.isArray(o)) o.forEach(v => results.push(...descend(v)))
    else if (o && typeof o === 'object') Object.values(o as object).forEach(v => results.push(...descend(v)))
    return results
  }

  // Tokenize path into steps
  const tokens: string[] = []
  let rest = path.slice(1) // remove $
  while (rest.length > 0) {
    if (rest.startsWith('..')) {
      tokens.push('..')
      rest = rest.slice(2)
    } else if (rest.startsWith('.')) {
      rest = rest.slice(1)
      const m = rest.match(/^([^.[]+)/)
      if (m) { tokens.push(m[1]); rest = rest.slice(m[1].length) }
    } else if (rest.startsWith('[')) {
      const end = rest.indexOf(']')
      if (end === -1) break
      tokens.push(rest.slice(0, end + 1))
      rest = rest.slice(end + 1)
    } else {
      break
    }
  }

  let current: unknown[] = [obj]

  for (const token of tokens) {
    const next: unknown[] = []
    for (const node of current) {
      if (token === '..') {
        next.push(...descend(node))
      } else if (token === '*') {
        getKeys(node).forEach(k => next.push(get(node, k)))
      } else if (token.startsWith('[') && token.endsWith(']')) {
        const inner = token.slice(1, -1).trim()
        if (inner === '*') {
          getKeys(node).forEach(k => next.push(get(node, k)))
        } else if (/^-?\d+$/.test(inner)) {
          const idx = parseInt(inner)
          const arr = Array.isArray(node) ? node : null
          if (arr) next.push(arr[idx < 0 ? arr.length + idx : idx])
        } else if (inner.startsWith('?(@')) {
          // Simple filter: ?(@.key) or ?(@.key==value)
          const filterMatch = inner.match(/\?\(@\.(\w+)(?:\s*([=!<>]+)\s*(.+))?\)/)
          if (filterMatch && Array.isArray(node)) {
            const [, key, op, rawVal] = filterMatch
            node.forEach(item => {
              if (!item || typeof item !== 'object') return
              const v = (item as Record<string, unknown>)[key]
              if (!op) { if (v !== undefined) next.push(item); return }
              const val = rawVal?.replace(/^['"]|['"]$/g, '')
              const numVal = Number(val)
              const cmp = isNaN(numVal) ? val : numVal
              if (op === '==' && v == cmp) next.push(item)
              else if (op === '!=' && v != cmp) next.push(item)
              else if (op === '>' && Number(v) > Number(cmp)) next.push(item)
              else if (op === '<' && Number(v) < Number(cmp)) next.push(item)
              else if (op === '>=' && Number(v) >= Number(cmp)) next.push(item)
              else if (op === '<=' && Number(v) <= Number(cmp)) next.push(item)
            })
          }
        } else {
          // String key like ['name']
          const key = inner.replace(/^['"]|['"]$/g, '')
          next.push(get(node, key))
        }
      } else {
        // Simple key
        next.push(get(node, token))
      }
    }
    current = next.filter(v => v !== undefined)
  }

  return current
}

const EXAMPLES = [
  { label: 'All names', path: '$.store.books[*].name', json: '{"store":{"books":[{"name":"Clean Code","price":35},{"name":"The Pragmatic Programmer","price":45},{"name":"Refactoring","price":40}]}}' },
  { label: 'Filter price > 38', path: '$.store.books[?(@.price>38)]', json: '{"store":{"books":[{"name":"Clean Code","price":35},{"name":"The Pragmatic Programmer","price":45},{"name":"Refactoring","price":40}]}}' },
  { label: 'All values (deep)', path: '$..price', json: '{"store":{"books":[{"name":"Clean Code","price":35},{"name":"The Pragmatic Programmer","price":45}],"dvd":{"price":20}}}' },
  { label: 'First item', path: '$.items[0]', json: '{"items":["apple","banana","cherry"]}' },
]

export default function JsonPathTester() {
  const [json, setJson] = useState(EXAMPLES[0].json)
  const [path, setPath] = useState(EXAMPLES[0].path)
  const [jsonError, setJsonError] = useState('')

  const parsed = useMemo(() => {
    try { const v = JSON.parse(json); setJsonError(''); return v }
    catch (e) { setJsonError((e as Error).message); return null }
  }, [json])

  const results = useMemo(() => {
    if (!parsed || !path.trim()) return []
    try { return jsonPath(parsed, path.trim()) }
    catch { return [] }
  }, [parsed, path])

  const resultStr = JSON.stringify(results, null, 2)

  function loadExample(ex: typeof EXAMPLES[0]) {
    setJson(ex.json)
    setPath(ex.path)
  }

  return (
    <ToolLayout toolId="json-path-tester" name="JSON Path Tester" description="Test JSONPath expressions against any JSON. Supports dot notation, wildcards, array filters and recursive descent." category="data">
      <div className="space-y-4">
        {/* Examples */}
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map(ex => (
            <button key={ex.label} onClick={() => loadExample(ex)}
              className="rounded-full border px-3 py-1 text-[12px] font-medium hover:bg-accent transition-colors">
              {ex.label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          {/* JSON input */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">JSON Input</label>
            <textarea
              value={json}
              onChange={e => setJson(e.target.value)}
              spellCheck={false}
              className={cn('w-full h-64 rounded-xl border bg-card px-4 py-3 text-[13px] font-mono leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary scrollbar-thin',
                jsonError && 'border-destructive focus:ring-destructive')}
            />
            {jsonError && <p className="text-[12px] text-destructive">{jsonError}</p>}
          </div>

          {/* Results */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Results</label>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground">{results.length} match{results.length !== 1 ? 'es' : ''}</span>
                {results.length > 0 && <CopyButton text={resultStr} />}
              </div>
            </div>
            <pre className={cn('w-full h-64 rounded-xl border bg-card px-4 py-3 text-[13px] font-mono leading-relaxed overflow-auto scrollbar-thin',
              results.length === 0 ? 'text-muted-foreground' : '')}>
              {results.length === 0
                ? (parsed && path ? 'No matches' : 'Enter a JSONPath expression above')
                : resultStr}
            </pre>
          </div>
        </div>

        {/* Path input */}
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">JSONPath Expression</label>
          <div className="flex gap-2">
            <input
              value={path}
              onChange={e => setPath(e.target.value)}
              placeholder="$.store.books[*].title"
              spellCheck={false}
              className="flex-1 rounded-xl border bg-card px-4 h-10 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {results.length > 0 && <CopyButton text={resultStr} />}
          </div>
        </div>

        {/* Syntax reference */}
        <div className="rounded-xl border bg-muted/30 p-4 grid sm:grid-cols-2 gap-x-8 gap-y-1.5 text-[12px]">
          {[
            ['$', 'Root element'],
            ['.key', 'Child key'],
            ['..key', 'Recursive descent'],
            ['[*]', 'All array items'],
            ['[0]', 'Array index (0-based)'],
            ['[-1]', 'Last array item'],
            ["['key']", 'Child key (bracket)'],
            ['[?(@.k)]', 'Filter: has key'],
            ['[?(@.k==v)]', 'Filter: key equals value'],
            ['[?(@.k>v)]', 'Filter: key greater than'],
          ].map(([expr, desc]) => (
            <div key={expr} className="flex items-baseline gap-2">
              <code className="font-mono text-primary shrink-0">{expr}</code>
              <span className="text-muted-foreground">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  )
}
