import { useState } from 'react'
import Papa from 'papaparse'
import { Copy, Download, RotateCcw, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FileUpload } from '@/components/common/FileUpload'
import { downloadText } from '@/core/download-manager'
import { readAsText, validateFile } from '@/core/file-engine'

export default function CsvToJson() {
  const [file, setFile] = useState<File | null>(null)
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [hasHeader, setHasHeader] = useState(true)

  function convert(csv: string) {
    const result = Papa.parse(csv, { header: hasHeader, skipEmptyLines: true, dynamicTyping: true })
    if (result.errors.length > 0) {
      setError(result.errors[0].message)
      return
    }
    setOutput(JSON.stringify(result.data, null, 2))
    setError('')
  }

  async function handleFile(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 20, acceptedTypes: ['.csv', 'text/csv', 'text/plain'] })
    if (err) { setError(err); return }
    const text = await readAsText(files[0])
    setFile(files[0])
    setInput(text)
    convert(text)
  }

  function handleRemove() { setFile(null); setInput(''); setOutput(''); setError('') }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() { setInput(''); setOutput(''); setError('') }

  return (
    <ToolLayout toolId="csv-to-json" name="CSV to JSON" description="Convert CSV files or text to JSON format." category="data">
      <div className="space-y-4">
        <FileUpload onFiles={handleFile} accept=".csv,text/csv" files={file ? [file] : []} onRemove={handleRemove} hint="Upload a CSV file or paste below" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">CSV Input</label>
            <Textarea
              placeholder="name,age,city&#10;Alice,30,NYC&#10;Bob,25,LA"
              value={input}
              onChange={e => setInput(e.target.value)}
              className="min-h-[280px] text-xs"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">JSON Output</label>
            <Textarea readOnly value={output} placeholder="JSON appears here…" className="min-h-[280px] text-xs bg-muted/30" />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={hasHeader} onChange={e => setHasHeader(e.target.checked)} className="accent-primary" />
            First row is header
          </label>
          <Button onClick={() => convert(input)} disabled={!input.trim()}>Convert</Button>
          {output && (
            <>
              <Button variant="outline" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" onClick={() => downloadText(output, 'data.json', 'application/json')}>
                <Download className="h-3.5 w-3.5 mr-1.5" />Download JSON
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Reset</Button>
        </div>
      </div>
    </ToolLayout>
  )
}
