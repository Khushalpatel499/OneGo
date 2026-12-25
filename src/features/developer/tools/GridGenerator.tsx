import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

type JI = 'start' | 'end' | 'center' | 'stretch'
type AI = 'start' | 'end' | 'center' | 'stretch'

export default function GridGenerator() {
  const [cols, setCols] = useState(3)
  const [rows, setRows] = useState(2)
  const [colSize, setColSize] = useState('1fr')
  const [rowSize, setRowSize] = useState('100px')
  const [gap, setGap] = useState(8)
  const [ji, setJi] = useState<JI>('stretch')
  const [ai, setAi] = useState<AI>('stretch')
  const [copied, setCopied] = useState(false)

  const templateCols = Array(cols).fill(colSize).join(' ')
  const templateRows = Array(rows).fill(rowSize).join(' ')

  const css = `.container {\n  display: grid;\n  grid-template-columns: ${templateCols};\n  grid-template-rows: ${templateRows};\n  gap: ${gap}px;\n  justify-items: ${ji};\n  align-items: ${ai};\n}`

  function copy() {
    navigator.clipboard.writeText(css)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid grid-cols-2 gap-4">
        <NumInput label="Columns" value={cols} onChange={setCols} min={1} max={8} />
        <NumInput label="Rows" value={rows} onChange={setRows} min={1} max={6} />
        <div className="space-y-1">
          <label className="text-xs font-mono text-muted-foreground">column size</label>
          <select value={colSize} onChange={e => setColSize(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {['1fr','2fr','auto','100px','150px','200px','minmax(100px,1fr)'].map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-mono text-muted-foreground">row size</label>
          <select value={rowSize} onChange={e => setRowSize(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {['auto','80px','100px','120px','150px','200px','1fr'].map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <Select label="justify-items" value={ji} onChange={v => setJi(v as JI)}
          options={['start','end','center','stretch']} />
        <Select label="align-items" value={ai} onChange={v => setAi(v as AI)}
          options={['start','end','center','stretch']} />
      </div>

      <div className="space-y-1">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Gap</label>
          <span className="text-sm font-bold text-primary">{gap}px</span>
        </div>
        <input type="range" min={0} max={32} value={gap} onChange={e => setGap(+e.target.value)}
          className="w-full accent-primary" />
      </div>

      {/* Preview */}
      <div className="rounded-xl border bg-muted/30 p-3">
        <p className="text-xs text-muted-foreground mb-2">Preview</p>
        <div className="rounded-lg border-2 border-dashed border-primary/30 p-3"
          style={{ display: 'grid', gridTemplateColumns: templateCols, gridTemplateRows: templateRows, gap, justifyItems: ji, alignItems: ai }}>
          {Array.from({ length: cols * rows }, (_, i) => (
            <div key={i} className="rounded-lg bg-primary/80 text-primary-foreground text-xs font-bold flex items-center justify-center"
              style={{ minHeight: 36 }}>
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      <div className="relative">
        <pre className="rounded-xl border bg-card p-4 text-sm font-mono overflow-x-auto">{css}</pre>
        <button onClick={copy}
          className="absolute top-3 right-3 p-1.5 rounded-lg border bg-background hover:bg-accent transition-colors">
          {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
        </button>
      </div>
    </div>
  )
}

function NumInput({ label, value, onChange, min, max }: { label: string; value: number; onChange: (n: number) => void; min: number; max: number }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-mono text-muted-foreground">{label}</label>
      <div className="flex items-center gap-2">
        <button onClick={() => onChange(Math.max(min, value - 1))}
          className="w-8 h-9 rounded-lg border bg-card hover:bg-accent font-bold">−</button>
        <span className="flex-1 text-center font-bold">{value}</span>
        <button onClick={() => onChange(Math.min(max, value + 1))}
          className="w-8 h-9 rounded-lg border bg-card hover:bg-accent font-bold">+</button>
      </div>
    </div>
  )
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-mono text-muted-foreground">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  )
}
