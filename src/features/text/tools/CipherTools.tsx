import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

type Mode = 'encode' | 'decode'
type Cipher = 'rot13' | 'caesar' | 'vigenere' | 'atbash' | 'morse'

const MORSE: Record<string, string> = {
  A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',
  N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',
  '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.',
  '.':'.-.-.-',',':'--..--','?':'..--..','!':'-.-.--','/':'-..-.','(':'-.--.',')':'-.--.-','&':'.-...',':':'---...',
  ';':'-.-.-.','=':'-...-','+':'.-.-.','-':'-....-','_':'..--.-','"':'.-..-.','$':'...-..-','@':'.--.-.','\'':'.----.',
}
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

function rot13(text: string) {
  return text.replace(/[a-zA-Z]/g, c => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
  })
}

function caesar(text: string, shift: number, decode: boolean) {
  const s = decode ? (26 - (shift % 26)) % 26 : shift % 26
  return text.replace(/[a-zA-Z]/g, c => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + s) % 26) + base)
  })
}

function vigenere(text: string, key: string, decode: boolean) {
  if (!key) return text
  const k = key.toUpperCase().replace(/[^A-Z]/g, '')
  if (!k) return text
  let ki = 0
  return text.replace(/[a-zA-Z]/g, c => {
    const base = c <= 'Z' ? 65 : 97
    const shift = k.charCodeAt(ki % k.length) - 65
    ki++
    const s = decode ? (26 - shift) % 26 : shift
    return String.fromCharCode(((c.charCodeAt(0) - base + s) % 26) + base)
  })
}

function atbash(text: string) {
  return text.replace(/[a-zA-Z]/g, c => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(base + 25 - (c.charCodeAt(0) - base))
  })
}

function encodeMorse(text: string) {
  return text.toUpperCase().split('').map(c => c === ' ' ? '/' : (MORSE[c] ?? c)).join(' ')
}

function decodeMorse(text: string) {
  return text.split(' / ').map(word =>
    word.split(' ').map(code => MORSE_REV[code] ?? code).join('')
  ).join(' ')
}

export default function CipherTools() {
  const [cipher, setCipher] = useState<Cipher>('rot13')
  const [mode, setMode] = useState<Mode>('encode')
  const [input, setInput] = useState('')
  const [shift, setShift] = useState(3)
  const [key, setKey] = useState('KEY')
  const [copied, setCopied] = useState(false)

  const output = (() => {
    if (!input) return ''
    switch (cipher) {
      case 'rot13': return rot13(input)
      case 'caesar': return caesar(input, shift, mode === 'decode')
      case 'vigenere': return vigenere(input, key, mode === 'decode')
      case 'atbash': return atbash(input)
      case 'morse': return mode === 'encode' ? encodeMorse(input) : decodeMorse(input)
    }
  })()

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  const CIPHERS: { id: Cipher; label: string; desc: string }[] = [
    { id: 'rot13', label: 'ROT13', desc: 'Rotate letters by 13' },
    { id: 'caesar', label: 'Caesar', desc: 'Shift by N positions' },
    { id: 'vigenere', label: 'Vigenère', desc: 'Keyword-based shift' },
    { id: 'atbash', label: 'Atbash', desc: 'Reverse alphabet' },
    { id: 'morse', label: 'Morse Code', desc: 'Dots and dashes' },
  ]

  return (
    <div className="max-w-lg mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex flex-wrap gap-2">
        {CIPHERS.map(c => (
          <button key={c.id} onClick={() => setCipher(c.id)}
            className={cn('flex flex-col items-start px-3 py-2 rounded-xl border text-left transition-colors', cipher === c.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent')}>
            <span className="text-xs font-bold">{c.label}</span>
            <span className={cn('text-[10px]', cipher === c.id ? 'text-primary-foreground/70' : 'text-muted-foreground')}>{c.desc}</span>
          </button>
        ))}
      </div>

      {cipher !== 'rot13' && cipher !== 'atbash' && (
        <div className="flex rounded-xl border overflow-hidden text-sm">
          {(['encode', 'decode'] as Mode[]).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 font-medium capitalize transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>{m}</button>
          ))}
        </div>
      )}

      {cipher === 'caesar' && (
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Shift ({shift})</label>
          <input type="range" min="1" max="25" value={shift} onChange={e => setShift(+e.target.value)} className="w-full" />
        </div>
      )}
      {cipher === 'vigenere' && (
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Keyword</label>
          <input value={key} onChange={e => setKey(e.target.value.toUpperCase())} placeholder="KEY"
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      )}

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={cipher === 'morse' && mode === 'decode' ? '... --- ...' : 'Enter text to encode…'}
        rows={4}
        className="w-full px-3 py-2.5 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-none" />

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-sm font-mono whitespace-pre-wrap min-h-[80px] leading-relaxed">
          {output || <span className="text-muted-foreground italic text-xs">Output will appear here</span>}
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
