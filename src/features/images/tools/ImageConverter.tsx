import { useState } from 'react'
import { Download, RotateCcw, PackageOpen } from 'lucide-react'
import JSZip from 'jszip'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'

const FORMATS = [
  { label: 'JPEG', mime: 'image/jpeg', ext: 'jpg' },
  { label: 'PNG', mime: 'image/png', ext: 'png' },
  { label: 'WebP', mime: 'image/webp', ext: 'webp' },
]

interface Result { blob: Blob; filename: string }

export default function ImageConverter() {
  const [files, setFiles] = useState<File[]>([])
  const [targetFormat, setTargetFormat] = useState(FORMATS[0])
  const [results, setResults] = useState<Result[]>([])
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(incoming: File[]) {
    const valid: File[] = []
    for (const f of incoming) {
      const err = validateFile(f, { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/gif'] })
      if (err) { error(err); return }
      valid.push(f)
    }
    setFiles(prev => [...prev, ...valid]); setResults([]); reset()
  }

  async function handleConvert() {
    if (!files.length) return
    start(); setResults([])
    const out: Result[] = []
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const img = new Image()
        const url = URL.createObjectURL(file)
        await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
        URL.revokeObjectURL(url)
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight
        const ctx = canvas.getContext('2d')!
        if (targetFormat.mime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
        ctx.drawImage(img, 0, 0)
        const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), targetFormat.mime, 0.92))
        const baseName = file.name.replace(/\.[^.]+$/, '')
        out.push({ blob, filename: `${baseName}.${targetFormat.ext}` })
        setProgress(Math.round(((i + 1) / files.length) * 100))
      }
      setResults(out); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Conversion failed') }
  }

  async function downloadAll() {
    if (results.length === 1) { downloadBlob(results[0].blob, results[0].filename); return }
    const zip = new JSZip()
    results.forEach(r => zip.file(r.filename, r.blob))
    const blob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(blob, 'converted_images.zip')
  }

  function handleReset() { setFiles([]); setResults([]); reset() }

  return (
    <ToolLayout toolId="image-converter" name="Image Converter" description="Convert images between JPEG, PNG, WebP and BMP formats." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/*" multiple files={files} onRemove={i => setFiles(f => f.filter((_, idx) => idx !== i))} hint="JPEG, PNG, WebP, BMP, GIF — multiple files supported" />

        {files.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Convert to</label>
              <div className="flex gap-2">
                {FORMATS.map(fmt => (
                  <button key={fmt.ext} onClick={() => setTargetFormat(fmt)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${targetFormat.ext === fmt.ext ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleConvert} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Converting…' : `Convert ${files.length} image${files.length > 1 ? 's' : ''} to ${targetFormat.label}`}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
            {results.length > 0 && (
              <div className="space-y-2">
                {results.map((r, i) => (
                  <div key={i} className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                    <div className="text-sm min-w-0">
                      <p className="font-medium text-green-600 dark:text-green-400 truncate">{r.filename}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{formatBytes(r.blob.size)}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => downloadBlob(r.blob, r.filename)} className="shrink-0 ml-2"><Download className="h-3.5 w-3.5" /></Button>
                  </div>
                ))}
                {results.length > 1 && (
                  <Button onClick={downloadAll} className="w-full"><PackageOpen className="h-4 w-4 mr-2" />Download all as ZIP</Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
