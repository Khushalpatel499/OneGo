import { useState, useCallback } from 'react'
import { Upload, Download, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileItem { name: string; ext: string; newName: string }

type CaseMode = 'none' | 'lower' | 'upper' | 'title' | 'camel' | 'snake' | 'kebab'

function applyCase(s: string, mode: CaseMode) {
  switch (mode) {
    case 'lower': return s.toLowerCase()
    case 'upper': return s.toUpperCase()
    case 'title': return s.replace(/\b\w/g, c => c.toUpperCase())
    case 'camel': return s.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase())
    case 'snake': return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
    case 'kebab': return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    default: return s
  }
}

function buildNewName(base: string, opts: {
  find: string; replace: string; prefix: string; suffix: string
  caseMode: CaseMode; removeSpaces: boolean; removeSpecial: boolean
  counter: boolean; counterStart: number; counterPad: number; idx: number
}) {
  let s = base
  if (opts.find) s = s.split(opts.find).join(opts.replace)
  if (opts.removeSpecial) s = s.replace(/[^a-zA-Z0-9\s._-]/g, '')
  if (opts.removeSpaces) s = s.replace(/\s+/g, '_')
  s = applyCase(s, opts.caseMode)
  if (opts.prefix) s = opts.prefix + s
  if (opts.suffix) s = s + opts.suffix
  if (opts.counter) {
    const num = String(opts.counterStart + opts.idx).padStart(opts.counterPad, '0')
    s = `${num}_${s}`
  }
  return s
}

export default function BulkFileRenamer() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [find, setFind] = useState('')
  const [replace, setReplace] = useState('')
  const [prefix, setPrefix] = useState('')
  const [suffix, setSuffix] = useState('')
  const [caseMode, setCaseMode] = useState<CaseMode>('none')
  const [removeSpaces, setRemoveSpaces] = useState(false)
  const [removeSpecial, setRemoveSpecial] = useState(false)
  const [counter, setCounter] = useState(false)
  const [counterStart, setCounterStart] = useState(1)
  const [counterPad, setCounterPad] = useState(2)

  const onFiles = useCallback((picked: File[]) => {
    setFiles(picked.map(f => {
      const dotIdx = f.name.lastIndexOf('.')
      const ext = dotIdx > 0 ? f.name.slice(dotIdx) : ''
      const base = dotIdx > 0 ? f.name.slice(0, dotIdx) : f.name
      return { name: f.name, ext, newName: base }
    }))
  }, [])

  const onDrop = (e: React.DragEvent) => { e.preventDefault(); onFiles(Array.from(e.dataTransfer.files)) }
  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => { onFiles(Array.from(e.target.files ?? [])); e.target.value = '' }

  const previews = files.map((f, i) => ({
    original: f.name,
    renamed: buildNewName(f.newName, { find, replace, prefix, suffix, caseMode, removeSpaces, removeSpecial, counter, counterStart, counterPad, idx: i }) + f.ext,
  }))

  const download = () => {
    const lines = previews.map(p => `${p.original} → ${p.renamed}`).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([lines], { type: 'text/plain' }))
    a.download = 'rename-plan.txt'; a.click()
  }

  const CASES: { id: CaseMode; label: string }[] = [
    { id: 'none', label: 'Original' }, { id: 'lower', label: 'lowercase' },
    { id: 'upper', label: 'UPPERCASE' }, { id: 'title', label: 'Title Case' },
    { id: 'snake', label: 'snake_case' }, { id: 'kebab', label: 'kebab-case' },
  ]

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div onDrop={onDrop} onDragOver={e => e.preventDefault()}
        className="flex flex-col items-center justify-center h-28 rounded-xl border-2 border-dashed hover:bg-accent transition-colors cursor-pointer"
        onClick={() => document.getElementById('rename-input')?.click()}>
        <Upload className="h-6 w-6 text-muted-foreground mb-1" />
        <p className="text-sm text-muted-foreground">Drop files or <span className="text-primary">browse</span></p>
        <input id="rename-input" type="file" multiple className="hidden" onChange={onInput} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Find text</label>
          <input value={find} onChange={e => setFind(e.target.value)} placeholder="old text"
            className="w-full px-3 h-8 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Replace with</label>
          <input value={replace} onChange={e => setReplace(e.target.value)} placeholder="new text"
            className="w-full px-3 h-8 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Add prefix</label>
          <input value={prefix} onChange={e => setPrefix(e.target.value)} placeholder="prefix_"
            className="w-full px-3 h-8 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Add suffix</label>
          <input value={suffix} onChange={e => setSuffix(e.target.value)} placeholder="_v2"
            className="w-full px-3 h-8 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-muted-foreground">Case</label>
        <div className="flex flex-wrap gap-1.5">
          {CASES.map(c => (
            <button key={c.id} onClick={() => setCaseMode(c.id)}
              className={cn('px-2.5 py-1 rounded-full border text-xs font-medium transition-colors', caseMode === c.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        {[['Remove spaces', removeSpaces, setRemoveSpaces], ['Remove special chars', removeSpecial, setRemoveSpecial], ['Add counter', counter, setCounter]].map(([label, val, set]) => (
          <label key={label as string} className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={val as boolean} onChange={e => (set as (v: boolean) => void)(e.target.checked)} className="rounded" />
            {label as string}
          </label>
        ))}
      </div>

      {counter && (
        <div className="flex gap-3">
          <div className="space-y-1 flex-1">
            <label className="text-xs text-muted-foreground">Start at</label>
            <input type="number" min="0" value={counterStart} onChange={e => setCounterStart(+e.target.value)}
              className="w-full px-3 h-8 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1 flex-1">
            <label className="text-xs text-muted-foreground">Pad to digits</label>
            <input type="number" min="1" max="6" value={counterPad} onChange={e => setCounterPad(+e.target.value)}
              className="w-full px-3 h-8 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>
      )}

      {previews.length > 0 && (
        <div className="rounded-xl border bg-card divide-y max-h-64 overflow-y-auto scrollbar-thin">
          {previews.map((p, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-2 text-xs">
              <span className="flex-1 truncate text-muted-foreground">{p.original}</span>
              <span className="text-muted-foreground shrink-0">→</span>
              <span className={cn('flex-1 truncate font-medium', p.original !== p.renamed ? 'text-primary' : '')}>{p.renamed}</span>
            </div>
          ))}
        </div>
      )}

      {previews.length > 0 && (
        <div className="flex gap-2">
          <button onClick={() => setFiles([])} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border bg-card hover:bg-accent text-xs font-medium transition-colors">
            <RefreshCw className="h-3.5 w-3.5" /> Clear
          </button>
          <button onClick={download} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity">
            <Download className="h-3.5 w-3.5" /> Download rename plan
          </button>
        </div>
      )}
    </div>
  )
}
