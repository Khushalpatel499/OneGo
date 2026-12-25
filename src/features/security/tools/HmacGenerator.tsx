import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'

const ALGOS = ['SHA-256', 'SHA-384', 'SHA-512'] as const
type Algo = typeof ALGOS[number]

async function hmac(message: string, secret: string, algo: Algo): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: algo }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function HmacGenerator() {
  const [message, setMessage] = useState('')
  const [secret, setSecret] = useState('')
  const [algo, setAlgo] = useState<Algo>('SHA-256')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  async function handleGenerate() {
    if (!message.trim() || !secret.trim()) { setError('Message and secret key are required.'); return }
    setError('')
    try { setResult(await hmac(message, secret, algo)) }
    catch { setError('HMAC generation failed.') }
  }

  return (
    <ToolLayout toolId="hmac-generator" name="HMAC Generator" description="Generate HMAC signatures using SHA-256, SHA-384 or SHA-512. Runs entirely in your browser." category="security">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Message</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} rows={4}
              placeholder="Enter message to sign…"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Secret Key</label>
            <input type="text" value={secret} onChange={e => setSecret(e.target.value)}
              placeholder="Enter secret key…"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex gap-2">
            {ALGOS.map(a => (
              <button key={a} onClick={() => setAlgo(a)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${algo === a ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                {a}
              </button>
            ))}
          </div>
          <Button onClick={handleGenerate} className="w-full">Generate HMAC</Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        {result && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">HMAC ({algo})</label>
              <CopyButton text={result} />
            </div>
            <p className="font-mono text-xs break-all bg-muted/30 rounded-lg p-3 select-all">{result}</p>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
