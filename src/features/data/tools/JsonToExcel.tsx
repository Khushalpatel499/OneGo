import { useState } from 'react'
import * as XLSX from 'xlsx'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/core/download-manager'
import { useProcessing } from '@/hooks/useProcessing'

export default function JsonToExcel() {
  const [input, setInput] = useState('')
  const [filename, setFilename] = useState('output')
  const { state, start, done, error, reset } = useProcessing()

  function handleConvert() {
    reset(); start()
    try {
      const parsed = JSON.parse(input.trim())
      const rows = Array.isArray(parsed) ? parsed : [parsed]
      const ws = XLSX.utils.json_to_sheet(rows)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
      const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
      downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${filename || 'output'}.xlsx`)
      done()
    } catch (e) {
      error(e instanceof Error ? e.message : 'Invalid JSON')
    }
  }

  return (
    <ToolLayout toolId="json-to-excel" name="JSON to Excel" description="Convert a JSON array to a .xlsx spreadsheet. Runs entirely in your browser." category="data">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Filename (without extension)</label>
            <input value={filename} onChange={e => setFilename(e.target.value)}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="output" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">JSON array input</label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={12}
              placeholder={'[\n  { "name": "Alice", "age": 30 },\n  { "name": "Bob", "age": 25 }\n]'}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <Button onClick={handleConvert} disabled={!input.trim() || state.status === 'processing'} className="w-full">
            Download as .xlsx
          </Button>
          {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
          {state.status === 'done' && <p className="text-sm text-green-600 dark:text-green-400">✓ Downloaded successfully</p>}
        </div>
      </div>
    </ToolLayout>
  )
}
