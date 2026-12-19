import { useState } from 'react'
import { Eye, EyeOff, ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface Check { label: string; pass: boolean }

interface Analysis {
  score: number        // 0–5
  label: string
  color: string
  barColor: string
  checks: Check[]
  entropy: number
  crackTime: string
}

function estimateCrackTime(entropy: number): string {
  // Assume 10 billion guesses/sec (GPU cluster)
  const guesses = Math.pow(2, entropy)
  const secs = guesses / 1e10
  if (secs < 1) return 'Instant'
  if (secs < 60) return `${Math.round(secs)} seconds`
  if (secs < 3600) return `${Math.round(secs / 60)} minutes`
  if (secs < 86400) return `${Math.round(secs / 3600)} hours`
  if (secs < 31536000) return `${Math.round(secs / 86400)} days`
  if (secs < 3153600000) return `${Math.round(secs / 31536000)} years`
  return 'Centuries'
}

function analyze(pwd: string): Analysis {
  const checks: Check[] = [
    { label: 'At least 8 characters', pass: pwd.length >= 8 },
    { label: 'At least 12 characters', pass: pwd.length >= 12 },
    { label: 'Uppercase letters (A–Z)', pass: /[A-Z]/.test(pwd) },
    { label: 'Lowercase letters (a–z)', pass: /[a-z]/.test(pwd) },
    { label: 'Numbers (0–9)', pass: /[0-9]/.test(pwd) },
    { label: 'Special characters (!@#…)', pass: /[^A-Za-z0-9]/.test(pwd) },
    { label: 'No common patterns', pass: !/^(password|123456|qwerty|abc|letmein|admin)/i.test(pwd) },
    { label: 'No repeated characters (aaa)', pass: !/(.)\1{2,}/.test(pwd) },
  ]

  const score = Math.min(5, checks.filter(c => c.pass).length)

  // Entropy: log2(charset^length)
  let charset = 0
  if (/[a-z]/.test(pwd)) charset += 26
  if (/[A-Z]/.test(pwd)) charset += 26
  if (/[0-9]/.test(pwd)) charset += 10
  if (/[^A-Za-z0-9]/.test(pwd)) charset += 32
  const entropy = charset > 0 ? Math.log2(Math.pow(charset, pwd.length)) : 0

  const levels = [
    { label: 'Very Weak', color: 'text-red-600 dark:text-red-400', barColor: 'bg-red-500' },
    { label: 'Weak',      color: 'text-orange-600 dark:text-orange-400', barColor: 'bg-orange-500' },
    { label: 'Fair',      color: 'text-yellow-600 dark:text-yellow-400', barColor: 'bg-yellow-500' },
    { label: 'Good',      color: 'text-blue-600 dark:text-blue-400', barColor: 'bg-blue-500' },
    { label: 'Strong',    color: 'text-green-600 dark:text-green-400', barColor: 'bg-green-500' },
    { label: 'Very Strong', color: 'text-emerald-600 dark:text-emerald-400', barColor: 'bg-emerald-500' },
  ]

  return { score, ...levels[score], checks, entropy: Math.round(entropy), crackTime: estimateCrackTime(entropy) }
}

const StrengthIcon = ({ score }: { score: number }) => {
  if (score <= 1) return <ShieldX className="h-5 w-5 text-red-500" />
  if (score <= 3) return <ShieldAlert className="h-5 w-5 text-yellow-500" />
  return <ShieldCheck className="h-5 w-5 text-green-500" />
}

export default function PasswordStrengthChecker() {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)

  const result = password ? analyze(password) : null

  return (
    <ToolLayout toolId="password-strength" name="Password Strength Checker" description="Analyze password strength, entropy and estimated crack time instantly." category="developer">
      <div className="space-y-4">
        {/* Input */}
        <div className="relative">
          <Input
            type={show ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter a password to analyze…"
            className="pr-10 font-mono text-base h-12"
            autoComplete="off"
          />
          <button
            onClick={() => setShow(s => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {result && (
          <div className="space-y-4">
            {/* Strength bar */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StrengthIcon score={result.score} />
                  <span className={cn('font-semibold', result.color)}>{result.label}</span>
                </div>
                <span className="text-xs text-muted-foreground">{result.score}/5</span>
              </div>

              <div className="flex gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <div
                    key={i}
                    className={cn('h-2 flex-1 rounded-full transition-colors', i < result.score ? result.barColor : 'bg-muted')}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg bg-muted/40 px-3 py-2">
                  <p className="text-xs text-muted-foreground">Entropy</p>
                  <p className="font-mono font-semibold">{result.entropy} bits</p>
                </div>
                <div className="rounded-lg bg-muted/40 px-3 py-2">
                  <p className="text-xs text-muted-foreground">Crack time (GPU)</p>
                  <p className="font-mono font-semibold">{result.crackTime}</p>
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="rounded-xl border bg-card p-4 space-y-2">
              <p className="text-sm font-medium mb-3">Requirements</p>
              {result.checks.map(c => (
                <div key={c.label} className="flex items-center gap-2.5 text-sm">
                  <div className={cn('h-4 w-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold',
                    c.pass ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-muted text-muted-foreground'
                  )}>
                    {c.pass ? '✓' : '·'}
                  </div>
                  <span className={c.pass ? '' : 'text-muted-foreground'}>{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!password && (
          <div className="rounded-xl border border-dashed bg-muted/20 p-8 text-center text-sm text-muted-foreground">
            Type a password above to see its strength analysis
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
