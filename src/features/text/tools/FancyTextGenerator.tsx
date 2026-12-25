import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const STYLES: { label: string; fn: (t: string) => string }[] = [
  { label: 'Bold', fn: t => t.split('').map(c => bold(c)).join('') },
  { label: 'Italic', fn: t => t.split('').map(c => italic(c)).join('') },
  { label: 'Bold Italic', fn: t => t.split('').map(c => boldItalic(c)).join('') },
  { label: 'Script', fn: t => t.split('').map(c => script(c)).join('') },
  { label: 'Double Struck', fn: t => t.split('').map(c => doubleStruck(c)).join('') },
  { label: 'Fraktur', fn: t => t.split('').map(c => fraktur(c)).join('') },
  { label: 'Monospace', fn: t => t.split('').map(c => mono(c)).join('') },
  { label: 'Circled', fn: t => t.split('').map(c => circled(c)).join('') },
  { label: 'Squared', fn: t => t.split('').map(c => squared(c)).join('') },
  { label: 'Fullwidth', fn: t => t.split('').map(c => fullwidth(c)).join('') },
  { label: 'Upside Down', fn: t => t.split('').map(c => upsideDown(c)).join('').split('').reverse().join('') },
  { label: 'Strikethrough', fn: t => t.split('').join('\u0336') + '\u0336' },
  { label: 'Underline', fn: t => t.split('').join('\u0332') + '\u0332' },
  { label: 'Bubble', fn: t => t.split('').map(c => bubble(c)).join('') },
  { label: 'Small Caps', fn: t => t.toLowerCase().split('').map(c => smallCaps(c)).join('') },
  { label: 'Zalgo', fn: t => t.split('').map(c => c + zalgoChars()).join('') },
]

function inRange(c: string, from: number, to: number, base: number) {
  const code = c.codePointAt(0)!
  return code >= from && code <= to ? String.fromCodePoint(code - from + base) : c
}

