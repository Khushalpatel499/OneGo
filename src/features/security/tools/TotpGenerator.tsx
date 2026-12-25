import { useState, useEffect, useCallback } from 'react'
import * as OTPAuth from 'otpauth'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'

function generateSecret(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  return Array.from(crypto.getRandomValues(new Uint8Array(20)))
    .map(b => chars[b % 32]).join('')
}

export default function TotpGenerator() {
  const [secret, setSecret] = useState(generateSecret)
  const [issuer, setIssuer] = useState('MyApp')
  const [account, setAccount] = useState('user@example.com')
  const [token, setToken] = useState('')
  const [remaining, setRemaining] = useState(30)
  const [error, setError] = useState('')

  const compute = useCallback(() => {
    try {
      const totp = new OTPAuth.TOTP({ issuer, label: account, algorithm: 'SHA1', digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(secret) })
      setToken(totp.generate())
      setError('')
    } catch {
      setToken(''); setError('Invalid Base32 secret key.')
    }
  }, [secret, issuer, account])

  useEffect(() => {
    compute()
    const tick = () => {
      const secs = 30 - (Math.floor(Date.now() / 1000) % 30)
      setRemaining(secs)
      if (secs === 30) compute()
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [compute])

  const progress = (remaining / 30) * 100
  const urgent = remaining <= 5

  return (
    <ToolLayout toolId="totp-generator" name="TOTP Generator" description="Generate time-based one-time passwords (RFC 6238) like Google Authenticator. Nothing leaves your browser." category="security">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Secret key (Base32)</label>
            <div className="mt-1 flex gap-2">
              <input value={secret} onChange={e => setSecret(e.target.value.toUpperCase().replace(/\s/g, ''))}
                className="flex-1 rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
              <Button variant="outline" size="sm" onClick={() => setSecret(generateSecret())}>New</Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Issuer</label>
              <input value={issuer} onChange={e => setIssuer(e.target.value)}
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Account</label>
              <input value={account} onChange={e => setAccount(e.target.value)}
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        {token && (
          <div className="rounded-xl border bg-card p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-4">
              <span className="text-5xl font-extrabold tracking-[0.2em] tabular-nums font-mono">
                {token.slice(0, 3)} {token.slice(3)}
              </span>
              <CopyButton text={token} />
            </div>

            {/* Progress bar */}
            <div className="space-y-1">
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-1000 ${urgent ? 'bg-red-500' : 'bg-primary'}`}
                  style={{ width: `${progress}%` }} />
              </div>
              <p className={`text-xs font-medium ${urgent ? 'text-red-500' : 'text-muted-foreground'}`}>
                Refreshes in {remaining}s
              </p>
            </div>

            <p className="text-xs text-muted-foreground">SHA-1 · 6 digits · 30s period</p>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
