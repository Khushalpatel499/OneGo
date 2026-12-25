import { useState, useEffect } from 'react'
import { Download, RotateCcw, PackageOpen } from 'lucide-react'
import JSZip from 'jszip'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { validateFile } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'

interface Result { blob: Blob; filename: string; w: number; h: number }

export default function ImageResizer() {
  const [files, setFiles] = useState<File[]>([])
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [lockAspect, setLockAspect] = useState(true)
  const [origSize, setOrigSize] = useState({ w: 0, h: 0 })
  const [results, setResults] = useState<Result[]>([])
  const { state, start, setProgress, done, error, reset } = useProcessing()

  useEffect(() => {
    if (!files[0]) return
    const img = new Image()
    const url = URL.createObjectURL(files[0])
    img.onload = () => {
      setOrigSize({ w: img.naturalWidth, h: img.naturalHeight })
      setWidth(String(img.naturalWidth))
      setHeight(String(img.naturalHeight))
      URL.revokeObjectURL(url)
    }
    img.src = url
  }, [files])

  function handleWidthChange(val: string) {
    setWidth(val)
    if (lockAspect && origSize.w && origSize.h) setHeight(String(Math.round((Number(val) / origSize.w) * origSize.h)))
  }
  function handleHeightChange(val: string) {
    setHeight(val)
    if (lockAspect && origSize.w && origSize.h) setWidth(String(Math.round((Number(val) / origSize.h) * origSize.w)))
  }

  function handleFiles(incoming: File[]) {
    const valid: File[] = []
    for (const f of incoming) {
      const err = validateFile(f, { maxSizeMB: 50, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
      if (err) { error(err); return }
      valid.push(f)
    }
    setFiles(prev => [...prev, ...valid]); setResults([]); reset()
  }

  async function handleResize() {
    if (!files.length || !width || !height) return
    start(); setResults([])
    const out: Result[] = []
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const img = new Image()
        const url = URL.createObjectURL(file)
        await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url })
        URL.revokeObjectURL(url)
        const w = Number(width), h = Number(height)
        const canvas = document.createElement('canvas')
        canvas.width = w; canvas.height = h
        canvas.getContext('2d')!.drawImage(img, 0, 0, w, h)
        const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error('Failed')), file.type, 0.92))
        out.push({ blob, filename: `resized_${file.name}`, w, h })
        setProgress(Math.round(((i + 1) / files.length) * 100))
      }
      setResults(out); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Resize failed') }
  }

  async function downloadAll() {
    if (results.length === 1) { downloadBlob(results[0].blob, results[0].filename); return }
    const zip = new JSZip()
    results.forEach(r => zip.file(r.filename, r.blob))
    const blob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(blob, 'resized_images.zip')
  }

  function handleReset() { setFiles([]); setResults([]); reset() }

  return (
    <ToolLayout toolId="image-resizer" name="Image Resizer" description="Resize images to exact dimensions while preserving quality." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" multiple files={files} onRemove={i => setFiles(f => f.filter((_, idx) => idx !== i))} hint="JPEG, PNG, WebP — up to 50 MB each · multiple files supported" />

        {files.length > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Width (px)</label><Input type="number" value={width} onChange={e => handleWidthChange(e.target.value)} min={1} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Height (px)</label><Input type="number" value={height} onChange={e => handleHeightChange(e.target.value)} min={1} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={lockAspect} onChange={e => setLockAspect(e.target.checked)} className="accent-primary" />
              Lock aspect ratio
            </label>
            {origSize.w > 0 && <p className="text-xs text-muted-foreground">Based on first image: {origSize.w} × {origSize.h} px</p>}
            <div className="flex gap-2">
              <Button onClick={handleResize} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Resizing…' : `Resize ${files.length} image${files.length > 1 ? 's' : ''}`}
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
                      <p className="text-muted-foreground text-xs mt-0.5">{r.w} × {r.h} px · {formatBytes(r.blob.size)}</p>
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
