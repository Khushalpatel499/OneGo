import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { CopyButton } from '@/components/common/CopyButton'

const SEPARATOR_PRESETS = [
  { label: 'Newline', value: '\n' },
  { label: 'Space', value: ' ' },
  { label: 'Comma', value: ', ' },
  { label: 'None', value: '' },
]

export default function TextRepeater() {
  const [text, setText] = useState('Hello World')
  const [count, setCount] = useState(5)
  const [separator, setSeparator] = useState('\n')

  const output = useMemo(() => {
    if (!text || count < 1) return ''
    return Array(Math.min(count, 1000)).fill(text).join(separator)
  }, [text, count, separator])

  return (
    <ToolLayout toolId="text-repeater" name="Text Repeater" description="Repeat any text N times with a custom separator." category="text">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Text to repeat</label>
            <Textarea value={text} onChange={e => setText(e.target.value)} rows={3} placeholder="Enter text…" />
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Repeat count (max 1000)</label>
              <Input type="number" min={1} max={1000} value={count} onChange={e => setCount(Math.min(1000, Math.max(1, Number(e.target.value))))} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Separator</label>
              <div className="flex gap-2 flex-wrap mb-2">
                {SEPARATOR_PRESETS.map(p => (
                  <button key={p.label} onClick={() => setSeparator(p.value)}
                    className={`px-3 py-1 rounded-full border text-xs transition-colors ${separator === p.value ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                    {p.label}
                  </button>
                ))}
              </div>
              <Input value={separator.replace(/\n/g, '\\n').replace(/\t/g, '\\t')}
                onChange={e => setSeparator(e.target.value.replace(/\\n/g, '\n').replace(/\\t/g, '\t'))}
                placeholder="Custom separator…" className="font-mono text-sm" />
            </div>
          </div>
        </div>

        {output && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Output <span className="text-muted-foreground font-normal">({output.length} chars)</span></label>
              <CopyButton text={output} />
            </div>
            <Textarea readOnly value={output} className="min-h-[160px] font-mono text-sm bg-muted/30" />
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
