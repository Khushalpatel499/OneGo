import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { PDFDocument } from 'pdf-lib'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'

function parsePageRanges(input: string, total: number): number[][] {
  const ranges: number[][] = []
  for (const part of input.split(',')) {
    const trimmed = part.trim()
    if (trimmed.includes('-')) {
      const [a, b] = trimmed.split('-').map(Number)
      if (!isNaN(a) && !isNaN(b) && a >= 1 && b <= total && a <= b) {
        ranges.push(Array.from({ length: b - a + 1 }, (_, i) => a + i - 1))
      }
    } else {
      const n = Number(trimmed)
      if (!isNaN(n) && n >= 1 && n <= total) ranges.push([n - 1])
    }
  }
  return ranges
}

export default function PdfSplitter() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [rangeInput, setRangeInput] = useState('')
  const [results, setResults] = useState<{ blob: Blob; name: string }[]>([])
  const { state, start, done, error, reset } = useProcessing()

  async function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 100, acceptedTypes: ['application/pdf', '.pdf'] })
    if (err) { error(err); return }
    const buf = await readAsArrayBuffer(files[0])
    const pdf = await PDFDocument.load(buf)
    setPageCount(pdf.getPageCount())
    setFile(files[0]); setResults([]); reset()
  }

  async function handleSplit() {
    if (!file) return
    start()
    try {
      const buf = await readAsArrayBuffer(file)
      const src = await PDFDocument.load(buf)
      const ranges = rangeInput.trim()
        ? parsePageRanges(rangeInput, pageCount)
        : src.getPageIndices().map(i => [i])

      if (ranges.length === 0) { error('No valid page ranges specified.'); return }

      const blobs: { blob: Blob; name: string }[] = []
      for (let i = 0; i < ranges.length; i++) {
        const doc = await PDFDocument.create()
        const pages = await doc.copyPages(src, ranges[i])
        pages.forEach(p => doc.addPage(p))
        const bytes = await doc.save()
        blobs.push({ blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }), name: `split_part${i + 1}.pdf` })
      }
      setResults(blobs); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Split failed') }
  }

  function handleReset() { setFile(null); setPageCount(0); setResults([]); reset() }

  return (
    <ToolLayout toolId="pdf-splitter" name="PDF Splitter" description="Split a PDF into individual pages or page ranges." category="pdf">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="application/pdf" files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 100 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <p className="text-sm text-muted-foreground">{pageCount} pages detected</p>

            <div>
              <label className="text-sm font-medium mb-1 block">Page ranges (optional)</label>
              <Input
                placeholder="e.g. 1-3, 5, 7-9 — leave empty to split every page"
                value={rangeInput}
                onChange={e => setRangeInput(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">Leave empty to extract each page as a separate PDF.</p>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSplit} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Splitting…' : 'Split PDF'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {results.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">{results.length} file{results.length > 1 ? 's' : ''} created</p>
                {results.map(r => (
                  <div key={r.name} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                    <span className="text-sm">{r.name}</span>
                    <Button size="sm" variant="outline" onClick={() => downloadBlob(r.blob, r.name)}>
                      <Download className="h-3.5 w-3.5 mr-1.5" />Download
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
