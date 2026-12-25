import { useState, useRef } from 'react'

interface CsvFile { name: string; headers: string[]; rows: string[][] }

function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.trim().split('\n').map(l => l.split(',').map(c => c.trim().replace(/^"|"$/g, '')))
  return { headers: lines[0] ?? [], rows: lines.slice(1) }
}

export default function CsvMerger() {
  const [files, setFiles] = useState<CsvFile[]>([])
  const [mode, setMode] = useState<'vertical' | 'horizontal'>('vertical')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFiles(fileList: FileList | null) {
    if (!fileList) return
    Array.from(fileList).forEach(f => {
      const reader = new FileReader()
      reader.onload = e => {
        const { headers, rows } = parseCsv(e.target?.result as string)
        setFiles(prev => [...prev, { name: f.name, headers, rows }])
      }
      reader.readAsText(f)
    })
  }

  function remove(i: number) {
    setFiles(f => f.filter((_, idx) => idx !== i))
  }

  function getMerged(): string {
    if (files.length === 0) return ''
    if (mode === 'vertical') {
      const allHeaders = [...new Set(files.flatMap(f => f.headers))]
      const rows = files.flatMap(f =>
        f.rows.map(row => allHeaders.map(h => {
          const idx = f.headers.indexOf(h)
          return idx >= 0 ? row[idx] ?? '' : ''
        }))
      )
      return [allHeaders, ...rows].map(r => r.join(',')).join('\n')
    } else {
      const maxRows = Math.max(...files.map(f => f.rows.length))
      const headers = files.flatMap(f => f.headers)
      const rows = Array.from({ length: maxRows }, (_, i) =>
        files.flatMap(f => f.headers.map((_, hi) => f.rows[i]?.[hi] ?? ''))
      )
      return [headers, ...rows].map(r => r.join(',')).join('\n')
    }
  }

  function download() {
    const csv = getMerged()
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'merged.csv'
    a.click()
  }

  const merged = getMerged()
  const preview = merged.split('\n').slice(0, 6)

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      {/* Upload */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
        className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-primary transition-colors">
        <p className="text-sm text-muted-foreground">Drop CSV files here or <span className="text-primary font-medium">browse</span></p>
        <input ref={inputRef} type="file" accept=".csv" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border bg-card px-3 py-2">
              <div>
                <p className="text-sm font-medium">{f.name}</p>
                <p className="text-xs text-muted-foreground">{f.rows.length} rows · {f.headers.length} cols</p>
              </div>
              <button onClick={() => remove(i)} className="text-xs text-muted-foreground hover:text-destructive">✕</button>
            </div>
          ))}
        </div>
      )}

      {/* Mode */}
      {files.length > 1 && (
        <>
          <div className="flex gap-2">
            {(['vertical', 'horizontal'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {m === 'vertical' ? '↕ Stack rows (same columns)' : '↔ Join columns (same rows)'}
              </button>
            ))}
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Preview (first 5 rows)</p>
            <div className="overflow-x-auto rounded-xl border">
              <table className="text-xs w-full">
                {preview.map((row, i) => (
                  <tr key={i} className={i === 0 ? 'bg-muted font-semibold' : 'border-t'}>
                    {row.split(',').map((cell, j) => (
                      <td key={j} className="px-3 py-1.5 whitespace-nowrap">{cell}</td>
                    ))}
                  </tr>
                ))}
              </table>
            </div>
          </div>

          <button onClick={download}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold">
            ⬇ Download merged.csv ({merged.split('\n').length - 1} rows)
          </button>
        </>
      )}
    </div>
  )
}
