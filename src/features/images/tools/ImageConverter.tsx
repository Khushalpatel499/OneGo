import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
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

export default function ImageConverter() {
  const [file, setFile] = useState<File | null>(null)
  const [targetFormat, setTargetFormat] = useState(FORMATS[0])
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/gif'] })
    if (err) { error(err); return }
    setFile(files[0]); setResult(null); reset()
  }

  async function handleConvert() {
    if (!file) return
    start()
    try {
      const img = new Image()
      const url = URL.createObjectURL(file)
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      if (targetFormat.mime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
      ctx.drawImage(img, 0, 0)
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('Conversion failed')), targetFormat.mime, 0.92))
      setResult(blob); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Conversion failed') }
  }

  function handleReset() { setFile(null); setResult(null); reset() }

  const baseName = file?.name.replace(/\.[^.]+$/, '') ?? 'image'

  return (
    <ToolLayout toolId="image-converter" name="Image Converter" description="Convert images between JPEG, PNG, WebP and BMP formats." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/*" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP, BMP, GIF — up to 50 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Convert to</label>
              <div className="flex gap-2">
                {FORMATS.map(fmt => (
                  <button
                    key={fmt.ext}
                    onClick={() => setTargetFormat(fmt)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${targetFormat.ext === fmt.ext ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleConvert} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Converting…' : `Convert to ${targetFormat.label}`}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <div className="text-sm">
                  <p className="font-medium text-green-600 dark:text-green-400">Converted to {targetFormat.label}</p>
                  <p className="text-muted-foreground text-xs mt-0.5">{formatBytes(result.size)}</p>
                </div>
                <Button size="sm" onClick={() => downloadBlob(result, `${baseName}.${targetFormat.ext}`)}>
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
