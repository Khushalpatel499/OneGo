import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/core/download-manager'
import { useProcessing } from '@/hooks/useProcessing'
import { formatBytes } from '@/lib/utils'

// Strip EXIF by re-drawing through canvas — removes all metadata
async function stripExif(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file)
  const img = new Image()
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
  URL.revokeObjectURL(url)
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d')!
  // White background for JPEG transparency
  if (file.type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
  ctx.drawImage(img, 0, 0)
  return new Promise<Blob>((res, rej) =>
    canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.95)
  )
}

interface Result { blob: Blob; filename: string; originalSize: number }

export default function ExifStripper() {
  const [files, setFiles] = useState<File[]>([])
  const [results, setResults] = useState<Result[]>([])
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(incoming: File[]) {
    setFiles(prev => [...prev, ...incoming]); setResults([]); reset()
  }

  async function handleStrip() {
    if (!files.length) return
    start(); setResults([])
    const out: Result[] = []
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const blob = await stripExif(file)
        out.push({ blob, filename: `clean_${file.name}`, originalSize: file.size })
        setProgress(Math.round(((i + 1) / files.length) * 100))
      }
      setResults(out); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Failed to strip EXIF') }
  }

  return (
    <ToolLayout toolId="exif-stripper" name="EXIF Stripper" description="Remove all metadata (EXIF, GPS, camera info) from JPEG and PNG images. Nothing is uploaded." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" multiple
          files={files} onRemove={i => setFiles(f => f.filter((_, idx) => idx !== i))}
          hint="JPEG, PNG, WebP — metadata stripped via canvas redraw" />

        {files.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
              ⚠ Stripping re-encodes the image through canvas. JPEG quality is preserved at 95%.
            </div>
            <Button onClick={handleStrip} disabled={state.status === 'processing'} className="w-full">
              {state.status === 'processing' ? `Stripping ${files.length} image${files.length > 1 ? 's' : ''}…` : `Strip EXIF from ${files.length} image${files.length > 1 ? 's' : ''}`}
            </Button>
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {results.length > 0 && (
              <div className="space-y-2">
                {results.map((r, i) => (
                  <div key={i} className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                    <div className="text-sm min-w-0">
                      <p className="font-medium text-green-600 dark:text-green-400 truncate">{r.filename}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">
                        {formatBytes(r.originalSize)} → {formatBytes(r.blob.size)}
                        {r.blob.size < r.originalSize && ` (${Math.round((1 - r.blob.size / r.originalSize) * 100)}% smaller)`}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => downloadBlob(r.blob, r.filename)} className="shrink-0 ml-2">
                      Download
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
