import { useState } from 'react'
import { Copy, CheckCircle2, RefreshCw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ')

function sentence(): string {
  const len = 8 + Math.floor(Math.random() * 10)
  const words = Array.from({ length: len }, () => WORDS[Math.floor(Math.random() * WORDS.length)])
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1)
  return words.join(' ') + '.'
}

function paragraph(): string {
  return Array.from({ length: 4 + Math.floor(Math.random() * 4) }, sentence).join(' ')
}

type Unit = 'paragraphs' | 'sentences' | 'words'

export default function LoremIpsum() {
  const [count, setCount] = useState(3)
  const [unit, setUnit] = useState<Unit>('paragraphs')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  function generate() {
    let text = ''
    if (unit === 'paragraphs') text = Array.from({ length: count }, paragraph).join('\n\n')
    else if (unit === 'sentences') text = Array.from({ length: count }, sentence).join(' ')
    else text = Array.from({ length: count }, () => WORDS[Math.floor(Math.random() * WORDS.length)]).join(' ')
    setOutput(text)
  }

  function copy() { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <ToolLayout toolId="lorem-ipsum" name="Lorem Ipsum Generator" description="Generate placeholder lorem ipsum text by paragraphs or words." category="text">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Count</label>
            <Input type="number" min={1} max={50} value={count} onChange={e => setCount(Math.max(1, Number(e.target.value)))} className="w-24" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Unit</label>
            <div className="flex gap-1">
              {(['paragraphs', 'sentences', 'words'] as Unit[]).map(u => (
                <button key={u} onClick={() => setUnit(u)}
                  className={`px-3 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${unit === u ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                  {u}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={generate}>
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Generate
          </Button>
        </div>

        {output && (
          <div className="space-y-2">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <div className="rounded-xl border bg-card p-5 text-sm leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto">
              {output}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
