import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

type Mode = 'escape' | 'unescape'
type Format = 'json' | 'js' | 'html' | 'url' | 'csv'

const FORMATS: { key: Format; label: string }[] = [
  { key: 'json', label: 'JSON string' },
  { key: 'js', label: 'JavaScript' },
  { key: 'html', label: 'HTML entities' },
  { key: 'url', label: 'URL / percent' },
  { key: 'csv', label: 'CSV field' },
]

function process(text: string, format: Format, mode: Mode): string {
  if (mode === 'escape') {
    switch (format) {
      case 'json': return JSON.stringify(text).slice(1, -1)
      case 'js':   return text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t')
      case 'html': return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
      case 'url':  return encodeURIComponent(text)
      case 'csv':  return text.includes(',') || text.includes('"') || text.includes('\n') ? `"${text.replace(/"/g, '""')}"` : text
    }
  } else {
    switch (format) {
      case 'json': try { return JSON.parse(`"${text}"`) } catch { return text }
      case 'js':   return text.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      case 'html': return text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
      case 'url':  try { return decodeURIComponent(text) } catch { return text }
      case 'csv':  return text.startsWith('"') && text.endsWith('"') ? text.slice(1, -1).replace(/""/g, '"') : text
    }
  }
}

export default function StringEscape() {
  const [input, setInput] = useState('')
  const [format, setFormat] = useState<Format>('json')
  const [mode, setMode] = useState<Mode>('escape')
  const [copied, setCopied] = useState(false)

  const output = input ? process(input, format, mode) : ''

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolLayout toolId="string-escape" name="String Escape / Unescape" description="Escape or unescape strings for JSON, JavaScript, HTML, URL and CSV formats." category="text">
      <div className="space-y-4">
        {/* Mode toggle */}
        <div className="flex rounded-lg border overflow-hidden w-fit">
          {(['escape', 'unescape'] as Mode[]).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 text-sm transition-colors capitalize ${mode === m ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Format selector */}
        <div className="flex flex-wrap gap-2">
          {FORMATS.map(f => (
            <button
              key={f.key}
              onClick={() => setFormat(f.key)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${format === f.key ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Input</label>
            <Textarea
              placeholder={mode === 'escape' ? 'Hello "world"\nLine 2' : 'Hello \\"world\\"\\nLine 2'}
              value={input}
              onChange={e => setInput(e.target.value)}
              className="min-h-[220px] font-mono text-sm"
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Output</label>
              {output && (
                <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" onClick={copy}>
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </Button>
              )}
            </div>
            <Textarea readOnly value={output} placeholder="Result appears here…" className="min-h-[220px] font-mono text-sm bg-muted/30" />
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}
