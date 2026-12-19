import { useState } from 'react'
import { Copy, Download, RotateCcw, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { downloadText } from '@/core/download-manager'

export default function JsonFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [indent, setIndent] = useState(2)

  function format() {
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, indent))
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
      setOutput('')
    }
  }

  function minify() {
    try {
      setOutput(JSON.stringify(JSON.parse(input)))
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
    }
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() { setInput(''); setOutput(''); setError('') }

  return (
    <ToolLayout toolId="json-formatter" name="JSON Formatter" description="Format, prettify and validate JSON data." category="developer">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Input JSON</label>
            <Textarea
              placeholder='{"key": "value"}'
              value={input}
              onChange={e => setInput(e.target.value)}
              className="min-h-[320px] text-xs"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Output</label>
            <Textarea
              readOnly
              value={output}
              placeholder="Formatted JSON will appear here…"
              className="min-h-[320px] text-xs bg-muted/30"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Indent:</span>
            {[2, 4].map(n => (
              <button key={n} onClick={() => setIndent(n)}
                className={`px-2.5 py-1 rounded border text-xs font-medium transition-colors ${indent === n ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                {n}
              </button>
            ))}
          </div>
          <Button onClick={format} disabled={!input.trim()}>Format</Button>
          <Button variant="outline" onClick={minify} disabled={!input.trim()}>Minify</Button>
          {output && (
            <>
              <Button variant="outline" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" onClick={() => downloadText(output, 'formatted.json', 'application/json')}>
                <Download className="h-3.5 w-3.5 mr-1.5" />Download
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Reset</Button>
        </div>
      </div>
    </ToolLayout>
  )
}
