import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { CopyButton } from '@/components/common/CopyButton'

const OPS = [
  { id: 'trimLines', label: 'Trim each line' },
  { id: 'collapseSpaces', label: 'Collapse multiple spaces' },
  { id: 'removeTabs', label: 'Replace tabs with spaces' },
  { id: 'removeBlankLines', label: 'Remove blank lines' },
  { id: 'collapseBlankLines', label: 'Collapse multiple blank lines' },
  { id: 'trimStart', label: 'Trim leading whitespace' },
  { id: 'trimEnd', label: 'Trim trailing whitespace' },
] as const

type OpId = typeof OPS[number]['id']

function clean(text: string, ops: Set<OpId>): string {
  let lines = text.split('\n')
  if (ops.has('trimLines')) lines = lines.map(l => l.trim())
  if (ops.has('collapseSpaces')) lines = lines.map(l => l.replace(/ {2,}/g, ' '))
  if (ops.has('removeTabs')) lines = lines.map(l => l.replace(/\t/g, '  '))
  if (ops.has('removeBlankLines')) lines = lines.filter(l => l.trim() !== '')
  if (ops.has('collapseBlankLines')) {
    const out: string[] = []
    let prev = false
    for (const l of lines) {
      const blank = l.trim() === ''
      if (blank && prev) continue
      out.push(l)
      prev = blank
    }
    lines = out
  }
  let result = lines.join('\n')
  if (ops.has('trimStart')) result = result.trimStart()
  if (ops.has('trimEnd')) result = result.trimEnd()
  return result
}

export default function WhitespaceCleaner() {
  const [input, setInput] = useState('  Hello   World  \n\n\n  Foo   Bar  \n\t\tTabbed line\n\n\n  End  ')
  const [enabled, setEnabled] = useState<Set<OpId>>(new Set(['trimLines', 'collapseSpaces', 'removeBlankLines']))

  const output = useMemo(() => clean(input, enabled), [input, enabled])

  function toggle(id: OpId) {
    setEnabled(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <ToolLayout toolId="whitespace-cleaner" name="Whitespace Cleaner" description="Remove extra spaces, tabs and blank lines from any text." category="text">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {OPS.map(op => (
            <button key={op.id} onClick={() => toggle(op.id)}
              className={`px-3 py-1.5 rounded-full border text-xs transition-colors ${enabled.has(op.id) ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
              {op.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Input</label>
            <Textarea value={input} onChange={e => setInput(e.target.value)} className="min-h-[200px] font-mono text-sm" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Output</label>
              <CopyButton text={output} />
            </div>
            <Textarea readOnly value={output} className="min-h-[200px] font-mono text-sm bg-muted/30" />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {input.length} → {output.length} characters
          {input.length > output.length && <span className="text-green-600 dark:text-green-400 ml-1">(-{input.length - output.length} removed)</span>}
        </p>
      </div>
    </ToolLayout>
  )
}
