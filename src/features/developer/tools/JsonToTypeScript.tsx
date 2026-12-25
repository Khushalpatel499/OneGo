import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'

function inferType(value: unknown, indent = 0): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) {
    if (value.length === 0) return 'unknown[]'
    const inner = inferType(value[0], indent)
    return `${inner}[]`
  }
  if (typeof value === 'object') {
    const pad = '  '.repeat(indent + 1)
    const closePad = '  '.repeat(indent)
    const fields = Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => {
        const key = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `'${k}'`
        return `${pad}${key}: ${inferType(v, indent + 1)}`
      })
      .join('\n')
    return fields ? `{\n${fields}\n${closePad}}` : 'Record<string, unknown>'
  }
  if (typeof value === 'number') return Number.isInteger(value) ? 'number' : 'number'
  return typeof value
}

function jsonToTs(json: string, rootName: string): string {
  const parsed = JSON.parse(json)
  const root = Array.isArray(parsed) ? parsed[0] ?? {} : parsed
  return `export interface ${rootName} ${inferType(root)}`
}

export default function JsonToTypeScript() {
  const [input, setInput] = useState('')
  const [rootName, setRootName] = useState('Root')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  function handleConvert() {
    setError(''); setOutput('')
    try {
      setOutput(jsonToTs(input.trim(), rootName.trim() || 'Root'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
    }
  }

  return (
    <ToolLayout toolId="json-to-typescript" name="JSON to TypeScript" description="Generate TypeScript interfaces from any JSON object instantly." category="developer">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="text-xs font-medium text-muted-foreground">Interface name</label>
              <input value={rootName} onChange={e => setRootName(e.target.value)}
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Root" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">JSON input</label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={10}
              placeholder={'{\n  "name": "Alice",\n  "age": 30,\n  "active": true\n}'}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <Button onClick={handleConvert} className="w-full">Generate TypeScript</Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        {output && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">TypeScript interface</label>
              <CopyButton text={output} />
            </div>
            <pre className="rounded-md bg-muted/50 p-3 text-sm font-mono overflow-x-auto whitespace-pre-wrap">{output}</pre>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
