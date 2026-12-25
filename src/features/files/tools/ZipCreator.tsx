import { useState, useCallback } from 'react'
import { Archive, Upload, X, Download, FolderArchive } from 'lucide-react'
import JSZip from 'jszip'

interface ZipFile {
  name: string
  size: number
  file: File
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function ZipCreator() {
  const [files, setFiles] = useState<ZipFile[]>([])
  const [zipName, setZipName] = useState('archive')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const dropped = Array.from(e.dataTransfer.files)
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.name))
      const newFiles = dropped.filter(f => !existing.has(f.name)).map(f => ({ name: f.name, size: f.size, file: f }))
      return [...prev, ...newFiles]
    })
  }, [])

  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.name))
      const newFiles = picked.filter(f => !existing.has(f.name)).map(f => ({ name: f.name, size: f.size, file: f }))
      return [...prev, ...newFiles]
    })
    e.target.value = ''
  }

  const remove = (name: string) => setFiles(f => f.filter(x => x.name !== name))

  const createZip = async () => {
    if (files.length === 0) return
    setLoading(true)
    setProgress(0)
    const zip = new JSZip()
    files.forEach(f => zip.file(f.name, f.file))
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } },
      meta => setProgress(Math.round(meta.percent)))
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${zipName || 'archive'}.zip`
    a.click()
    URL.revokeObjectURL(url)
    setLoading(false)
    setProgress(0)
  }

  const totalSize = files.reduce((a, f) => a + f.size, 0)

  return (
    <div className="max-w-lg mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div
        onDrop={onDrop} onDragOver={e => e.preventDefault()}
        className="flex flex-col items-center justify-center h-36 rounded-xl border-2 border-dashed hover:bg-accent transition-colors cursor-pointer"
        onClick={() => document.getElementById('zip-input')?.click()}
      >
        <FolderArchive className="h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">Drop files here or <span className="text-primary">browse</span></p>
        <p className="text-xs text-muted-foreground mt-1">Any file type, any size</p>
        <input id="zip-input" type="file" multiple className="hidden" onChange={onInput} />
      </div>

      {files.length > 0 && (
        <div className="rounded-xl border bg-card divide-y max-h-56 overflow-y-auto scrollbar-thin">
          {files.map(f => (
            <div key={f.name} className="flex items-center gap-3 px-3 py-2">
              <Archive className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="flex-1 text-sm truncate">{f.name}</span>
              <span className="text-xs text-muted-foreground shrink-0">{fmtSize(f.size)}</span>
              <button onClick={() => remove(f.name)} className="text-muted-foreground hover:text-destructive transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <input value={zipName} onChange={e => setZipName(e.target.value)}
              className="w-full px-3 pr-10 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">.zip</span>
          </div>
          <button onClick={createZip} disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-opacity whitespace-nowrap">
            {loading ? (
              <><span className="text-xs">{progress}%</span> Zipping…</>
            ) : (
              <><Download className="h-4 w-4" /> Create ZIP ({files.length} files, {fmtSize(totalSize)})</>
            )}
          </button>
        </div>
      )}

      {loading && (
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-200" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  )
}
