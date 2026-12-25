import { useState, useCallback } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'
import { Pipette, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// ── Color conversion helpers ─────────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; break
      case gn: h = ((bn - rn) / d + 2) / 6; break
      case bn: h = ((rn - gn) / d + 4) / 6; break
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = h / 360, sn = s / 100, ln = l / 100
  if (sn === 0) { const v = Math.round(ln * 255); return [v, v, v] }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q
  const hue2rgb = (t: number) => {
    if (t < 0) t += 1; if (t > 1) t -= 1
    if (t < 1/6) return p + (q - p) * 6 * t
    if (t < 1/2) return q
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
    return p
  }
  return [Math.round(hue2rgb(hn + 1/3) * 255), Math.round(hue2rgb(hn) * 255), Math.round(hue2rgb(hn - 1/3) * 255)]
}

function isValidHex(h: string) { return /^#[0-9a-fA-F]{6}$/.test(h) }

function luminance(r: number, g: number, b: number) {
  const [rn, gn, bn] = [r, g, b].map(v => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * rn + 0.7152 * gn + 0.0722 * bn
}

function generateShades(hex: string): string[] {
  const [r, g, b] = hexToRgb(hex)
  const [h, s] = rgbToHsl(r, g, b)
  return [95, 85, 70, 55, 45, 35, 25, 15].map(l => rgbToHex(...hslToRgb(h, s, l)))
}

// ── EyeDropper API ───────────────────────────────────────────────────────────
declare global { interface Window { EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> } } }

export default function ColorPicker() {
  const [hex, setHex] = useState('#6d28d9')
  const [hexInput, setHexInput] = useState('#6d28d9')
  const [palette, setPalette] = useState<string[]>([])
  const [eyedropperSupported] = useState(() => typeof window !== 'undefined' && !!window.EyeDropper)

  const [r, g, b] = hexToRgb(hex)
  const [h, s, l] = rgbToHsl(r, g, b)
  const shades = generateShades(hex)
  const lum = luminance(r, g, b)
  const textColor = lum > 0.35 ? '#000000' : '#ffffff'

  const applyHex = useCallback((v: string) => {
    if (isValidHex(v)) { setHex(v); setHexInput(v) }
  }, [])

  async function pickColor() {
    if (!window.EyeDropper) return
    try {
      const result = await new window.EyeDropper().open()
      applyHex(result.sRGBHex)
    } catch { /* user cancelled */ }
  }

  function addToPalette() {
    if (!palette.includes(hex)) setPalette(p => [hex, ...p].slice(0, 20))
  }

  function updateRgb(channel: 'r' | 'g' | 'b', val: number) {
    const nr = channel === 'r' ? val : r
    const ng = channel === 'g' ? val : g
    const nb = channel === 'b' ? val : b
    const newHex = rgbToHex(nr, ng, nb)
    setHex(newHex); setHexInput(newHex)
  }

  function updateHsl(channel: 'h' | 's' | 'l', val: number) {
    const nh = channel === 'h' ? val : h
    const ns = channel === 's' ? val : s
    const nl = channel === 'l' ? val : l
    const [nr, ng, nb] = hslToRgb(nh, ns, nl)
    const newHex = rgbToHex(nr, ng, nb)
    setHex(newHex); setHexInput(newHex)
  }

  return (
    <ToolLayout toolId="color-picker" name="Color Picker" description="Pick colors with eyedropper, sliders or manual input. Convert between HEX, RGB and HSL. Build a palette." category="developer">
      <div className="space-y-5">
        {/* Main picker */}
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Color preview */}
          <div className="rounded-xl overflow-hidden border">
            <div className="h-40 flex items-center justify-center gap-3 transition-colors" style={{ backgroundColor: hex }}>
              {eyedropperSupported && (
                <button onClick={pickColor}
                  className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium backdrop-blur-sm transition-all hover:scale-105 active:scale-95"
                  style={{ backgroundColor: `${textColor}22`, color: textColor, border: `1px solid ${textColor}44` }}>
                  <Pipette className="h-4 w-4" />Pick from screen
                </button>
              )}
              <button onClick={addToPalette}
                className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium backdrop-blur-sm transition-all hover:scale-105 active:scale-95"
                style={{ backgroundColor: `${textColor}22`, color: textColor, border: `1px solid ${textColor}44` }}>
                <Plus className="h-4 w-4" />Save
              </button>
            </div>
            <div className="p-3 bg-card space-y-2">
              <div className="flex items-center gap-2">
                <input type="color" value={hex} onChange={e => applyHex(e.target.value)}
                  className="h-9 w-12 rounded-lg border cursor-pointer shrink-0" />
                <input value={hexInput} onChange={e => { setHexInput(e.target.value); if (isValidHex(e.target.value)) applyHex(e.target.value) }}
                  className="flex-1 rounded-lg border bg-background px-3 h-9 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-primary" />
                <CopyButton text={hex} />
              </div>
            </div>
          </div>

          {/* Values */}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            {[
              { label: 'HEX', value: hex.toUpperCase() },
              { label: 'RGB', value: `rgb(${r}, ${g}, ${b})` },
              { label: 'HSL', value: `hsl(${h}, ${s}%, ${l}%)` },
              { label: 'CSS', value: `color: ${hex};` },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground w-10 shrink-0">{label}</span>
                <span className="flex-1 font-mono text-[13px] truncate">{value}</span>
                <CopyButton text={value} />
              </div>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Adjust</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {/* RGB */}
            <div className="space-y-3">
              {([['r', r, 'R', '#ef4444'], ['g', g, 'G', '#22c55e'], ['b', b, 'B', '#3b82f6']] as const).map(([ch, val, label, color]) => (
                <div key={ch} className="flex items-center gap-3">
                  <span className="text-[11px] font-bold w-4 shrink-0" style={{ color }}>{label}</span>
                  <input type="range" min={0} max={255} value={val} onChange={e => updateRgb(ch, +e.target.value)} className="flex-1" />
                  <span className="text-[12px] font-mono w-8 text-right tabular-nums">{val}</span>
                </div>
              ))}
            </div>
            {/* HSL */}
            <div className="space-y-3">
              {([['h', h, 'H', 360, '°'], ['s', s, 'S', 100, '%'], ['l', l, 'L', 100, '%']] as const).map(([ch, val, label, max, unit]) => (
                <div key={ch} className="flex items-center gap-3">
                  <span className="text-[11px] font-bold w-4 shrink-0 text-muted-foreground">{label}</span>
                  <input type="range" min={0} max={max} value={val} onChange={e => updateHsl(ch, +e.target.value)} className="flex-1" />
                  <span className="text-[12px] font-mono w-10 text-right tabular-nums">{val}{unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Shades */}
        <div className="rounded-xl border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Shades</p>
          <div className="flex gap-1.5 flex-wrap">
            {shades.map(shade => (
              <button key={shade} onClick={() => applyHex(shade)} title={shade}
                className="h-10 flex-1 min-w-[36px] rounded-lg border-2 transition-all hover:scale-105 active:scale-95"
                style={{ backgroundColor: shade, borderColor: shade === hex ? '#fff' : 'transparent', outline: shade === hex ? `2px solid ${shade}` : 'none' }} />
            ))}
          </div>
        </div>

        {/* Saved palette */}
        {palette.length > 0 && (
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Saved palette</p>
              <button onClick={() => setPalette([])} className="text-[11px] text-muted-foreground hover:text-destructive transition-colors">Clear all</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {palette.map(c => (
                <div key={c} className="group relative">
                  <button onClick={() => applyHex(c)} title={c}
                    className="h-9 w-9 rounded-lg border-2 border-transparent hover:border-primary transition-all hover:scale-110"
                    style={{ backgroundColor: c }} />
                  <button onClick={() => setPalette(p => p.filter(x => x !== c))}
                    className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {!eyedropperSupported && (
          <p className="text-[12px] text-muted-foreground">
            💡 Eyedropper is supported in Chrome/Edge 95+. Use the color input above to pick colors.
          </p>
        )}
      </div>
    </ToolLayout>
  )
}
