import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

// Compact 5-row ASCII font (A-Z, 0-9, space)
const FONT: Record<string, string[]> = {
  A: [' __ ','/ _|','| |_','|  _|','|_|  '],
  B: ['|¯¯\\','|__/','|¯¯\\','|__/','     '],
  C: [' ___','/ __','| (  ',' \\__',' ___'],
  D: ['|¯¯\\','| |)','| |)','|__/','    '],
  E: ['|¯¯¯','|__ ','|   ','|___','    '],
  F: ['|¯¯¯','|__ ','|   ','|   ','    '],
  G: [' ___','/ __','| (_ ',' \\__|','     '],
  H: ['|  |','|__|','|  |','|  |','    '],
  I: ['|¯|','| |','| |','|_|','   '],
  J: ['  |','  |','  |','|_|','   '],
  K: ['|¯\\','|_/ ','| \\ ','|  \\','    '],
  L: ['|   ','|   ','|   ','|___','    '],
  M: ['|\\/|','|  |','|  |','|  |','    '],
  N: ['|\\ |','| \\|','|  |','|  |','    '],
  O: [' __ ','|  |','|  |',' ¯¯ ','    '],
  P: ['|¯¯\\','|__/','|   ','|   ','    '],
  Q: [' __ ','|  |','| _|',' ¯\\_','    '],
  R: ['|¯¯\\','|__/','| \\ ','|  \\','    '],
  S: [' ___','/ __',' \\_ ',' __/','    '],
  T: ['¯|¯',' | ',' | ',' | ','   '],
  U: ['|  |','|  |','|  |',' ¯¯ ','    '],
  V: ['\\  /','\\  /','\\  /',' \\/ ','    '],
  W: ['\\    /','\\  / ','\\  / ',' \\/ ','      '],
  X: ['\\ /','_X_','/X\\',' X ','   '],
  Y: ['\\  /','_\\/_',' |  ',' |  ','    '],
  Z: ['¯¯¯\\','  / ',' /  ','/__¯','    '],
  '0': [' 0 ','|0|','|0|',' 0 ','   '],
  '1': [' 1','|1','|1',' 1','  '],
  '2': ['¯2¯',' 2 ','2  ','2__','   '],
  '3': ['¯3¯',' 3¯',' 3_','¯3¯','   '],
  '4': ['4 4','4_4','  4','  4','   '],
  '5': ['5__','5¯ ',' 5_','¯5¯','   '],
  '6': [' 6 ','6¯ ','6__',' 6 ','   '],
  '7': ['777','  7',' 7 ',' 7 ','   '],
  '8': [' 8 ','(8)','(8)',' 8 ','   '],
  '9': [' 9 ','9_9',' _9',' 9 ','   '],
  ' ': ['   ','   ','   ','   ','   '],
  '!': ['|','|','|','o',''],
  '?': ['¯?¯',' ? ','   ',' ? ','   '],
  '.': ['','','','o',''],
}

// Simple big-block font using block characters
const BLOCK: Record<string, string[]> = {
  A: ['█▀█','█▀█','▀ ▀'],
  B: ['█▀▄','█▀▄','▀▀ '],
  C: ['█▀▀','█  ','▀▀▀'],
  D: ['█▀▄','█ █','▀▀ '],
  E: ['█▀▀','█▀ ','▀▀▀'],
  F: ['█▀▀','█▀ ','▀  '],
  G: ['█▀▀','█ █','▀▀█'],
  H: ['█ █','█▀█','▀ ▀'],
  I: ['█','█','▀'],
  J: [' █',' █','▀▀'],
  K: ['█▄▀','█▀▄','▀ ▀'],
  L: ['█  ','█  ','▀▀▀'],
  M: ['█▄█','█ █','▀ ▀'],
  N: ['█▄ █','█ ▀█','▀  ▀'],
  O: ['█▀█','█ █','▀▀▀'],
  P: ['█▀▄','█▀ ','▀  '],
  Q: ['█▀█','█▄█','▀▀▄'],
  R: ['█▀▄','█▀▄','▀ ▀'],
  S: ['█▀▀','▀▀█','▀▀▀'],
  T: ['▀█▀',' █ ',' ▀ '],
  U: ['█ █','█ █','▀▀▀'],
  V: ['█ █','▀█▀',' ▀ '],
  W: ['█ █','█▄█','▀ ▀'],
  X: ['▀▄▀','▄▀▄','▀ ▀'],
  Y: ['▀▄▀',' █ ',' ▀ '],
  Z: ['▀▀█',' █ ','█▀▀'],
  '0': ['█▀█','█ █','▀▀▀'],
  '1': ['▄█',' █','▀▀'],
  '2': ['▀▀█',' █ ','█▀▀'],
  '3': ['▀▀█',' ▀█','▀▀▀'],
  '4': ['█ █','▀▀█','  ▀'],
  '5': ['█▀▀','▀▀█','▀▀▀'],
  '6': ['█▀▀','█▀█','▀▀▀'],
  '7': ['▀▀█',' █ ',' ▀ '],
  '8': ['█▀█','█▀█','▀▀▀'],
  '9': ['█▀█','▀▀█','▀▀▀'],
  ' ': ['  ','  ','  '],
  '!': ['█','█','▄'],
  '?': ['▀█','▄▀',' ▄'],
  '.': [' ',' ','▄'],
}

const STYLES: { key: string; label: string; font: Record<string, string[]>; rows: number }[] = [
  { key: 'block', label: 'Block', font: BLOCK, rows: 3 },
  { key: 'ascii', label: 'ASCII', font: FONT, rows: 5 },
]

function render(text: string, font: Record<string, string[]>, rows: number): string {
  const chars = text.toUpperCase().split('').map(c => font[c] ?? font[' '] ?? Array(rows).fill('  '))
  return Array.from({ length: rows }, (_, r) =>
    chars.map(c => (c[r] ?? '').padEnd(Math.max(...chars.map(x => (x[r] ?? '').length)))).join(' ')
  ).join('\n')
}

export default function TextToAsciiArt() {
  const [input, setInput] = useState('HELLO')
  const [style, setStyle] = useState('block')
  const [copied, setCopied] = useState(false)

  const current = STYLES.find(s => s.key === style)!
  const output = render(input, current.font, current.rows)

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolLayout toolId="text-to-ascii-art" name="Text to ASCII Art" description="Convert text to ASCII art using block or classic ASCII characters." category="text">
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Text</label>
          <Input
            value={input}
            onChange={e => setInput(e.target.value.slice(0, 20))}
            placeholder="Type text… (max 20 chars)"
            className="font-mono text-lg"
            maxLength={20}
          />
          <p className="text-xs text-muted-foreground">{input.length}/20 characters · A–Z, 0–9, spaces</p>
        </div>

        <div className="flex gap-2">
          {STYLES.map(s => (
            <button
              key={s.key}
              onClick={() => setStyle(s.key)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${style === s.key ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {input.trim() && (
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/30">
              <span className="text-xs text-muted-foreground font-mono">ASCII Art</span>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </Button>
            </div>
            <pre className="p-4 font-mono text-sm leading-tight overflow-x-auto whitespace-pre text-foreground">
              {output}
            </pre>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
