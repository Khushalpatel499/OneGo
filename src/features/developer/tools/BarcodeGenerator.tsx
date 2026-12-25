import { useState, useRef, useEffect } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Download } from 'lucide-react'

// ── Code128 encoder (subset B — printable ASCII 32-126) ──────────────────────
const C128_START_B = 104
const C128_STOP = 106
const C128_PATTERNS: number[] = [
  212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,
  221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,
  221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,
  212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,
  231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,
  231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,
  314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,
  112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,
  111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,
  214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,
  114131,311141,411131,211412,211214,211232,2331112,
]

function encodeCode128(text: string): boolean[] {
  const vals: number[] = [C128_START_B]
  let checksum = C128_START_B
  for (let i = 0; i < text.length; i++) {
    const v = text.charCodeAt(i) - 32
    vals.push(v)
    checksum += v * (i + 1)
  }
  vals.push(checksum % 103)
  vals.push(C128_STOP)

  const bars: boolean[] = []
  for (const v of vals) {
    const pat = String(C128_PATTERNS[v] ?? 0).padStart(6, '0')
    let dark = true
    for (const ch of pat) {
      const w = parseInt(ch)
      for (let j = 0; j < w; j++) bars.push(dark)
      dark = !dark
    }
  }
  return bars
}

// ── EAN-13 encoder ────────────────────────────────────────────────────────────
const EAN_L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011']
const EAN_G = ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111']
const EAN_R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100']
const EAN_PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL']

function calcEan13Check(d: string): string {
  let s = 0
  for (let i = 0; i < 12; i++) s += parseInt(d[i]) * (i % 2 === 0 ? 1 : 3)
  return String((10 - (s % 10)) % 10)
}

function encodeEan13(raw: string): boolean[] | null {
  const digits = raw.replace(/\D/g, '').slice(0, 12).padEnd(12, '0')
  const full = digits + calcEan13Check(digits)
  const parity = EAN_PARITY[parseInt(full[0])]
  const bars: boolean[] = []
  const push = (s: string) => { for (const c of s) bars.push(c === '1') }
  push('101') // start
  for (let i = 1; i <= 6; i++) {
    const d = parseInt(full[i])
    push(parity[i - 1] === 'L' ? EAN_L[d] : EAN_G[d])
  }
  push('01010') // middle
  for (let i = 7; i <= 12; i++) push(EAN_R[parseInt(full[i])])
  push('101') // end
  return bars
}

// ── Code39 encoder ────────────────────────────────────────────────────────────
const C39_MAP: Record<string, string> = {
  '0':'101001101101','1':'110100101011','2':'101100101011','3':'110110010101',
  '4':'101001101011','5':'110100110101','6':'101100110101','7':'101001011011',
  '8':'110100101101','9':'101100101101','A':'110101001011','B':'101101001011',
  'C':'110110100101','D':'101011001011','E':'110101100101','F':'101101100101',
  'G':'101010011011','H':'110101001101','I':'101101001101','J':'101011001101',
  'K':'110101010011','L':'101101010011','M':'110110101001','N':'101011010011',
  'O':'110101101001','P':'101101101001','Q':'101010110011','R':'110101011001',
  'S':'101101011001','T':'101011011001','U':'110010101011','V':'100110101011',
  'W':'110011010101','X':'100101101011','Y':'110010110101','Z':'100110110101',
  '-':'100101011011','.':'110010101101',' ':'100110101101','*':'100101101101',
}

function encodeCode39(text: string): boolean[] {
  const str = ('*' + text.toUpperCase() + '*').replace(/[^0-9A-Z\-. *]/g, '')
  const bars: boolean[] = []
  for (let i = 0; i < str.length; i++) {
    const pat = C39_MAP[str[i]] ?? ''
    for (const c of pat) bars.push(c === '1')
    if (i < str.length - 1) bars.push(false) // inter-char gap
  }
  return bars
}

type Format = 'code128' | 'ean13' | 'code39'

function drawBarcode(canvas: HTMLCanvasElement, bars: boolean[], barW: number, height: number, fg: string, bg: string) {
  const w = bars.length * barW
  canvas.width = w + 40
  canvas.height = height + 20
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = fg
  bars.forEach((dark, i) => {
    if (dark) ctx.fillRect(20 + i * barW, 10, barW, height)
  })
}

export default function BarcodeGenerator() {
  const [text, setText] = useState('Hello OneGo')
  const [format, setFormat] = useState<Format>('code128')
  const [barW, setBarW] = useState(2)
  const [height, setHeight] = useState(80)
  const [fg, setFg] = useState('#000000')
  const [bg, setBg] = useState('#ffffff')
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !text) return
    setError('')
    let bars: boolean[] | null = null
    if (format === 'code128') bars = encodeCode128(text)
    else if (format === 'ean13') bars = encodeEan13(text)
    else bars = encodeCode39(text)

    if (!bars || bars.length === 0) { setError('Could not encode this input for the selected format.'); return }
    drawBarcode(canvasRef.current, bars, barW, height, fg, bg)
  }, [text, format, barW, height, fg, bg])

  function download() {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `barcode-${format}.png`
    a.click()
  }

  return (
    <ToolLayout
      toolId="barcode-generator"
      name="Barcode Generator"
      description="Generate Code128, EAN-13 and Code39 barcodes. Download as PNG. Runs entirely in your browser."
      category="developer"
    >
      <div className="space-y-5">
        {/* Controls */}
        <div className="rounded-xl border bg-card p-4 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Text / Data</label>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Enter text to encode…"
              className="w-full rounded-lg border bg-background px-3 h-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Format</label>
            <select
              value={format}
              onChange={e => setFormat(e.target.value as Format)}
              className="w-full rounded-lg border bg-background px-3 h-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="code128">Code 128 (any ASCII)</option>
              <option value="ean13">EAN-13 (12 digits)</option>
              <option value="code39">Code 39 (A-Z, 0-9)</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Bar Width: {barW}px</label>
            <input type="range" min={1} max={4} value={barW} onChange={e => setBarW(+e.target.value)} className="w-full" />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Height: {height}px</label>
            <input type="range" min={40} max={160} step={8} value={height} onChange={e => setHeight(+e.target.value)} className="w-full" />
          </div>
          <div className="flex items-center gap-4">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Bar Color</label>
              <input type="color" value={fg} onChange={e => setFg(e.target.value)} className="h-9 w-16 rounded-lg border cursor-pointer" />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Background</label>
              <input type="color" value={bg} onChange={e => setBg(e.target.value)} className="h-9 w-16 rounded-lg border cursor-pointer" />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Preview</p>
            <button
              onClick={download}
              disabled={!!error || !text}
              className="flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-[12px] font-medium hover:bg-accent transition-colors disabled:opacity-40"
            >
              <Download className="h-3 w-3" />
              Download PNG
            </button>
          </div>
          {error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : (
            <div className="overflow-x-auto scrollbar-thin">
              <canvas ref={canvasRef} className="rounded-lg max-w-full" style={{ imageRendering: 'pixelated' }} />
            </div>
          )}
        </div>

        {/* Format notes */}
        <div className="rounded-xl border bg-muted/30 p-4 text-[12px] text-muted-foreground space-y-1">
          <p><strong>Code 128</strong> — encodes any printable ASCII character. Best for general use.</p>
          <p><strong>EAN-13</strong> — enter 12 digits; check digit is auto-calculated. Used for retail products.</p>
          <p><strong>Code 39</strong> — uppercase letters, digits and a few symbols. Common in logistics.</p>
        </div>
      </div>
    </ToolLayout>
  )
}
