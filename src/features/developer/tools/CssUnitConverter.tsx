import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { CopyButton } from '@/components/common/CopyButton'

type Unit = 'px' | 'rem' | 'em' | 'vw' | 'vh' | 'pt' | '%'

const UNITS: Unit[] = ['px', 'rem', 'em', 'vw', 'vh', 'pt', '%']

function convert(value: number, from: Unit, to: Unit, base: number, viewport: { w: number; h: number }, parentPx: number): number {
  // Convert to px first
  let px: number
  switch (from) {
    case 'px': px = value; break
    case 'rem': px = value * base; break
    case 'em': px = value * parentPx; break
    case 'vw': px = (value / 100) * viewport.w; break
    case 'vh': px = (value / 100) * viewport.h; break
    case 'pt': px = value * 1.3333; break
    case '%': px = (value / 100) * parentPx; break
  }
  // Convert px to target
  switch (to) {
    case 'px': return px
    case 'rem': return px / base
    case 'em': return px / parentPx
    case 'vw': return (px / viewport.w) * 100
    case 'vh': return (px / viewport.h) * 100
    case 'pt': return px / 1.3333
    case '%': return (px / parentPx) * 100
  }
}

export default function CssUnitConverter() {
  const [value, setValue] = useState('16')
  const [from, setFrom] = useState<Unit>('px')
  const [baseFontSize, setBaseFontSize] = useState(16)
  const [parentPx, setParentPx] = useState(16)
  const [viewportW, setViewportW] = useState(1440)
  const [viewportH, setViewportH] = useState(900)

  const num = parseFloat(value) || 0
  const viewport = { w: viewportW, h: viewportH }

  const results = useMemo(() =>
    UNITS.filter(u => u !== from).map(to => ({
      unit: to,
      value: convert(num, from, to, baseFontSize, viewport, parentPx),
    })),
    [num, from, baseFontSize, parentPx, viewportW, viewportH]
  )

  return (
    <ToolLayout toolId="css-unit-converter" name="CSS Unit Converter" description="Convert between px, rem, em, vw, vh, pt and % with configurable base sizes." category="developer">
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Value</label>
            <Input type="number" value={value} onChange={e => setValue(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">From unit</label>
            <select value={from} onChange={e => setFrom(e.target.value as Unit)}
              className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        {/* Config */}
        <details className="rounded-xl border">
          <summary className="px-4 py-3 text-sm font-medium cursor-pointer select-none">Configuration</summary>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-4 pb-4">
            {[
              { label: 'Base font (px)', value: baseFontSize, set: setBaseFontSize },
              { label: 'Parent element (px)', value: parentPx, set: setParentPx },
              { label: 'Viewport width (px)', value: viewportW, set: setViewportW },
              { label: 'Viewport height (px)', value: viewportH, set: setViewportH },
            ].map(({ label, value: v, set }) => (
              <div key={label} className="space-y-1">
                <label className="text-xs text-muted-foreground">{label}</label>
                <Input type="number" value={v} onChange={e => set(Number(e.target.value))} />
              </div>
            ))}
          </div>
        </details>

        {/* Results */}
        <div className="space-y-2">
          {results.map(r => (
            <div key={r.unit} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3">
              <div>
                <span className="text-xs font-mono text-muted-foreground uppercase">{r.unit}</span>
                <p className="text-lg font-semibold font-mono">{r.value.toFixed(4).replace(/\.?0+$/, '')}{r.unit}</p>
              </div>
              <CopyButton text={`${r.value.toFixed(4).replace(/\.?0+$/, '')}${r.unit}`} silent />
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  )
}
