import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const

async function hashText(text: string, algo: string): Promise<string> {
  const buf = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest(algo, buf)
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  function copy() { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <Button variant="ghost" size="sm" className="h-6 text-xs shrink-0" onClick={copy}>
      {copied ? <CheckCircle2 className="h-3 w-3 mr-1 text-green-500" /> : <Copy className="h-3 w-3 mr-1" />}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  )
}

export default function StringHash() {
  const [input, setInput] = useState('')
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function generate() {
    if (!input.trim()) return
    setLoading(true)
    const results: Record<string, string> = {}
    for (const algo of ALGOS) {
      results[algo] = await hashText(input, algo)
    }
    setHashes(results)
    setLoading(false)
  }

  function reset() { setInput(''); setHashes({}) }

  return (
    <ToolLayout toolId="string-hash" name="String Hash Generator" description="Generate SHA-1, SHA-256, SHA-384 and SHA-512 hashes from any text." category="developer">
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Input text</label>
          <Textarea
            placeholder="Type or paste text to hash…"
            value={input}
            onChange={e => { setInput(e.target.value); setHashes({}) }}
            className="min-h-[120px] text-sm"
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={generate} disabled={!input.trim() || loading} className="flex-1">
            {loading ? 'Hashing…' : 'Generate Hashes'}
          </Button>
          <Button variant="ghost" onClick={reset}>Reset</Button>
        </div>

        {Object.keys(hashes).length > 0 && (
          <div className="space-y-2">
            {ALGOS.map(algo => (
              <div key={algo} className="rounded-xl border bg-card p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-muted-foreground">{algo}</span>
                  <CopyBtn value={hashes[algo]} />
                </div>
                <p className="font-mono text-xs break-all text-foreground">{hashes[algo]}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
