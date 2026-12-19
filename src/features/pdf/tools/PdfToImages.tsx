import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'

interface PageResult { blob: Blob; url: string; name: string }

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<'png' | 'jpeg'>('png')
  const [results, setResults] = useState<PageResult[]>([])
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 50, acceptedTypes: ['application/pdf', '.pdf'] })
    if (err) { error(err); return }
    setFile(files[0]); setResults([]); reset()
  }

  async function handleConvert() {
    if (!file) return
    start()
    try {
      const buf = await readAsArrayBuffer(file)
      const pdfjsLib = await import('pdfjs-dist')
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString()
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise
      const pages: PageResult[] = []

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale: 2 })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width; canvas.height = viewport.height
        await page.render({ canvasContext: canvas.getContext('2d')! as unknown as CanvasRenderingContext2D, viewport, canvas }).promise
        const blob = await new Promise<Blob>((res, rej) =>
          canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), `image/${format}`, 0.92))
        pages.push({ blob, url: URL.createObjectURL(blob), name: `page_${i}.${format}` })
        setProgress(Math.round((i / pdf.numPages) * 100))
      }
      setResults(pages); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Conversion failed') }
  }

  function handleReset() {
    results.forEach(r => URL.revokeObjectURL(r.url))
    setFile(null); setResults([]); reset()
  }

  return (
    <ToolLayout toolId="pdf-to-images" name="PDF to Images" description="Convert PDF pages to PNG or JPEG images." category="pdf">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="application/pdf" files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 50 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Output format</label>
              <div className="flex gap-2">
                {(['png', 'jpeg'] as const).map(f => (
                  <button key={f} onClick={() => setFormat(f)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${format === f ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleConvert} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? `Converting… ${state.progress}%` : 'Convert to Images'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}><RotateCcw className="h-4 w-4" /></Button>
            </div>

            {state.status === 'processing' && <Progress value={state.progress} />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {results.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">{results.length} pages converted</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {results.map(r => (
                    <div key={r.name} className="rounded-lg border overflow-hidden">
                      <img src={r.url} alt={r.name} className="w-full object-cover aspect-[3/4]" />
                      <div className="p-2">
                        <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => downloadBlob(r.blob, r.name)}>
                          <Download className="h-3 w-3 mr-1" />{r.name}
                        </Button>
                      </div>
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
