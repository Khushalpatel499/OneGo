import { useState } from 'react'
import { Copy, CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface JwtParts { header: object; payload: object; signature: string; isExpired: boolean; expiresAt: string | null }

function decodeJwt(token: string): JwtParts {
  const parts = token.trim().split('.')
  if (parts.length !== 3) throw new Error('Invalid JWT: must have 3 parts separated by dots.')
  const decode = (str: string) => JSON.parse(atob(str.replace(/-/g, '+').replace(/_/g, '/')))
  const header = decode(parts[0])
  const payload = decode(parts[1])
  const exp = (payload as Record<string, unknown>).exp
  const expiresAt = exp ? new Date(Number(exp) * 1000).toLocaleString() : null
  const isExpired = exp ? Date.now() > Number(exp) * 1000 : false
  return { header, payload, signature: parts[2], isExpired, expiresAt }
}

function JsonBlock({ label, data, onCopy }: { label: string; data: object; onCopy: (s: string) => void }) {
  const str = JSON.stringify(data, null, 2)
  const [copied, setCopied] = useState(false)
  function copy() { onCopy(str); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/50">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</span>
        <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={copy}>
          {copied ? <CheckCircle2 className="h-3 w-3 mr-1 text-green-500" /> : <Copy className="h-3 w-3 mr-1" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <pre className="px-4 py-3 text-xs font-mono overflow-auto max-h-48 whitespace-pre-wrap break-all">{str}</pre>
    </div>
  )
}

export default function JwtDecoder() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<JwtParts | null>(null)
  const [error, setError] = useState('')

  function decode() {
    try { setResult(decodeJwt(input)); setError('') }
    catch (e) { setError(e instanceof Error ? e.message : 'Invalid JWT'); setResult(null) }
  }

  function reset() { setInput(''); setResult(null); setError('') }

  function copyToClipboard(s: string) { navigator.clipboard.writeText(s) }

  return (
    <ToolLayout toolId="jwt-decoder" name="JWT Decoder" description="Decode and inspect JWT token header and payload." category="developer">
      <div className="space-y-4">
        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          This tool only decodes the token. It does not verify the signature. Never paste production tokens into any online tool.
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">JWT Token</label>
          <Textarea
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            value={input}
            onChange={e => setInput(e.target.value)}
            className="min-h-[100px] text-xs font-mono"
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex gap-2">
          <Button onClick={decode} disabled={!input.trim()} className="flex-1">Decode JWT</Button>
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Reset</Button>
        </div>

        {result && (
          <div className="space-y-3">
            {result.expiresAt && (
              <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${result.isExpired ? 'bg-destructive/10 text-destructive border border-destructive/30' : 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900'}`}>
                {result.isExpired ? '⚠ Token expired' : '✓ Token valid'} · Expires: {result.expiresAt}
              </div>
            )}
            <JsonBlock label="Header" data={result.header} onCopy={copyToClipboard} />
            <JsonBlock label="Payload" data={result.payload} onCopy={copyToClipboard} />
            <div className="rounded-xl border bg-card overflow-hidden">
              <div className="px-4 py-2 border-b bg-muted/50">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Signature</span>
              </div>
              <p className="px-4 py-3 text-xs font-mono break-all text-muted-foreground">{result.signature}</p>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
