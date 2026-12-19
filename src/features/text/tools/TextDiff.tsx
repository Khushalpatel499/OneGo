import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type DiffLine = { type: 'same' | 'added' | 'removed'; text: string }

function diff(a: string, b: string): DiffLine[] {
  const la = a.split('\n'), lb = b.split('\n')
  const result: DiffLine[] = []
  let ai = 0, bi = 0
  while (ai < la.length || bi < lb.length) {
    if (ai < la.length && bi < lb.length && la[ai] === lb[bi]) {
      result.push({ type: 'same', text: la[ai++] }); bi++
    } else if (bi < lb.length && (ai >= la.length || la[ai] !== lb[bi])) {
      result.push({ type: 'added', text: lb[bi++] })
    } else {
      result.push({ type: 'removed', text: la[ai++] })
    }
  }
  return result
}

export default function TextDiff() {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [result, setResult] = useState<DiffLine[]>([])

  function compare() { setResult(diff(a, b)) }

  const added = result.filter(r => r.type === 'added').length
  const removed = result.filter(r => r.type === 'removed').length

  return (
    <ToolLayout toolId="text-diff" name="Text Diff" description="Compare two blocks of text and highlight line-by-line changes." category="text">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Text A (original)</label>
            <Textarea placeholder="Original text…" value={a} onChange={e => { setA(e.target.value); setResult([]) }} className="min-h-[200px] text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Text B (modified)</label>
            <Textarea placeholder="Modified text…" value={b} onChange={e => { setB(e.target.value); setResult([]) }} className="min-h-[200px] text-sm" />
          </div>
        </div>

        <Button onClick={compare} disabled={!a || !b}>Compare</Button>

        {result.length > 0 && (
          <div className="space-y-2">
            <div className="flex gap-3 text-xs font-medium">
              <span className="text-green-600 dark:text-green-400">+{added} added</span>
              <span className="text-red-600 dark:text-red-400">-{removed} removed</span>
              {added === 0 && removed === 0 && <span className="text-muted-foreground">Texts are identical</span>}
            </div>
            <div className="rounded-xl border bg-card overflow-auto max-h-[400px]">
              <pre className="text-sm p-4">
                {result.map((line, i) => (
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
