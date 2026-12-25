import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'

interface Analysis {
  score: number
  label: string
  entropy: number
  crackTime: string
  checks: { label: string; pass: boolean }[]
}

function analyze(pwd: string): Analysis {
  const checks = [
    { label: 'At least 8 characters', pass: pwd.length >= 8 },
    { label: 'At least 12 characters', pass: pwd.length >= 12 },
    { label: 'Uppercase letter', pass: /[A-Z]/.test(pwd) },
    { label: 'Lowercase letter', pass: /[a-z]/.test(pwd) },
    { label: 'Number', pass: /[0-9]/.test(pwd) },
    { label: 'Special character', pass: /[^A-Za-z0-9]/.test(pwd) },
  ]
  let pool = 0
  if (/[a-z]/.test(pwd)) pool += 26
  if (/[A-Z]/.test(pwd)) pool += 26
  if (/[0-9]/.test(pwd)) pool += 10
  if (/[^A-Za-z0-9]/.test(pwd)) pool += 32
  const entropy = pool > 0 ? Math.log2(pool) * pwd.length : 0
  const score = checks.filter(c => c.pass).length

  const guessesPerSec = 1e10
  const combinations = Math.pow(2, entropy)
  const seconds = combinations / guessesPerSec / 2
  let crackTime = ''
  if (seconds < 1) crackTime = 'Instantly'
  else if (seconds < 60) crackTime = `${Math.round(seconds)} seconds`
  else if (seconds < 3600) crackTime = `${Math.round(seconds / 60)} minutes`
  else if (seconds < 86400) crackTime = `${Math.round(seconds / 3600)} hours`
  else if (seconds < 31536000) crackTime = `${Math.round(seconds / 86400)} days`
  else if (seconds < 3.15e9) crackTime = `${Math.round(seconds / 31536000)} years`
  else crackTime = 'Centuries'

  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong', 'Excellent']
  return { score, label: labels[Math.min(score, labels.length - 1)], entropy: Math.round(entropy), crackTime, checks }
}

const SCORE_COLORS = ['bg-red-500', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-lime-400', 'bg-green-400', 'bg-emerald-500']
const LABEL_COLORS = ['text-red-500', 'text-red-400', 'text-orange-400', 'text-yellow-500', 'text-lime-500', 'text-green-500', 'text-emerald-500']

export default function PasswordStrengthChecker() {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const result = password ? analyze(password) : null

  return (
    <ToolLayout toolId="password-strength-checker" name="Password Strength Checker" description="Analyze password strength, entropy and estimated crack time instantly." category="security">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter a password to analyze…"
              className="w-full rounded-md border bg-background px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono"
            />
            <button onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {result && (
            <>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Strength</span>
                  <span className={`font-semibold ${LABEL_COLORS[Math.min(result.score, LABEL_COLORS.length - 1)]}`}>{result.label}</span>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < result.score ? SCORE_COLORS[Math.min(result.score, SCORE_COLORS.length - 1)] : 'bg-muted'}`} />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Entropy</p>
                  <p className="font-bold text-lg">{result.entropy} <span className="text-xs font-normal text-muted-foreground">bits</span></p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Crack time</p>
                  <p className="font-bold text-lg truncate">{result.crackTime}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                {result.checks.map(c => (
                  <div key={c.label} className="flex items-center gap-2 text-sm">
                    <span className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${c.pass ? 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}>
                      {c.pass ? '✓' : '·'}
                    </span>
                    <span className={c.pass ? '' : 'text-muted-foreground'}>{c.label}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
