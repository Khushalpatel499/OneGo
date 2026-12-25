import { useState, useMemo } from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

function hslToHex(h: number, s: number, l: number) {
  s /= 100; l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

export default function ColorShadesGenerator() {
  const [base, setBase] = useState('#6366f1')
  const [copied, setCopied] = useState('')

  const shades = useMemo(() => {
    try {
      const [h, s] = hexToHsl(base)
      return [
        { label: '50',  l: 97 },
        { label: '100', l: 94 },
        { label: '200', l: 86 },
        { label: '300', l: 74 },
        { label: '400', l: 62 },
        { label: '500', l: 50 },
        { label: '600', l: 40 },
        { label: '700', l: 32 },
        { label: '800', l: 24 },
        { label: '900', l: 16 },
        { label: '950', l: 10 },
      ].map(({ label, l }) => ({ label, hex: hslToHex(h, s, l), l }))
    } catch { return [] }
  }, [base])

  const copy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(''), 1200)
  }

  const copyAll = () => {
    const css = shades.map(s => `  --color-${s.label}: ${s.hex};`).join('\n')
    copy(`:root {\n${css}\n}`)
  }

  const copyTailwind = () => {
    const obj = shades.map(s => `    '${s.label}': '${s.hex}',`).join('\n')
    copy(`colors: {\n  primary: {\n${obj}\n  }\n}`)
  }

  return (
    <div className="max-w-md mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex gap-3 items-center">
        <input type="color" value={base} onChange={e => setBase(e.target.value)}
          className="w-12 h-12 rounded-xl border cursor-pointer p-1 bg-card" />
        <input value={base} onChange={e => setBase(e.target.value)}
          className="flex-1 px-3 h-11 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring uppercase" />
      </div>

      <div className="rounded-xl border overflow-hidden">
        {shades.map(shade => (
          <button key={shade.label} onClick={() => copy(shade.hex)}
            className="w-full flex items-center gap-3 px-4 py-2.5 hover:opacity-90 transition-opacity group"
            style={{ backgroundColor: shade.hex }}>
            <span className={cn('text-xs font-bold w-8', shade.l > 50 ? 'text-black/60' : 'text-white/80')}>{shade.label}</span>
            <span className={cn('flex-1 text-left font-mono text-sm font-medium', shade.l > 50 ? 'text-black/70' : 'text-white/90')}>{shade.hex}</span>
            {copied === shade.hex
              ? <Check className={cn('h-3.5 w-3.5', shade.l > 50 ? 'text-black/60' : 'text-white/70')} />
              : <Copy className={cn('h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity', shade.l > 50 ? 'text-black/60' : 'text-white/70')} />}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button onClick={copyAll}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border bg-card hover:bg-accent text-xs font-medium transition-colors">
          {copied.includes(':root') ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
          Copy CSS vars
        </button>
        <button onClick={copyTailwind}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border bg-card hover:bg-accent text-xs font-medium transition-colors">
          {copied.includes('colors:') ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
          Copy Tailwind config
        </button>
      </div>
    </div>
  )
}
