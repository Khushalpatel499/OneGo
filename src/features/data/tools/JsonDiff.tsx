import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type DiffLine = { type: 'same' | 'added' | 'removed'; text: string }

function diffJson(a: string, b: string): DiffLine[] {
  const linesA = a.split('\n')
  const linesB = b.split('\n')
  const result: DiffLine[] = []
  const maxLen = Math.max(linesA.length, linesB.length)
  for (let i = 0; i < maxLen; i++) {
    const la = linesA[i], lb = linesB[i]
    if (la === lb) { result.push({ type: 'same', text: la ?? '' }); continue }
    if (la !== undefined) result.push({ type: 'removed', text: la })
    if (lb !== undefined) result.push({ type: 'added', text: lb })
  }
  return result
}

export default function JsonDiff() {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const [error, setError] = useState('')
  const [diffed, setDiffed] = useState(false)

  const diff = useMemo<DiffLine[]>(() => {
    if (!diffed) return []
    try {
      const la = JSON.stringify(JSON.parse(left), null, 2)
      const ra = JSON.stringify(JSON.parse(right), null, 2)
      setError('')
      return diffJson(la, ra)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
      return []
    }
  }, [left, right, diffed])

  const added = diff.filter(d => d.type === 'added').length
  const removed = diff.filter(d => d.type === 'removed').length

  return (
    <ToolLayout toolId="json-diff" name="JSON Diff" description="Compare two JSON objects and highlight differences." category="data">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">JSON A</label>
            <Textarea placeholder='{"name": "Alice"}' value={left} onChange={e => { setLeft(e.target.value); setDiffed(false) }} className="min-h-[240px] text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">JSON B</label>
            <Textarea placeholder='{"name": "Bob"}' value={right} onChange={e => { setRight(e.target.value); setDiffed(false) }} className="min-h-[240px] text-xs" />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button onClick={() => setDiffed(true)} disabled={!left.trim() || !right.trim()}>Compare</Button>

        {diffed && diff.length > 0 && (
          <div className="space-y-2">
            <div className="flex gap-3 text-xs">
              <span className="text-green-600 dark:text-green-400 font-medium">+{added} added</span>
              <span className="text-red-600 dark:text-red-400 font-medium">-{removed} removed</span>
              {added === 0 && removed === 0 && <span className="text-muted-foreground">No differences</span>}
            </div>
            <div className="rounded-xl border bg-card overflow-auto max-h-[400px]">
              <pre className="text-xs font-mono p-4 space-y-0">
                {diff.map((line, i) => (
                  <div key={i} className={cn('px-2 py-0.5 rounded',
                    line.type === 'added' ? 'bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300' :
                    line.type === 'removed' ? 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300' : ''
                  )}>
                    <span className="select-none mr-2 text-muted-foreground">
                      {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                    </span>
                    {line.text}
                  </div>
                ))}
              </pre>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
