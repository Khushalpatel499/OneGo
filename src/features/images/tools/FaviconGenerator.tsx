import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { useProcessing } from '@/hooks/useProcessing'

const SIZES = [16, 32, 48, 64, 128, 256]

interface FaviconResult { size: number; blob: Blob; url: string }

export default function FaviconGenerator() {
  const [file, setFile] = useState<File | null>(null)
  const [results, setResults] = useState<FaviconResult[]>([])
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 10, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'] })
    if (err) { error(err); return }
    setFile(files[0]); setResults([]); reset()
  }

  async function handleGenerate() {
    if (!file) return
    start()
    try {
      const img = new Image()
      const url = URL.createObjectURL(file)
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
      URL.revokeObjectURL(url)

      const generated: FaviconResult[] = []
      for (let i = 0; i < SIZES.length; i++) {
        const size = SIZES[i]
        const canvas = document.createElement('canvas')
        canvas.width = size; canvas.height = size
        canvas.getContext('2d')!.drawImage(img, 0, 0, size, size)
        const blob = await new Promise<Blob>((res, rej) =>
          canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), 'image/png'))
        generated.push({ size, blob, url: URL.createObjectURL(blob) })
        setProgress(Math.round(((i + 1) / SIZES.length) * 100))
      }
      setResults(generated); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Generation failed') }
  }

  function handleReset() {
    results.forEach(r => URL.revokeObjectURL(r.url))
    setFile(null); setResults([]); reset()
  }

  return (
    <ToolLayout toolId="favicon-generator" name="Favicon Generator" description="Generate favicon sizes (16, 32, 48, 64, 128, 256px) from any image." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/*" files={file ? [file] : []} onRemove={handleReset} hint="Any image — square images work best" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <p className="text-sm text-muted-foreground">Will generate: {SIZES.join(', ')}px PNG favicons</p>

            <div className="flex gap-2">
              <Button onClick={handleGenerate} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Generating…' : 'Generate Favicons'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {results.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">{results.length} favicons generated</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {results.map(r => (
                    <div key={r.size} className="flex flex-col items-center gap-2">
                      <div className="rounded-lg border bg-muted/50 p-2 flex items-center justify-center" style={{ width: 64, height: 64 }}>
                        <img src={r.url} alt={`${r.size}px`} style={{ width: r.size > 64 ? 48 : r.size, height: r.size > 64 ? 48 : r.size }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{r.size}px</span>
                      <Button size="sm" variant="outline" className="w-full text-xs h-7" onClick={() => downloadBlob(r.blob, `favicon-${r.size}.png`)}>
                        <Download className="h-3 w-3 mr-1" />Save
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
