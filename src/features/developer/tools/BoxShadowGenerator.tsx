import { useState } from 'react'
import { Copy, CheckCircle2, Plus, Trash2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface Shadow {
  id: number
  x: number
  y: number
  blur: number
  spread: number
  color: string
  opacity: number
  inset: boolean
}

let nextId = 1

function defaultShadow(): Shadow {
  return { id: nextId++, x: 0, y: 4, blur: 16, spread: 0, color: '#000000', opacity: 20, inset: false }
}

function shadowToCss(s: Shadow): string {
  const hex = s.color.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const alpha = (s.opacity / 100).toFixed(2)
  return `${s.inset ? 'inset ' : ''}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px rgba(${r},${g},${b},${alpha})`
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono">{value}px</span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full accent-primary" />
    </div>
  )
}

export default function BoxShadowGenerator() {
  const [shadows, setShadows] = useState<Shadow[]>([defaultShadow()])
  const [bgColor, setBgColor] = useState('#ffffff')
  const [boxColor, setBoxColor] = useState('#ffffff')
  const [copied, setCopied] = useState(false)

  const css = shadows.map(shadowToCss).join(',\n  ')
  const fullCss = `box-shadow: ${css};`

  function update(id: number, patch: Partial<Shadow>) {
    setShadows(ss => ss.map(s => s.id === id ? { ...s, ...patch } : s))
  }

  function copy() {
    navigator.clipboard.writeText(fullCss)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolLayout toolId="box-shadow-generator" name="Box Shadow Generator" description="Generate CSS box-shadow with live preview. Stack multiple shadows." category="developer">
      <div className="space-y-4">
        {/* Live preview */}
        <div
          className="flex items-center justify-center rounded-xl border min-h-[200px] transition-colors"
          style={{ backgroundColor: bgColor }}
        >
          <div
            className="w-32 h-32 rounded-xl transition-all duration-200"
            style={{ backgroundColor: boxColor, boxShadow: css }}
          />
        </div>

        {/* CSS output */}
        <div className="rounded-xl border bg-muted/30 p-3 flex items-start justify-between gap-3">
          <pre className="text-xs font-mono flex-1 whitespace-pre-wrap break-all">{fullCss}</pre>
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={copy}>
            {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        </div>

        {/* Background & box color */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Background</label>
            <div className="flex gap-2">
              <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="h-9 w-12 rounded-md border cursor-pointer" />
              <Input value={bgColor} onChange={e => setBgColor(e.target.value)} className="font-mono text-sm" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Box color</label>
            <div className="flex gap-2">
              <input type="color" value={boxColor} onChange={e => setBoxColor(e.target.value)} className="h-9 w-12 rounded-md border cursor-pointer" />
              <Input value={boxColor} onChange={e => setBoxColor(e.target.value)} className="font-mono text-sm" />
            </div>
          </div>
        </div>

        {/* Shadow layers */}
        <div className="space-y-3">
          {shadows.map((s, i) => (
            <div key={s.id} className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Layer {i + 1}</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input type="checkbox" checked={s.inset} onChange={e => update(s.id, { inset: e.target.checked })} className="accent-primary" />
                    Inset
                  </label>
                  {shadows.length > 1 && (
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setShadows(ss => ss.filter(x => x.id !== s.id))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <Slider label="X offset" value={s.x} min={-100} max={100} onChange={v => update(s.id, { x: v })} />
                <Slider label="Y offset" value={s.y} min={-100} max={100} onChange={v => update(s.id, { y: v })} />
                <Slider label="Blur" value={s.blur} min={0} max={100} onChange={v => update(s.id, { blur: v })} />
                <Slider label="Spread" value={s.spread} min={-50} max={50} onChange={v => update(s.id, { spread: v })} />
              </div>

              <div className="flex gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Color</label>
                  <input type="color" value={s.color} onChange={e => update(s.id, { color: e.target.value })} className="h-9 w-12 rounded-md border cursor-pointer block" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Opacity</span>
                    <span className="font-mono">{s.opacity}%</span>
                  </div>
                  <input type="range" min={0} max={100} value={s.opacity} onChange={e => update(s.id, { opacity: Number(e.target.value) })} className="w-full accent-primary" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button variant="outline" className="w-full" onClick={() => setShadows(ss => [...ss, defaultShadow()])}>
          <Plus className="h-4 w-4 mr-2" />Add Shadow Layer
        </Button>
      </div>
    </ToolLayout>
  )
}
