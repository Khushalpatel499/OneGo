import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { PDFDocument, degrees } from 'pdf-lib'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'

const ROTATIONS = [90, 180, 270]

export default function PdfRotator() {
  const [file, setFile] = useState<File | null>(null)
  const [rotation, setRotation] = useState(90)
  const [pageCount, setPageCount] = useState(0)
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

  async function handleRotate() {
    if (!file) return
    start()
    try {
      const buf = await readAsArrayBuffer(file)
      const pdf = await PDFDocument.load(buf)
      pdf.getPages().forEach(page => {
        const current = page.getRotation().angle
        page.setRotation(degrees((current + rotation) % 360))
      })
      const bytes = await pdf.save()
      setResult(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }))
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Rotation failed') }
  }

  function handleReset() { setFile(null); setPageCount(0); setResult(null); reset() }

  return (
    <ToolLayout toolId="pdf-rotator" name="PDF Rotator" description="Rotate pages in a PDF document by 90, 180 or 270 degrees." category="pdf">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="application/pdf" files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 100 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            {pageCount > 0 && <p className="text-sm text-muted-foreground">{pageCount} pages — all pages will be rotated</p>}

            <div>
              <label className="text-sm font-medium mb-2 block">Rotation angle</label>
              <div className="flex gap-2">
                {ROTATIONS.map(r => (
                  <button
                    key={r}
                    onClick={() => setRotation(r)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${rotation === r ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
                  >
                    {r}°
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleRotate} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Rotating…' : `Rotate ${rotation}°`}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Rotated {rotation}° successfully</p>
                <Button size="sm" onClick={() => downloadBlob(result, `rotated_${file.name}`)}>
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
