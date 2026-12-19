import { useState } from 'react'
import { Copy, CheckCircle2, RotateCcw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

function encodeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;')
}

function decodeHtml(str: string): string {
  const txt = document.createElement('textarea')
  txt.innerHTML = str
  return txt.value
}

export default function HtmlEntityEncoder() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  function encode() { setOutput(encodeHtml(input)) }
  function decode() { setOutput(decodeHtml(input)) }
  function copy() { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  function reset() { setInput(''); setOutput('') }

  return (
    <ToolLayout toolId="html-entity-encoder" name="HTML Entity Encoder / Decoder" description="Encode and decode HTML entities like &amp;, &lt;, &gt;." category="developer">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Input</label>
            <Textarea
              placeholder={'<div class="hello">Hello & World</div>'}
              value={input}
              onChange={e => setInput(e.target.value)}
              className="min-h-[240px] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Output</label>
            <Textarea readOnly value={output} placeholder="Result appears here…" className="min-h-[240px] text-sm bg-muted/30" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={encode} disabled={!input.trim()}>Encode</Button>
          <Button variant="outline" onClick={decode} disabled={!input.trim()}>Decode</Button>
          {output && (
            <Button variant="outline" onClick={copy}>
              {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          )}
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Reset</Button>
        </div>
      </div>
    </ToolLayout>
  )
}
