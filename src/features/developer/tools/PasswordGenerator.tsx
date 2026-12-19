import { useState, useCallback } from 'react'
import { Copy, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const CHARS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
}

function getStrength(pwd: string): { label: string; color: string; width: string } {
  let score = 0
  if (pwd.length >= 8) score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++
  if (score <= 2) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' }
  if (score === 3) return { label: 'Fair', color: 'bg-yellow-500', width: 'w-2/4' }
  if (score === 4) return { label: 'Strong', color: 'bg-blue-500', width: 'w-3/4' }
  return { label: 'Very strong', color: 'bg-green-500', width: 'w-full' }
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(16)
  const [opts, setOpts] = useState({ upper: true, lower: true, numbers: true, symbols: true })
  const [password, setPassword] = useState('')
  const [copied, setCopied] = useState(false)

  const generate = useCallback(() => {
    const charset = Object.entries(opts).filter(([, v]) => v).map(([k]) => CHARS[k as keyof typeof CHARS]).join('')
    if (!charset) return
    const arr = new Uint32Array(length)
    crypto.getRandomValues(arr)
    setPassword(Array.from(arr).map(n => charset[n % charset.length]).join(''))
  }, [length, opts])

  function copy() {
    navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const strength = password ? getStrength(password) : null

  return (
    <ToolLayout toolId="password-generator" name="Password Generator" description="Generate strong, random passwords with custom rules." category="developer">
      <div className="space-y-5">
        {/* Password display */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-lg tracking-widest break-all flex-1 min-h-[28px]">
              {password || <span className="text-muted-foreground text-sm">Click generate…</span>}
            </span>
            <div className="flex gap-2 shrink-0">
              {password && (
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={copy}>
                  {copied ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              )}
              <Button size="icon" className="h-8 w-8" onClick={generate}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {strength && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div className={cn('h-full rounded-full transition-all', strength.color, strength.width)} />
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3 w-3" />{strength.label}
              </div>
            </div>
          )}
        </div>

        {/* Options */}
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Length</span>
              <span className="text-muted-foreground font-mono">{length}</span>
            </div>
            <input type="range" min={4} max={128} value={length} onChange={e => setLength(Number(e.target.value))} className="w-full accent-primary" />
            <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>4</span><span>128</span></div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(opts) as (keyof typeof opts)[]).map(key => (
              <label key={key} className="flex items-center gap-2 text-sm cursor-pointer rounded-lg border px-3 py-2 hover:bg-accent transition-colors">
                <input type="checkbox" checked={opts[key]} onChange={e => setOpts(o => ({ ...o, [key]: e.target.checked }))} className="accent-primary" />
                <span className="capitalize">{key}</span>
                <span className="text-xs text-muted-foreground ml-auto font-mono">{CHARS[key].slice(0, 6)}…</span>
              </label>
            ))}
          </div>
        </div>

        <Button onClick={generate} className="w-full" size="lg">
          <RefreshCw className="h-4 w-4 mr-2" />Generate Password
        </Button>
      </div>
    </ToolLayout>
  )
}
