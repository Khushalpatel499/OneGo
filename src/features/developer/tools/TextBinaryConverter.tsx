import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

type Format = 'binary' | 'hex' | 'octal' | 'decimal' | 'ascii' | 'base64'

function textToBinary(text: string) {
  return text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')
}
function binaryToText(bin: string) {
  return bin.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join('')
}
function textToHex(text: string) {
  return text.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ')
}
function hexToText(hex: string) {
  return hex.trim().split(/\s+/).map(h => String.fromCharCode(parseInt(h, 16))).join('')
}
function textToOctal(text: string) {
  return text.split('').map(c => c.charCodeAt(0).toString(8).padStart(3, '0')).join(' ')
}
function octalToText(oct: string) {
  return oct.trim().split(/\s+/).map(o => String.fromCharCode(parseInt(o, 8))).join('')
}
function textToDecimal(text: string) {
  return text.split('').map(c => c.charCodeAt(0)).join(' ')
}
function decimalToText(dec: string) {
  return dec.trim().split(/\s+/).map(d => String.fromCharCode(parseInt(d))).join('')
}
function textToBase64(text: string) { try { return btoa(unescape(encodeURIComponent(text))) } catch { return '' } }
function base64ToText(b64: string) { try { return decodeURIComponent(escape(atob(b64.trim()))) } catch { return 'Invalid Base64' } }

const FORMATS: { id: Format; label: string }[] = [
  { id: 'binary', label: 'Binary' },
  { id: 'hex', label: 'Hex' },
  { id: 'octal', label: 'Octal' },
  { id: 'decimal', label: 'Decimal' },
  { id: 'ascii', label: 'ASCII Codes' },
  { id: 'base64', label: 'Base64' },
]

export default function TextBinaryConverter() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [format, setFormat] = useState<Format>('binary')
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)

  const output = (() => {
    if (!input.trim()) return ''
    if (mode === 'encode') {
      switch (format) {
        case 'binary': return textToBinary(input)
        case 'hex': return textToHex(input)
        case 'octal': return textToOctal(input)
        case 'decimal': return textToDecimal(input)
        case 'ascii': return input.split('').map(c => `${c}=${c.charCodeAt(0)}`).join('  ')
        case 'base64': return textToBase64(input)
      }
    } else {
      switch (format) {
        case 'binary': return binaryToText(input)
        case 'hex': return hexToText(input)
        case 'octal': return octalToText(input)
        case 'decimal': return decimalToText(input)
        case 'ascii': return input.split(/\s+/).map(p => p.split('=')[1] ? String.fromCharCode(parseInt(p.split('=')[1])) : '').join('')
        case 'base64': return base64ToText(input)
      }
    }
  })()

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  return (
    <div className="max-w-lg mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['encode', 'decode'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m === 'encode' ? 'Text → Encoded' : 'Encoded → Text'}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FORMATS.map(f => (
          <button key={f.id} onClick={() => setFormat(f.id)}
            className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${format === f.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent'}`}>
            {f.label}
          </button>
        ))}
      </div>

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={mode === 'encode' ? 'Enter text to encode…' : `Enter ${format} to decode…`}
        rows={4}
        className="w-full px-3 py-2.5 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-none" />

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-xs font-mono whitespace-pre-wrap break-all max-h-48 overflow-y-auto scrollbar-thin leading-relaxed min-h-[60px]">
          {output || <span className="text-muted-foreground italic">Output will appear here</span>}
        </pre>
        {output && (
          <button onClick={copy} className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
            {copied ? <><Check className="h-3 w-3 text-green-500" />Copied!</> : <><Copy className="h-3 w-3" />Copy</>}
          </button>
        )}
      </div>
    </div>
  )
}
