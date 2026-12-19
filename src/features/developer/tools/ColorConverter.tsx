import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface RGB { r: number; g: number; b: number }
interface HSL { h: number; s: number; l: number }

function hexToRgb(hex: string): RGB | null {
  const m = hex.replace('#', '').match(/^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i)
  return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : null
}

function rgbToHex({ r, g, b }: RGB): string {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

function rgbToHsl({ r, g, b }: RGB): HSL {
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
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function rgbToCmyk({ r, g, b }: RGB) {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const k = 1 - Math.max(rn, gn, bn)
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 }
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  }
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  function copy() { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={copy}>
      {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2">
      <div>
        <span className="text-xs text-muted-foreground mr-2">{label}</span>
        <span className="font-mono text-sm font-medium">{value}</span>
      </div>
      <CopyButton value={value} />
    </div>
  )
}

export default function ColorConverter() {
  const [hex, setHex] = useState('#7c3aed')
  const [error, setError] = useState('')

  const rgb = hexToRgb(hex)
  const hsl = rgb ? rgbToHsl(rgb) : null
  const cmyk = rgb ? rgbToCmyk(rgb) : null

  function handleHexChange(val: string) {
    setHex(val)
    setError(hexToRgb(val) ? '' : 'Invalid hex color')
  }

  return (
    <ToolLayout toolId="color-converter" name="Color Converter" description="Convert colors between HEX, RGB, HSL and CMYK." category="developer">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={rgb ? rgbToHex(rgb) : '#000000'}
            onChange={e => handleHexChange(e.target.value)}
            className="h-10 w-16 rounded-lg border cursor-pointer"
          />
          <div className="flex-1">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">HEX</label>
            <Input
              value={hex}
              onChange={e => handleHexChange(e.target.value)}
              placeholder="#7c3aed"
              className="font-mono"
            />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {rgb && hsl && cmyk && (
          <div className="space-y-2">
            <div className="h-16 rounded-xl border" style={{ backgroundColor: rgbToHex(rgb) }} />
            <Row label="HEX" value={rgbToHex(rgb).toUpperCase()} />
            <Row label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} />
            <Row label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
            <Row label="CMYK" value={`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`} />
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
