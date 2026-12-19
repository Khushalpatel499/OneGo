import { useState } from 'react'
import Papa from 'papaparse'
import { Copy, Download, RotateCcw, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { downloadText } from '@/core/download-manager'

export default function JsonToCsv() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function convert() {
    try {
      const parsed = JSON.parse(input)
      const arr = Array.isArray(parsed) ? parsed : [parsed]
      const csv = Papa.unparse(arr)
      setOutput(csv)
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
      setOutput('')
    }
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() { setInput(''); setOutput(''); setError('') }

  return (
    <ToolLayout toolId="json-to-csv" name="JSON to CSV" description="Convert JSON arrays to CSV format." category="data">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">JSON Input</label>
            <Textarea
              placeholder='[{"name":"Alice","age":30},{"name":"Bob","age":25}]'
              value={input}
              onChange={e => setInput(e.target.value)}
              className="min-h-[280px] text-xs"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">CSV Output</label>
            <Textarea readOnly value={output} placeholder="CSV appears here…" className="min-h-[280px] text-xs bg-muted/30" />
          </div>
        </div>

        {error && <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">{error}</div>}

        <div className="flex flex-wrap gap-2">
          <Button onClick={convert} disabled={!input.trim()}>Convert</Button>
          {output && (
            <>
              <Button variant="outline" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" onClick={() => downloadText(output, 'data.csv', 'text/csv')}>
                <Download className="h-3.5 w-3.5 mr-1.5" />Download CSV
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Reset</Button>
        </div>
      </div>
    </ToolLayout>
  )
}