function bold(c: string) {
  c = inRange(c, 65, 90, 0x1D400); c = inRange(c, 97, 122, 0x1D41A)
  c = inRange(c, 48, 57, 0x1D7CE); return c
}
function italic(c: string) {
  if (c === 'h') return '\u210E'
  c = inRange(c, 65, 90, 0x1D434); c = inRange(c, 97, 122, 0x1D44E); return c
}
function boldItalic(c: string) {
  c = inRange(c, 65, 90, 0x1D468); c = inRange(c, 97, 122, 0x1D482); return c
}
function script(c: string) {
  const map: Record<string, string> = { B:'\u212C',E:'\u2130',F:'\u2131',H:'\u210B',I:'\u2110',L:'\u2112',M:'\u2133',R:'\u211B',e:'\u212F',g:'\u210A',o:'\u2134' }
  if (map[c]) return map[c]
  c = inRange(c, 65, 90, 0x1D49C); c = inRange(c, 97, 122, 0x1D4B6); return c
}
function doubleStruck(c: string) {
  const map: Record<string, string> = { C:'\u2102',H:'\u210D',N:'\u2115',P:'\u2119',Q:'\u211A',R:'\u211D',Z:'\u2124' }
  if (map[c]) return map[c]
  c = inRange(c, 65, 90, 0x1D538); c = inRange(c, 97, 122, 0x1D552); c = inRange(c, 48, 57, 0x1D7D8); return c
}
function fraktur(c: string) {
  const map: Record<string, string> = { C:'\u212D',H:'\u210C',I:'\u2111',R:'\u211C',Z:'\u2128' }
  if (map[c]) return map[c]
  c = inRange(c, 65, 90, 0x1D504); c = inRange(c, 97, 122, 0x1D51E); return c
}
function mono(c: string) {
  c = inRange(c, 65, 90, 0x1D670); c = inRange(c, 97, 122, 0x1D68A); c = inRange(c, 48, 57, 0x1D7F6); return c
}
function circled(c: string) {
  const code = c.codePointAt(0)!
  if (code >= 65 && code <= 90) return String.fromCodePoint(code - 65 + 0x24B6)
  if (code >= 97 && code <= 122) return String.fromCodePoint(code - 97 + 0x24D0)
  if (code >= 49 && code <= 57) return String.fromCodePoint(code - 49 + 0x2460)
  if (code === 48) return '\u24EA'; return c
}
function squared(c: string) {
  const code = c.codePointAt(0)!
  if (code >= 65 && code <= 90) return String.fromCodePoint(code - 65 + 0x1F130)
  if (code >= 97 && code <= 122) return String.fromCodePoint(code - 97 + 0x1F130); return c
}
function fullwidth(c: string) {
  const code = c.codePointAt(0)!
  if (code >= 33 && code <= 126) return String.fromCodePoint(code - 33 + 0xFF01); return c
}
const UPSIDE: Record<string, string> = { a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z',A:'∀',B:'ᗺ',C:'Ɔ',D:'ᗡ',E:'Ǝ',F:'Ⅎ',G:'פ',H:'H',I:'I',J:'ſ',K:'ʞ',L:'˥',M:'W',N:'N',O:'O',P:'Ԁ',Q:'Q',R:'ᴚ',S:'S',T:'┴',U:'∩',V:'Λ',W:'M',X:'X',Y:'⅄',Z:'Z','0':'0','1':'Ɩ','2':'ᄅ','3':'Ɛ','4':'ㄣ','5':'ϛ','6':'9','7':'ㄥ','8':'8','9':'6','!':'¡','?':'¿','.':'˙',',':'\'','\'':',','(':')',')':'(' }
function upsideDown(c: string) { return UPSIDE[c] ?? c }
function bubble(c: string) {
  const code = c.codePointAt(0)!
  if (code >= 65 && code <= 90) return String.fromCodePoint(code - 65 + 0x1F150)
  if (code >= 97 && code <= 122) return String.fromCodePoint(code - 97 + 0x24D0); return c
}
const SMALL: Record<string, string> = { a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ꜰ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'q',r:'ʀ',s:'s',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ' }
function smallCaps(c: string) { return SMALL[c] ?? c }
const ZALGO_UP = ['\u030d','\u030e','\u0304','\u0305','\u033f','\u0311','\u0306','\u0310','\u0352','\u0357','\u0351','\u0307','\u0308','\u030a','\u0342','\u0343']
const ZALGO_DOWN = ['\u0316','\u0317','\u0318','\u0319','\u031c','\u031d','\u031e','\u031f','\u0320','\u0324','\u0325','\u0326','\u0329','\u032a','\u032b','\u032c','\u032d']
function zalgoChars() {
  let s = ''
  for (let i = 0; i < 2; i++) s += ZALGO_UP[Math.floor(Math.random() * ZALGO_UP.length)]
  for (let i = 0; i < 2; i++) s += ZALGO_DOWN[Math.floor(Math.random() * ZALGO_DOWN.length)]
  return s
}

export default function FancyTextGenerator() {
  const [input, setInput] = useState('Hello World')
  const [copied, setCopied] = useState('')

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(''), 1500)
  }

  return (
    <div className="max-w-lg mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type your text here…"
        className="w-full px-4 h-11 rounded-xl border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />

      <div className="space-y-2">
        {STYLES.map(({ label, fn }) => {
          const result = fn(input)
          return (
            <div key={label} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 group hover:border-primary/30 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">{label}</p>
                <p className="text-base truncate">{result || <span className="text-muted-foreground italic text-sm">preview</span>}</p>
              </div>
              <button onClick={() => copy(result, label)}
                className={cn('shrink-0 p-1.5 rounded-lg transition-colors', copied === label ? 'text-green-500' : 'text-muted-foreground hover:text-foreground hover:bg-accent')}>
                {copied === label ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
