import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { PDFDocument } from 'pdf-lib'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'

export default function PdfMerger() {
  const [files, setFiles] = useState<File[]>([])
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(incoming: File[]) {
    const valid: File[] = []
    for (const f of incoming) {
      const err = validateFile(f, { maxSizeMB: 100, acceptedTypes: ['application/pdf', '.pdf'] })
      if (err) { error(err); return }
      valid.push(f)
    }
    setFiles(prev => [...prev, ...valid]); setResult(null); reset()
  }

  async function handleMerge() {
    if (files.length < 2) { error('Add at least 2 PDF files to merge.'); return }
    start()
    try {
      const merged = await PDFDocument.create()
      for (let i = 0; i < files.length; i++) {
        const buf = await readAsArrayBuffer(files[i])
        const pdf = await PDFDocument.load(buf)
        const pages = await merged.copyPages(pdf, pdf.getPageIndices())
        pages.forEach(p => merged.addPage(p))
        setProgress(Math.round(((i + 1) / files.length) * 90))
      }
      const bytes = await merged.save()
      setResult(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }))
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Merge failed') }
  }

  function handleReset() { setFiles([]); setResult(null); reset() }

  return (
    <ToolLayout toolId="pdf-merger" name="PDF Merger" description="Merge multiple PDF files into one document." category="pdf">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="application/pdf" multiple files={files} onRemove={i => setFiles(f => f.filter((_, idx) => idx !== i))} hint="Add 2 or more PDF files — drag to reorder" />

        {files.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              {files.length} file{files.length > 1 ? 's' : ''} · {formatBytes(files.reduce((s, f) => s + f.size, 0))} total
            </p>

            <div className="flex gap-2">
              <Button onClick={handleMerge} disabled={state.status === 'processing' || files.length < 2} className="flex-1">
                {state.status === 'processing' ? 'Merging…' : 'Merge PDFs'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'processing' && <Progress value={state.progress} />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <div className="text-sm">
                  <p className="font-medium text-green-600 dark:text-green-400">Merged successfully</p>
                  <p className="text-muted-foreground text-xs mt-0.5">{formatBytes(result.size)}</p>
                </div>
                <Button size="sm" onClick={() => downloadBlob(result, 'merged.pdf')}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />Download PDF
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
