import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

const converters: { label: string; fn: (s: string) => string }[] = [
  { label: 'UPPERCASE', fn: s => s.toUpperCase() },
  { label: 'lowercase', fn: s => s.toLowerCase() },
  { label: 'Title Case', fn: s => s.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()) },
  { label: 'Sentence case', fn: s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() },
  { label: 'camelCase', fn: s => s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) },
  { label: 'PascalCase', fn: s => s.replace(/(?:^|[^a-zA-Z0-9]+)(.)/g, (_, c) => c.toUpperCase()) },
  { label: 'snake_case', fn: s => s.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') },
  { label: 'kebab-case', fn: s => s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') },
  { label: 'CONSTANT_CASE', fn: s => s.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, '') },
]

export default function CaseConverter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [activeCase, setActiveCase] = useState('')
  const [copied, setCopied] = useState(false)

  function apply(label: string, fn: (s: string) => string) {
    setOutput(fn(input))
    setActiveCase(label)
    setCopied(false)
  }

  function copy() { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <ToolLayout toolId="case-converter" name="Text Case Converter" description="Convert text between camelCase, snake_case, UPPER, Title Case and more." category="text">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Input text</label>
            <Textarea placeholder="Type or paste text here…" value={input} onChange={e => setInput(e.target.value)} className="min-h-[200px]" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Output {activeCase && `— ${activeCase}`}</label>
            <div className="relative">
              <Textarea readOnly value={output} placeholder="Result appears here…" className="min-h-[200px] bg-muted/30" />
              {output && (
                <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={copy}>
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {converters.map(({ label, fn }) => (
            <Button
              key={label}
              variant={activeCase === label ? 'default' : 'outline'}
              size="sm"
              onClick={() => apply(label, fn)}
              disabled={!input.trim()}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    </ToolLayout>
  )
}
