import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

type Dir = 'row' | 'row-reverse' | 'column' | 'column-reverse'
type Wrap = 'nowrap' | 'wrap' | 'wrap-reverse'
type JC = 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
type AI = 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'

export default function FlexboxGenerator() {
  const [dir, setDir] = useState<Dir>('row')
  const [wrap, setWrap] = useState<Wrap>('nowrap')
  const [jc, setJc] = useState<JC>('flex-start')
  const [ai, setAi] = useState<AI>('stretch')
  const [items, setItems] = useState(4)
  const [copied, setCopied] = useState(false)

  const css = `.container {\n  display: flex;\n  flex-direction: ${dir};\n  flex-wrap: ${wrap};\n  justify-content: ${jc};\n  align-items: ${ai};\n}`

  function copy() {
    navigator.clipboard.writeText(css)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="flex-direction" value={dir} onChange={v => setDir(v as Dir)}
          options={['row','row-reverse','column','column-reverse']} />
        <Select label="flex-wrap" value={wrap} onChange={v => setWrap(v as Wrap)}
          options={['nowrap','wrap','wrap-reverse']} />
        <Select label="justify-content" value={jc} onChange={v => setJc(v as JC)}
          options={['flex-start','flex-end','center','space-between','space-around','space-evenly']} />
        <Select label="align-items" value={ai} onChange={v => setAi(v as AI)}
          options={['flex-start','flex-end','center','stretch','baseline']} />
      </div>

      <div className="space-y-1">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Items</label>
          <span className="text-sm font-bold text-primary">{items}</span>
        </div>
        <input type="range" min={1} max={10} value={items} onChange={e => setItems(+e.target.value)}
          className="w-full accent-primary" />
      </div>

      {/* Live Preview */}
      <div className="rounded-xl border bg-muted/30 p-3 min-h-[160px]">
        <p className="text-xs text-muted-foreground mb-2">Preview</p>
        <div className="rounded-lg border-2 border-dashed border-primary/30 p-3 min-h-[120px]"
          style={{ display: 'flex', flexDirection: dir, flexWrap: wrap, justifyContent: jc, alignItems: ai, gap: '8px' }}>
          {Array.from({ length: items }, (_, i) => (
            <div key={i} className="rounded-lg bg-primary/80 text-primary-foreground text-xs font-bold flex items-center justify-center"
              style={{ minWidth: 40, minHeight: 40, padding: '4px 8px' }}>
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      {/* CSS Output */}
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

function Select({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-mono text-muted-foreground">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}
