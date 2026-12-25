import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { useProcessing } from '@/hooks/useProcessing'

function b64url(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}
function b64urlEncode(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}
function b64urlDecode(s: string): string {
  return atob(s.replace(/-/g, '+').replace(/_/g, '/'))
}

async function signJwt(payload: object, secret: string): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' }
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const data = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return `${data}.${b64urlEncode(sig)}`
}

async function verifyJwt(token: string, secret: string): Promise<{ valid: boolean; header: object; payload: object }> {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('Invalid JWT format')
  const [headerB64, payloadB64, sigB64] = parts
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const sigBytes = Uint8Array.from(b64urlDecode(sigB64), c => c.charCodeAt(0))
  const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(`${headerB64}.${payloadB64}`))
  const header = JSON.parse(b64urlDecode(headerB64))
  const payload = JSON.parse(b64urlDecode(payloadB64))
  return { valid, header, payload }
}

export default function JwtSignerVerifier() {
  const [tab, setTab] = useState<'sign' | 'verify'>('sign')
  const [secret, setSecret] = useState('your-secret-key')
  const [payloadStr, setPayloadStr] = useState('{\n  "sub": "1234567890",\n  "name": "John Doe",\n  "iat": 1516239022\n}')
  const [token, setToken] = useState('')
  const [verifyToken, setVerifyToken] = useState('')
  const [verifyResult, setVerifyResult] = useState<{ valid: boolean; header: object; payload: object } | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  async function handleSign() {
    start(); setToken('')
    try {
      const payload = JSON.parse(payloadStr)
      const jwt = await signJwt(payload, secret)
      setToken(jwt); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Failed') }
  }

  async function handleVerify() {
    start(); setVerifyResult(null)
    try {
      const result = await verifyJwt(verifyToken.trim(), secret)
      setVerifyResult(result); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Invalid token') }
  }

  function handleTabChange(t: 'sign' | 'verify') {
    setTab(t); setToken(''); setVerifyResult(null); reset()
  }

  return (
    <ToolLayout toolId="jwt-signer" name="JWT Signer & Verifier" description="Sign and verify JSON Web Tokens using HMAC-SHA256. Runs entirely in your browser." category="security">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['sign', 'verify'] as const).map(t => (
            <button key={t} onClick={() => handleTabChange(t)}
              className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors capitalize ${tab === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
              {t === 'sign' ? 'Sign Token' : 'Verify Token'}
            </button>
          ))}
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Secret key (HS256)</label>
            <input type="password" value={secret} onChange={e => setSecret(e.target.value)}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          {tab === 'sign' ? (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Payload (JSON)</label>
                <textarea value={payloadStr} onChange={e => setPayloadStr(e.target.value)} rows={6}
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <Button onClick={handleSign} disabled={state.status === 'processing'} className="w-full">Sign JWT</Button>
            </>
          ) : (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground">JWT token</label>
                <textarea value={verifyToken} onChange={e => setVerifyToken(e.target.value)} rows={4}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <Button onClick={handleVerify} disabled={state.status === 'processing'} className="w-full">Verify JWT</Button>
            </>
          )}
          {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
        </div>

        {tab === 'sign' && token && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">Signed JWT</label>
              <CopyButton text={token} />
            </div>
            <p className="font-mono text-xs break-all bg-muted/40 rounded-lg p-3 leading-relaxed">
              <span className="text-red-500">{token.split('.')[0]}</span>
              <span className="text-muted-foreground">.</span>
              <span className="text-violet-500">{token.split('.')[1]}</span>
              <span className="text-muted-foreground">.</span>
              <span className="text-cyan-500">{token.split('.')[2]}</span>
            </p>
          </div>
        )}

        {tab === 'verify' && verifyResult && (
          <div className="space-y-3">
            <div className={`rounded-xl border p-4 text-center font-semibold ${verifyResult.valid ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'}`}>
              {verifyResult.valid ? '✓ Signature is valid' : '✗ Signature is invalid'}
            </div>
            {[['Header', verifyResult.header], ['Payload', verifyResult.payload]].map(([label, obj]) => (
              <div key={String(label)} className="rounded-xl border bg-card p-4 space-y-1">
                <label className="text-xs font-medium text-muted-foreground">{String(label)}</label>
                <pre className="text-sm font-mono bg-muted/40 rounded-lg p-3 overflow-x-auto">{JSON.stringify(obj, null, 2)}</pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
