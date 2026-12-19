import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { CopyButton } from '@/components/common/CopyButton'

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

const PRESETS = [
  { label: '16:9', w: 1920, h: 1080 },
  { label: '4:3', w: 1024, h: 768 },
  { label: '1:1', w: 1080, h: 1080 },
  { label: '3:2', w: 1500, h: 1000 },
  { label: '21:9', w: 2560, h: 1080 },
  { label: '9:16', w: 1080, h: 1920 },
]

export default function AspectRatioCalculator() {
  const [width, setWidth] = useState('1920')
  const [height, setHeight] = useState('1080')
  const [scaleWidth, setScaleWidth] = useState('')

  const w = parseInt(width) || 0
  const h = parseInt(height) || 0

  const { ratioW, ratioH, decimal } = useMemo(() => {
    if (!w || !h) return { ratioW: 0, ratioH: 0, decimal: 0 }
    const d = gcd(w, h)
    return { ratioW: w / d, ratioH: h / d, decimal: w / h }
  }, [w, h])

  const scaledHeight = useMemo(() => {
    const sw = parseInt(scaleWidth)
    if (!sw || !w || !h) return ''
    return Math.round((sw * h) / w).toString()
  }, [scaleWidth, w, h])

  return (
    <ToolLayout
      toolId="aspect-ratio-calculator"
      name="Aspect Ratio Calculator"
      description="Calculate aspect ratios and scale dimensions while maintaining proportions."
      category="developer"
    >
      <div className="space-y-6">
        {/* Presets */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(p => (
            <button
              key={p.label}
              onClick={() => { setWidth(p.w.toString()); setHeight(p.h.toString()) }}
              className="px-3 py-1.5 rounded-full border text-sm hover:border-primary/50 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Width (px)</label>
            <Input type="number" min={1} value={width} onChange={e => setWidth(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Height (px)</label>
            <Input type="number" min={1} value={height} onChange={e => setHeight(e.target.value)} />
          </div>
        </div>

        {/* Result */}
        {w > 0 && h > 0 && (
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Aspect ratio</p>
                <p className="text-2xl font-bold">{ratioW}:{ratioH}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Decimal</p>
                <p className="text-lg font-semibold">{decimal.toFixed(4)}</p>
              </div>
              <CopyButton text={`${ratioW}:${ratioH}`} />
            </div>

            {/* Visual preview */}
            <div className="flex items-center justify-center py-2">
              <div
                className="bg-primary/20 border-2 border-primary/40 rounded flex items-center justify-center text-xs text-primary font-medium"
                style={{
                  width: Math.min(240, 240),
                  height: Math.min(240, Math.round(240 * h / w)),
                  maxHeight: 160,
                }}
              >
                {ratioW}:{ratioH}
              </div>
            </div>
          </div>
        )}

        {/* Scale calculator */}
        <div className="space-y-3">
          <p className="text-sm font-medium">Scale to new width</p>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              min={1}
              placeholder="New width…"
              value={scaleWidth}
              onChange={e => setScaleWidth(e.target.value)}
              className="max-w-[160px]"
            />
            {scaledHeight && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">→ height:</span>
                <span className="text-sm font-semibold">{scaledHeight}px</span>
                <CopyButton text={`${scaleWidth}x${scaledHeight}`} silent />
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}
