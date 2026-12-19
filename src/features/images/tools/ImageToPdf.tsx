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

export default function ImageToPdf() {
  const [files, setFiles] = useState<File[]>([])
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(incoming: File[]) {
    const valid: File[] = []
    for (const f of incoming) {
      const err = validateFile(f, { maxSizeMB: 20, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
      if (err) { error(err); return }
      valid.push(f)
    }
    setFiles(prev => [...prev, ...valid]); setResult(null); reset()
  }

  function removeFile(i: number) {
    setFiles(prev => prev.filter((_, idx) => idx !== i))
  }

  async function toJpegBuffer(file: File): Promise<ArrayBuffer> {
    const url = URL.createObjectURL(file)
    const img = new Image()
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
    URL.revokeObjectURL(url)
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0)
    const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), 'image/jpeg', 0.92))
    return blob.arrayBuffer()
  }

  async function handleConvert() {
    if (files.length === 0) return
    start()
    try {
      const pdf = await PDFDocument.create()
      for (let i = 0; i < files.length; i++) {
        const mime = files[i].type
        let img
        if (mime === 'image/png') {
          const buf = await readAsArrayBuffer(files[i])
          img = await pdf.embedPng(buf)
        } else {
          // JPEG and WebP both go through canvas→JPEG (pdf-lib doesn't support WebP)
          const buf = await toJpegBuffer(files[i])
          img = await pdf.embedJpg(buf)
        }
        const page = pdf.addPage([img.width, img.height])
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height })
        setProgress(Math.round(((i + 1) / files.length) * 100))
      }
      const bytes = await pdf.save()
      setResult(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }))
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Conversion failed') }
  }

  function handleReset() { setFiles([]); setResult(null); reset() }

  return (
    <ToolLayout toolId="image-to-pdf" name="Image to PDF" description="Convert one or multiple images into a single PDF document." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" multiple files={files} onRemove={removeFile} hint="JPEG, PNG, WebP — add multiple images" />

        {files.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div className="flex gap-2">
              <Button onClick={handleConvert} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Converting…' : `Convert ${files.length} image${files.length > 1 ? 's' : ''} to PDF`}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'processing' && <Progress value={state.progress} />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">PDF created with {files.length} page{files.length > 1 ? 's' : ''}</p>
                <Button size="sm" onClick={() => downloadBlob(result, 'images.pdf')}>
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
