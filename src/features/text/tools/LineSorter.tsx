import { useState } from 'react'
import { Copy, CheckCircle2, Download } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/core/download-manager'

type Operation = 'sort-asc' | 'sort-desc' | 'reverse' | 'shuffle' | 'dedupe' | 'trim'

const OPERATIONS: { value: Operation; label: string }[] = [
  { value: 'sort-asc', label: 'Sort A→Z' },
  { value: 'sort-desc', label: 'Sort Z→A' },
  { value: 'reverse', label: 'Reverse' },
  { value: 'shuffle', label: 'Shuffle' },
  { value: 'dedupe', label: 'Remove duplicates' },
  { value: 'trim', label: 'Trim whitespace' },
]

function applyOp(lines: string[], op: Operation): string[] {
  switch (op) {
    case 'sort-asc': return [...lines].sort((a, b) => a.localeCompare(b))
    case 'sort-desc': return [...lines].sort((a, b) => b.localeCompare(a))
    case 'reverse': return [...lines].reverse()
    case 'shuffle': return [...lines].sort(() => Math.random() - 0.5)
    case 'dedupe': return [...new Set(lines)]
    case 'trim': return lines.map(l => l.trim())
  }
}

export default function LineSorter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  function apply(op: Operation) {
    const lines = input.split('\n')
    setOutput(applyOp(lines, op).join('\n'))
  }

  function copy() { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  const lineCount = input.trim() ? input.split('\n').length : 0

  return (
    <ToolLayout toolId="line-sorter" name="Line Sorter" description="Sort, deduplicate, reverse and shuffle lines of text." category="text">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Input</label>
              {lineCount > 0 && <span className="text-xs text-muted-foreground">{lineCount} lines</span>}
            </div>
            <Textarea value={input} onChange={e => setInput(e.target.value)} placeholder="One item per line…" className="min-h-[280px] text-sm" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Output</label>
              {output && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={copy}>
                    {copied ? <CheckCircle2 className="h-3 w-3 mr-1 text-green-500" /> : <Copy className="h-3 w-3 mr-1" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => downloadText(output, 'sorted.txt')}>
                    <Download className="h-3 w-3 mr-1" />Save
                  </Button>
                </div>
              )}
            </div>
            <Textarea readOnly value={output} placeholder="Result appears here…" className="min-h-[280px] text-sm bg-muted/30" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {OPERATIONS.map(op => (
            <Button key={op.value} variant="outline" onClick={() => apply(op.value)} disabled={!input.trim()}>
              {op.label}
            </Button>
          ))}
        </div>
      </div>
    </ToolLayout>
  )
}
