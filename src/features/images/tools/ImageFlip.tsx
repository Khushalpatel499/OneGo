import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { useProcessing } from '@/hooks/useProcessing'

type FlipMode = 'horizontal' | 'vertical' | 'both'

export default function ImageFlip() {
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<FlipMode>('horizontal')
  const [result, setResult] = useState<Blob | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) { error(err); return }
    setFile(files[0]); setResult(null); reset()
  }

  async function handleFlip() {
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
      const scaleX = mode === 'horizontal' || mode === 'both' ? -1 : 1
      const scaleY = mode === 'vertical' || mode === 'both' ? -1 : 1
      ctx.translate(scaleX === -1 ? canvas.width : 0, scaleY === -1 ? canvas.height : 0)
      ctx.scale(scaleX, scaleY)
      ctx.drawImage(img, 0, 0)
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), file.type, 0.92))
      setResult(blob); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Flip failed') }
  }

  function handleReset() { setFile(null); setResult(null); reset() }

  const modes: { value: FlipMode; label: string }[] = [
    { value: 'horizontal', label: 'Horizontal' },
    { value: 'vertical', label: 'Vertical' },
    { value: 'both', label: 'Both' },
  ]

  return (
    <ToolLayout toolId="image-flip" name="Image Flipper" description="Flip images horizontally or vertically." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP — up to 50 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Flip direction</label>
              <div className="flex gap-2">
                {modes.map(m => (
                  <button key={m.value} onClick={() => setMode(m.value)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${mode === m.value ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleFlip} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Flipping…' : 'Flip Image'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {result && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Flipped {mode}</p>
                <Button size="sm" onClick={() => downloadBlob(result, `flipped_${file.name}`)}>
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
