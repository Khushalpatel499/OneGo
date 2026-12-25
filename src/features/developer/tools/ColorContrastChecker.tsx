import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return null
  const n = parseInt(clean, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function linearize(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function luminance([r, g, b]: [number, number, number]): number {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

function contrastRatio(l1: number, l2: number): number {
  const [light, dark] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (light + 0.05) / (dark + 0.05)
}

function Badge({ pass, label }: { pass: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pass ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400'}`}>
      <span>{pass ? '✓' : '✗'}</span>
      <span>{label}</span>
    </div>
  )
}

export default function ColorContrastChecker() {
  const [fg, setFg] = useState('#1a1a2e')
  const [bg, setBg] = useState('#ffffff')

  const result = useMemo(() => {
    const fgRgb = hexToRgb(fg)
    const bgRgb = hexToRgb(bg)
    if (!fgRgb || !bgRgb) return null
    const ratio = contrastRatio(luminance(fgRgb), luminance(bgRgb))
    return {
      ratio,
      aaSmall: ratio >= 4.5,
      aaLarge: ratio >= 3,
      aaaSmall: ratio >= 7,
      aaaLarge: ratio >= 4.5,
    }
  }, [fg, bg])

  return (
    <ToolLayout toolId="color-contrast-checker" name="Color Contrast Checker" description="Check WCAG AA and AAA contrast ratios for text and background color pairs." category="developer">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Text color</label>
              <div className="mt-1 flex items-center gap-2">
                <input type="color" value={fg} onChange={e => setFg(e.target.value)} className="h-9 w-12 rounded border cursor-pointer" />
                <input value={fg} onChange={e => setFg(e.target.value)} maxLength={7}
                  className="flex-1 rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Background color</label>
              <div className="mt-1 flex items-center gap-2">
                <input type="color" value={bg} onChange={e => setBg(e.target.value)} className="h-9 w-12 rounded border cursor-pointer" />
                <input value={bg} onChange={e => setBg(e.target.value)} maxLength={7}
                  className="flex-1 rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
          </div>

          {/* Live preview */}
          <div className="rounded-xl p-6 text-center space-y-1 border" style={{ backgroundColor: bg, color: fg }}>
            <p className="text-2xl font-bold">The quick brown fox</p>
            <p className="text-sm">Small body text sample — 14px</p>
          </div>
        </div>

        {result && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div className="text-center">
              <p className="text-4xl font-extrabold tabular-nums">{result.ratio.toFixed(2)}<span className="text-lg font-normal text-muted-foreground">:1</span></p>
              <p className="text-sm text-muted-foreground mt-1">Contrast ratio</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Badge pass={result.aaSmall}  label="AA — Normal text (≥4.5)" />
              <Badge pass={result.aaLarge}  label="AA — Large text (≥3.0)" />
              <Badge pass={result.aaaSmall} label="AAA — Normal text (≥7.0)" />
              <Badge pass={result.aaaLarge} label="AAA — Large text (≥4.5)" />
            </div>
            <p className="text-xs text-muted-foreground text-center">Large text = 18pt+ regular or 14pt+ bold</p>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
