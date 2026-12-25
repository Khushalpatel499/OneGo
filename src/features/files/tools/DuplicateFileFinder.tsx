import { useState, useCallback } from 'react'
import { Upload, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileEntry { file: File; hash: string }

async function sha256(file: File): Promise<string> {
  const buf = await file.arrayBuffer()
  const hashBuf = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function DuplicateFileFinder() {
  const [entries, setEntries] = useState<FileEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  const onFiles = useCallback(async (files: File[]) => {
    setLoading(true)
    const results: FileEntry[] = []
    for (let i = 0; i < files.length; i++) {
      setProgress(Math.round((i / files.length) * 100))
      const hash = await sha256(files[i])
      results.push({ file: files[i], hash })
    }
    setEntries(prev => {
      const existing = new Set(prev.map(e => e.file.name + e.file.size))
      const newEntries = results.filter(r => !existing.has(r.file.name + r.file.size))
      return [...prev, ...newEntries]
    })
    setLoading(false); setProgress(0)
  }, [])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    onFiles(Array.from(e.dataTransfer.files))
  }

  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiles(Array.from(e.target.files ?? []))
    e.target.value = ''
  }

  const groups = entries.reduce<Record<string, FileEntry[]>>((acc, e) => {
    if (!acc[e.hash]) acc[e.hash] = []
    acc[e.hash].push(e)
    return acc
  }, {})

  const duplicateGroups = Object.values(groups).filter(g => g.length > 1)
  const uniqueCount = Object.values(groups).filter(g => g.length === 1).length
  const dupCount = duplicateGroups.reduce((a, g) => a + g.length - 1, 0)

  return (
    <div className="max-w-lg mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div onDrop={onDrop} onDragOver={e => e.preventDefault()}
        className="flex flex-col items-center justify-center h-32 rounded-xl border-2 border-dashed hover:bg-accent transition-colors cursor-pointer"
        onClick={() => document.getElementById('dup-input')?.click()}>
        <Upload className="h-6 w-6 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">Drop files or <span className="text-primary">browse</span> to scan for duplicates</p>
        <input id="dup-input" type="file" multiple className="hidden" onChange={onInput} />
      </div>

      {loading && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Hashing files… {progress}%</p>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {entries.length > 0 && (
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border bg-card p-3">
            <p className="text-xl font-bold">{entries.length}</p>
            <p className="text-xs text-muted-foreground">Total files</p>
          </div>
          <div className={cn('rounded-xl border p-3', dupCount > 0 ? 'bg-red-50 dark:bg-red-950/30 border-red-200/60 dark:border-red-800/30' : 'bg-card')}>
            <p className={cn('text-xl font-bold', dupCount > 0 ? 'text-red-600 dark:text-red-400' : '')}>{dupCount}</p>
            <p className="text-xs text-muted-foreground">Duplicates</p>
          </div>
          <div className="rounded-xl border bg-green-50 dark:bg-green-950/30 border-green-200/60 dark:border-green-800/30 p-3">
            <p className="text-xl font-bold text-green-600 dark:text-green-400">{uniqueCount}</p>
            <p className="text-xs text-muted-foreground">Unique</p>
          </div>
        </div>
      )}

      {duplicateGroups.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" /> Duplicate Groups
          </p>
          {duplicateGroups.map((group, gi) => (
            <div key={gi} className="rounded-xl border border-red-200/60 dark:border-red-800/30 bg-red-50/50 dark:bg-red-950/20 p-3 space-y-2">
              <p className="text-xs font-mono text-muted-foreground truncate">SHA-256: {group[0].hash.slice(0, 16)}…</p>
              {group.map((e, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className="flex-1 truncate font-medium">{e.file.name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{fmtSize(e.file.size)}</span>
                  {i > 0 && <span className="text-xs text-red-500 font-semibold shrink-0">DUPE</span>}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {entries.length > 0 && duplicateGroups.length === 0 && !loading && (
        <div className="flex items-center gap-2 rounded-xl border bg-green-50 dark:bg-green-950/30 border-green-200/60 dark:border-green-800/30 px-4 py-3 text-sm font-medium text-green-700 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4" /> No duplicates found!
        </div>
      )}

      {entries.length > 0 && (
        <button onClick={() => setEntries([])}
          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-destructive transition-colors">
          <Trash2 className="h-3.5 w-3.5" /> Clear all
        </button>
      )}
    </div>
  )
}
