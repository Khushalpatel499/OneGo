import { useState } from 'react'
import * as XLSX from 'xlsx'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { downloadBlob } from '@/core/download-manager'
import { useProcessing } from '@/hooks/useProcessing'

export default function ExcelToJson() {
  const [file, setFile] = useState<File | null>(null)
  const [sheets, setSheets] = useState<string[]>([])
  const [activeSheet, setActiveSheet] = useState('')
  const [output, setOutput] = useState('')
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  async function handleFile(files: File[]) {
    const f = files[0]; if (!f) return
    setFile(f); setOutput(''); reset()
    start()
    try {
      const buf = await f.arrayBuffer()
      const wb = XLSX.read(buf, { type: 'array' })
      setWorkbook(wb)
      setSheets(wb.SheetNames)
      setActiveSheet(wb.SheetNames[0])
      convertSheet(wb, wb.SheetNames[0])
    } catch { error('Failed to read file. Make sure it is a valid .xlsx or .csv file.') }
  }

  function convertSheet(wb: XLSX.WorkBook, sheetName: string) {
    const ws = wb.Sheets[sheetName]
    const json = XLSX.utils.sheet_to_json(ws, { defval: null })
    setOutput(JSON.stringify(json, null, 2))
    done()
  }

  function handleSheetChange(name: string) {
    setActiveSheet(name)
    if (workbook) convertSheet(workbook, name)
  }

  function handleDownload() {
    downloadBlob(new Blob([output], { type: 'application/json' }), `${activeSheet}.json`)
  }

  return (
    <ToolLayout toolId="excel-to-json" name="Excel to JSON" description="Convert .xlsx or .csv files to JSON. All processing happens in your browser." category="data">
      <div className="space-y-4">
        <FileUpload onFiles={handleFile} accept=".xlsx,.xls,.csv" files={file ? [file] : []}
          onRemove={() => { setFile(null); setSheets([]); setOutput(''); setWorkbook(null); reset() }}
          hint=".xlsx, .xls, .csv supported" />

        {sheets.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {sheets.map(s => (
              <button key={s} onClick={() => handleSheetChange(s)}
                className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${activeSheet === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                {s}
              </button>
            ))}
          </div>
        )}

        {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

        {output && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">JSON output ({JSON.parse(output).length} rows)</label>
              <div className="flex items-center gap-2">
                <CopyButton text={output} />
                <Button size="sm" variant="outline" onClick={handleDownload}>Download</Button>
              </div>
            </div>
            <textarea readOnly value={output} rows={14}
              className="w-full rounded-md border bg-muted/30 px-3 py-2 text-sm font-mono resize-y focus:outline-none" />
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
