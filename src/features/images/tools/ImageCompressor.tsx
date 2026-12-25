import { useState } from 'react'
import { Download, RotateCcw, PackageOpen } from 'lucide-react'
import JSZip from 'jszip'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'
import { runImageWorker } from '@/core/worker-manager'
import { formatBytes } from '@/lib/utils'

interface Result { blob: Blob; filename: string; originalSize: number }

export default function ImageCompressor() {
  const [files, setFiles] = useState<File[]>([])
  const [quality, setQuality] = useState(80)
  const [results, setResults] = useState<Result[]>([])
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(incoming: File[]) {
    const valid: File[] = []
    for (const f of incoming) {
      const err = validateFile(f, { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
      if (err) { error(err); return }
      valid.push(f)
    }
    setFiles(prev => [...prev, ...valid]); setResults([]); reset()
  }

  async function handleCompress() {
    if (!files.length) return
    start(); setResults([])
    const out: Result[] = []
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const buffer = await readAsArrayBuffer(file)
        const clone = buffer.slice(0)
        const { promise } = runImageWorker({ buffer: clone, mimeType: file.type, quality })
        const { buffer: outBuf, mimeType } = await promise
        const blob = new Blob([outBuf], { type: mimeType })
        const ext = mimeType === 'image/png' ? 'png' : 'jpg'
        out.push({ blob, filename: `compressed_${file.name.replace(/\.[^.]+$/, '')}.${ext}`, originalSize: file.size })
        setProgress(Math.round(((i + 1) / files.length) * 100))
      }
      setResults(out); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Compression failed') }
  }

  async function downloadAll() {
    if (results.length === 1) { downloadBlob(results[0].blob, results[0].filename); return }
    const zip = new JSZip()
    results.forEach(r => zip.file(r.filename, r.blob))
    const blob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(blob, 'compressed_images.zip')
  }

  function handleReset() { setFiles([]); setResults([]); reset() }

  return (
    <ToolLayout toolId="image-compressor" name="Image Compressor" description="Compress JPEG, PNG and WebP images directly in your browser." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" multiple files={files} onRemove={i => setFiles(f => f.filter((_, idx) => idx !== i))} hint="JPEG, PNG, WebP — up to 50 MB each · multiple files supported" />

        {files.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div>
              <label className="text-sm font-medium">Quality: {quality}%</label>
              <input type="range" min={10} max={100} value={quality} onChange={e => setQuality(Number(e.target.value))} className="w-full mt-2 accent-primary" />
              <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>Smaller file</span><span>Higher quality</span></div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCompress} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? `Compressing ${files.length} image${files.length > 1 ? 's' : ''}…` : `Compress ${files.length} image${files.length > 1 ? 's' : ''}`}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'processing' && <Progress value={state.progress} />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {results.length > 0 && (
              <div className="space-y-2">
                {results.map((r, i) => (
                  <div key={i} className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                    <div className="text-sm min-w-0">
                      <p className="font-medium text-green-600 dark:text-green-400 truncate">{r.filename}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{formatBytes(r.originalSize)} → {formatBytes(r.blob.size)} ({Math.round((1 - r.blob.size / r.originalSize) * 100)}% smaller)</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => downloadBlob(r.blob, r.filename)} className="shrink-0 ml-2"><Download className="h-3.5 w-3.5" /></Button>
                  </div>
                ))}
                {results.length > 1 && (
                  <Button onClick={downloadAll} className="w-full">
                    <PackageOpen className="h-4 w-4 mr-2" />Download all as ZIP
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
