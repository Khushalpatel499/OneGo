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

export default function PdfPageExtractor() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [pages, setPages] = useState('')
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  async function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 100, acceptedTypes: ['application/pdf', '.pdf'] })
    if (err) { error(err); return }
    const buf = await readAsArrayBuffer(files[0])
    const pdf = await PDFDocument.load(buf)
    setPageCount(pdf.getPageCount())
    setFile(files[0]); setResult(null); reset()
  }

  async function handleExtract() {
    if (!file || !pages.trim()) return
    start()
    try {
      const buf = await readAsArrayBuffer(file)
      const src = await PDFDocument.load(buf)
      const indices: number[] = []
      for (const part of pages.split(',')) {
        const t = part.trim()
        if (t.includes('-')) {
          const [a, b] = t.split('-').map(Number)
          for (let i = a; i <= b; i++) if (i >= 1 && i <= pageCount) indices.push(i - 1)
        } else {
          const n = Number(t)
          if (n >= 1 && n <= pageCount) indices.push(n - 1)
        }
      }
      if (indices.length === 0) { error('No valid pages specified.'); return }
      const doc = await PDFDocument.create()
      const copied = await doc.copyPages(src, indices)
      copied.forEach(p => doc.addPage(p))
      const bytes = await doc.save()
      setResult(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }))
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Extraction failed') }
  }

  function handleReset() { setFile(null); setPageCount(0); setPages(''); setResult(null); reset() }

  return (
    <ToolLayout toolId="pdf-page-extractor" name="PDF Page Extractor" description="Extract specific pages from a PDF into a new file." category="pdf">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="application/pdf" files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 100 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <p className="text-sm text-muted-foreground">{pageCount} pages total</p>
            <div>
              <label className="text-sm font-medium mb-1 block">Pages to extract</label>
              <Input placeholder="e.g. 1, 3, 5-8, 10" value={pages} onChange={e => setPages(e.target.value)} />
              <p className="text-xs text-muted-foreground mt-1">Use commas and ranges: 1, 3-5, 7</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleExtract} disabled={state.status === 'processing' || !pages.trim()} className="flex-1">
                {state.status === 'processing' ? 'Extracting…' : 'Extract Pages'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Pages extracted successfully</p>
                <Button size="sm" onClick={() => downloadBlob(result, `extracted_${file.name}`)}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />Download
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
