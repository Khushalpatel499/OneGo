import { useState } from 'react'
import { Copy, RotateCcw, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

export default function UrlEncoder() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function encode() {
    try { setOutput(encodeURIComponent(input)); setError('') }
    catch (e) { setError(e instanceof Error ? e.message : 'Encoding failed') }
  }

  function decode() {
    try { setOutput(decodeURIComponent(input)); setError('') }
    catch { setError('Invalid URL-encoded input.') }
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() { setInput(''); setOutput(''); setError('') }

  return (
    <ToolLayout toolId="url-encoder" name="URL Encoder / Decoder" description="Encode and decode URL components and query strings." category="developer">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Input</label>
            <Textarea placeholder="Enter URL or encoded string…" value={input} onChange={e => setInput(e.target.value)} className="min-h-[200px] text-xs" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Output</label>
            <Textarea readOnly value={output} placeholder="Result appears here…" className="min-h-[200px] text-xs bg-muted/30" />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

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
