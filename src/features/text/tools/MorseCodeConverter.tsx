import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'

const MORSE: Record<string, string> = {
  A:'.-', B:'-...', C:'-.-.', D:'-..', E:'.', F:'..-.', G:'--.', H:'....', I:'..', J:'.---',
  K:'-.-', L:'.-..', M:'--', N:'-.', O:'---', P:'.--.', Q:'--.-', R:'.-.', S:'...', T:'-',
  U:'..-', V:'...-', W:'.--', X:'-..-', Y:'-.--', Z:'--..',
  '0':'-----', '1':'.----', '2':'..---', '3':'...--', '4':'....-', '5':'.....',
  '6':'-....', '7':'--...', '8':'---..', '9':'----.',
  '.':'.-.-.-', ',':'--..--', '?':'..--..', "'":'.----.', '!':'-.-.--',
  '/':'-..-.', '(':'-.--.', ')':'-.--.-', '&':'.-...', ':':'---...',
  ';':'-.-.-.', '=':'-...-', '+':'.-.-.', '-':'-....-', '_':'..--.-',
  '"':'.-..-.', '$':'...-..-', '@':'.--.-.', ' ': '/',
}

const REVERSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

function textToMorse(text: string): string {
  return text.toUpperCase().split('').map(c => MORSE[c] ?? '?').join(' ')
}

function morseToText(morse: string): string {
  return morse.trim().split(' / ').map(word =>
    word.split(' ').map(code => REVERSE[code] ?? '?').join('')
  ).join(' ')
}

export default function MorseCodeConverter() {
  const [text, setText] = useState('Hello World')
  const [morse, setMorse] = useState(() => textToMorse('Hello World'))
  const [direction, setDirection] = useState<'text-to-morse' | 'morse-to-text'>('text-to-morse')

  function handleTextChange(val: string) {
    setText(val)
    setMorse(textToMorse(val))
  }

  function handleMorseChange(val: string) {
    setMorse(val)
    setText(morseToText(val))
  }

  function swap() {
    setDirection(d => d === 'text-to-morse' ? 'morse-to-text' : 'text-to-morse')
  }

  return (
    <ToolLayout
      toolId="morse-code-converter"
      name="Morse Code Converter"
      description="Convert text to Morse code and Morse code back to text instantly."
      category="text"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Text</label>
              <CopyButton text={text} silent />
            </div>
            <Textarea
              value={text}
              onChange={e => handleTextChange(e.target.value)}
              placeholder="Type text here…"
              className="min-h-[160px]"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Morse Code</label>
              <CopyButton text={morse} silent />
            </div>
            <Textarea
              value={morse}
              onChange={e => handleMorseChange(e.target.value)}
              placeholder=".- -... -.-.  ..."
              className="min-h-[160px] font-mono text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={swap} className="gap-1.5">
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap direction
          </Button>
          <p className="text-xs text-muted-foreground">
            Words separated by <code className="bg-muted px-1 rounded">/</code>, letters by spaces
          </p>
        </div>
      </div>
    </ToolLayout>
  )
}
