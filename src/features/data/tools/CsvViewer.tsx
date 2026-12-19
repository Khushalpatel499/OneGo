import { useState } from 'react'
import Papa from 'papaparse'
import { ChevronUp, ChevronDown, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FileUpload } from '@/components/common/FileUpload'
import { readAsText, validateFile } from '@/core/file-engine'

type SortDir = 'asc' | 'desc'

export default function CsvViewer() {
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<string[][]>([])
  const [sortCol, setSortCol] = useState<number | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [error, setError] = useState('')
  const [pasteInput, setPasteInput] = useState('')

  function parseCsv(text: string) {
    const result = Papa.parse<string[]>(text, { skipEmptyLines: true })
    if (result.errors.length > 0) { setError(result.errors[0].message); return }
    const [head, ...data] = result.data
    setHeaders(head)
    setRows(data)
    setError('')
    setSortCol(null)
  }

  async function handleFile(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 20, acceptedTypes: ['.csv', 'text/csv', 'text/plain'] })
    if (err) { setError(err); return }
    parseCsv(await readAsText(files[0]))
  }

  function handleSort(col: number) {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  function reset() { setHeaders([]); setRows([]); setError(''); setPasteInput(''); setSortCol(null) }

  const sorted = sortCol === null ? rows : [...rows].sort((a, b) => {
    const av = a[sortCol] ?? '', bv = b[sortCol] ?? ''
    const n = Number(av) - Number(bv)
    const cmp = isNaN(n) ? av.localeCompare(bv) : n
    return sortDir === 'asc' ? cmp : -cmp
  })

  return (
    <ToolLayout toolId="csv-viewer" name="CSV Viewer" description="View and explore CSV files in a sortable table." category="data">
      <div className="space-y-4">
        <FileUpload onFiles={handleFile} accept=".csv,text/csv" hint="Upload a CSV file or paste below" />

        {rows.length === 0 && (
          <div className="space-y-2">
            <Textarea
              placeholder="Or paste CSV here…"
              value={pasteInput}
              onChange={e => setPasteInput(e.target.value)}
              className="min-h-[120px] text-xs"
            />
            <Button onClick={() => parseCsv(pasteInput)} disabled={!pasteInput.trim()}>Load CSV</Button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {rows.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{rows.length} rows · {headers.length} columns</p>
              <Button variant="ghost" size="sm" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Clear</Button>
            </div>
            <div className="overflow-auto rounded-xl border max-h-[480px]">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-muted">
                  <tr>
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        className="px-3 py-2 text-left font-medium cursor-pointer hover:bg-accent transition-colors whitespace-nowrap"
                        onClick={() => handleSort(i)}
                      >
                        <span className="flex items-center gap-1">
                          {h}
                          {sortCol === i
                            ? sortDir === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                            : <ChevronUp className="h-3 w-3 opacity-20" />}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.slice(0, 500).map((row, ri) => (
                    <tr key={ri} className="border-t hover:bg-muted/50 transition-colors">
                      {headers.map((_, ci) => (
                        <td key={ci} className="px-3 py-2 max-w-[200px] truncate">{row[ci] ?? ''}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {sorted.length > 500 && (
                <p className="px-3 py-2 text-xs text-muted-foreground border-t">Showing first 500 rows of {sorted.length}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
