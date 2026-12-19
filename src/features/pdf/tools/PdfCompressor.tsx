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

export default function PdfCompressor() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 100, acceptedTypes: ['application/pdf', '.pdf'] })
    if (err) { error(err); return }
    setFile(files[0]); setResult(null); reset()
  }

  async function handleCompress() {
    if (!file) return
    start(); setProgress(20)
    try {
      const buf = await readAsArrayBuffer(file)
      setProgress(50)
      // pdf-lib re-serializes the PDF which removes redundant data
      const pdf = await PDFDocument.load(buf, { ignoreEncryption: true })
      setProgress(80)
      const bytes = await pdf.save({ useObjectStreams: true })
      setProgress(100)
      setResult(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }))
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Compression failed') }
  }

  function handleReset() { setFile(null); setResult(null); reset() }

  return (
    <ToolLayout toolId="pdf-compressor" name="PDF Compressor" description="Reduce PDF file size by optimizing embedded resources." category="pdf">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="application/pdf" files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 100 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <p className="text-xs text-muted-foreground">
              Note: Browser-based compression re-serializes the PDF structure. Results vary by file.
            </p>

            <div className="flex gap-2">
              <Button onClick={handleCompress} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Compressing…' : 'Compress PDF'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'processing' && <Progress value={state.progress} />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <div className="text-sm">
                  <p className="font-medium text-green-600 dark:text-green-400">Compressed</p>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    {formatBytes(file.size)} → {formatBytes(result.size)}
                    {result.size < file.size && ` (${Math.round((1 - result.size / file.size) * 100)}% smaller)`}
                  </p>
                </div>
                <Button size="sm" onClick={() => downloadBlob(result, `compressed_${file.name}`)}>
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
