import { useState } from 'react'
import { dump } from 'js-yaml'
import { Copy, Download, RotateCcw, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { downloadText } from '@/core/download-manager'

const SAMPLE = `[{"name":"Alice","age":30},{"name":"Bob","age":25}]`

export default function JsonToYaml() {
  const [input, setInput] = useState(SAMPLE)
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function convert() {
    try {
      const parsed = JSON.parse(input)
      setOutput(dump(parsed, { indent: 2 }))
      setError('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Invalid JSON'); setOutput('') }
  }

  function copy() { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  function reset() { setInput(''); setOutput(''); setError('') }

  return (
    <ToolLayout toolId="json-to-yaml" name="JSON to YAML" description="Convert JSON data to YAML format." category="data">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">JSON Input</label>
            <Textarea value={input} onChange={e => setInput(e.target.value)} className="min-h-[280px] text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">YAML Output</label>
            <Textarea readOnly value={output} placeholder="YAML appears here…" className="min-h-[280px] text-xs bg-muted/30" />
          </div>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={convert} disabled={!input.trim()}>Convert</Button>
          {output && (
            <>
              <Button variant="outline" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" onClick={() => downloadText(output, 'data.yaml', 'application/yaml')}>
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
