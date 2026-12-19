import { useState, useMemo } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'

type Direction = 'to right' | 'to bottom' | 'to bottom right' | '135deg' | '45deg'

const DIRECTIONS: { label: string; value: Direction }[] = [
  { label: '→', value: 'to right' },
  { label: '↓', value: 'to bottom' },
  { label: '↘', value: 'to bottom right' },
  { label: '↗', value: '45deg' },
  { label: '↙', value: '135deg' },
]

export default function ColorGradientGenerator() {
  const [stops, setStops] = useState(['#7c3aed', '#3b82f6'])
  const [direction, setDirection] = useState<Direction>('to right')
  const [type, setType] = useState<'linear' | 'radial'>('linear')

  const css = useMemo(() => {
    const stopStr = stops.join(', ')
    return type === 'linear'
      ? `linear-gradient(${direction}, ${stopStr})`
      : `radial-gradient(circle, ${stopStr})`
  }, [stops, direction, type])

  const fullCss = `background: ${css};`

  function addStop() { setStops(s => [...s, '#ec4899']) }
  function removeStop(i: number) { if (stops.length > 2) setStops(s => s.filter((_, idx) => idx !== i)) }
  function updateStop(i: number, val: string) { setStops(s => s.map((c, idx) => idx === i ? val : c)) }

  return (
    <ToolLayout toolId="color-gradient-generator" name="Color Gradient Generator" description="Generate CSS linear and radial gradients with live preview." category="developer">
      <div className="space-y-5">
        {/* Preview */}
        <div className="h-32 rounded-xl border shadow-sm" style={{ background: css }} />

        {/* Type */}
        <div className="flex gap-2">
          {(['linear', 'radial'] as const).map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`px-4 py-1.5 rounded-full border text-sm capitalize transition-colors ${type === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Direction — only for linear */}
        {type === 'linear' && (
          <div className="flex gap-2 flex-wrap">
            {DIRECTIONS.map(d => (
              <button key={d.value} onClick={() => setDirection(d.value)}
                className={`w-10 h-10 rounded-lg border text-lg transition-colors ${direction === d.value ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                {d.label}
              </button>
            ))}
          </div>
        )}

        {/* Color stops */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Color stops</p>
          {stops.map((color, i) => (
            <div key={i} className="flex items-center gap-3">
              <input type="color" value={color} onChange={e => updateStop(i, e.target.value)}
                className="h-9 w-14 rounded-md border cursor-pointer" />
              <span className="text-sm font-mono text-muted-foreground flex-1">{color}</span>
              {stops.length > 2 && (
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeStop(i)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={addStop} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" /> Add stop
          </Button>
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">CSS</p>
            <CopyButton text={fullCss} />
          </div>
          <div className="rounded-lg border bg-muted/30 px-4 py-3 font-mono text-sm break-all">{fullCss}</div>
        </div>
      </div>
    </ToolLayout>
  )
}
