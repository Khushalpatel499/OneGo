import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'
import { runImageWorker } from '@/core/worker-manager'
import { formatBytes } from '@/lib/utils'

export default function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null)
  const [quality, setQuality] = useState(80)
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) { error(err); return }
    setFile(files[0]); setResult(null); reset()
  }

  async function handleCompress() {
    if (!file) return
    start()
    try {
      const buffer = await readAsArrayBuffer(file)
      // Clone buffer before transferring — readAsArrayBuffer returns the original
      const clone = buffer.slice(0)
      const { promise } = runImageWorker({ buffer: clone, mimeType: file.type, quality })
      const { buffer: outBuf, mimeType } = await promise
      const blob = new Blob([outBuf], { type: mimeType })
      const ext = mimeType === 'image/png' ? 'png' : 'jpg'
      setResult({ blob, filename: `compressed_${file.name.replace(/\.[^.]+$/, '')}.${ext}` })
      done()
    } catch (e) {
      error(e instanceof Error ? e.message : 'Compression failed')
    }
  }

  function handleReset() { setFile(null); setResult(null); reset() }

  return (
    <ToolLayout toolId="image-compressor" name="Image Compressor" description="Compress JPEG, PNG and WebP images directly in your browser." category="images">
      <div className="space-y-4">
        <FileUpload
          onFiles={handleFiles}
          accept="image/jpeg,image/png,image/webp"
          files={file ? [file] : []}
          onRemove={handleReset}
          hint="JPEG, PNG, WebP — up to 50 MB"
        />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div>
              <label className="text-sm font-medium">Quality: {quality}%</label>
              <input
                type="range" min={10} max={100} value={quality}
                onChange={e => setQuality(Number(e.target.value))}
                className="w-full mt-2 accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Smaller file</span><span>Higher quality</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCompress} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Compressing…' : 'Compress Image'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'processing' && <Progress value={50} className="animate-pulse" />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <div className="text-sm">
                  <p className="font-medium text-green-600 dark:text-green-400">Compressed successfully</p>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    {formatBytes(file.size)} → {formatBytes(result.blob.size)}
                    {' '}({Math.round((1 - result.blob.size / file.size) * 100)}% smaller)
                  </p>
                </div>
                <Button size="sm" onClick={() => downloadBlob(result.blob, result.filename)}>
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
