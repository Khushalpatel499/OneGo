import { useState } from 'react'
import bcrypt from 'bcryptjs'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { useProcessing } from '@/hooks/useProcessing'

export default function BcryptTool() {
  const [tab, setTab] = useState<'hash' | 'verify'>('hash')
  const [input, setInput] = useState('')
  const [rounds, setRounds] = useState(10)
  const [hash, setHash] = useState('')
  const [verifyHash, setVerifyHash] = useState('')
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  async function handleHash() {
    if (!input.trim()) return
    start(); setHash('')
    try {
      const result = await bcrypt.hash(input, rounds)
      setHash(result); done()
    } catch { error('Hashing failed.') }
  }

  async function handleVerify() {
    if (!input.trim() || !verifyHash.trim()) return
    start(); setVerifyResult(null)
    try {
      const match = await bcrypt.compare(input, verifyHash)
      setVerifyResult(match); done()
    } catch { error('Invalid hash format.') }
  }

  function handleTabChange(t: 'hash' | 'verify') {
    setTab(t); setInput(''); setHash(''); setVerifyHash(''); setVerifyResult(null); reset()
  }

  return (
    <ToolLayout toolId="bcrypt-tool" name="Bcrypt Tool" description="Hash and verify passwords using bcrypt. Runs entirely in your browser — nothing is sent to a server." category="security">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['hash', 'verify'] as const).map(t => (
            <button key={t} onClick={() => handleTabChange(t)}
              className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors capitalize ${tab === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
              {t === 'hash' ? 'Hash Password' : 'Verify Password'}
            </button>
          ))}
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Password</label>
            <input type="password" value={input} onChange={e => setInput(e.target.value)}
              placeholder="Enter password…"
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          {tab === 'hash' && (
            <div>
              <label className="text-xs font-medium text-muted-foreground">Cost rounds: {rounds} ({Math.pow(2, rounds).toLocaleString()} iterations)</label>
              <input type="range" min={4} max={14} value={rounds} onChange={e => setRounds(Number(e.target.value))}
                className="w-full mt-1 accent-primary" />
              <div className="flex justify-between text-xs text-muted-foreground mt-0.5"><span>Faster (4)</span><span>Slower / Safer (14)</span></div>
            </div>
          )}

          {tab === 'verify' && (
            <div>
              <label className="text-xs font-medium text-muted-foreground">Bcrypt hash</label>
              <input value={verifyHash} onChange={e => setVerifyHash(e.target.value)}
                placeholder="$2a$10$…"
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          )}

          <Button onClick={tab === 'hash' ? handleHash : handleVerify}
            disabled={state.status === 'processing'} className="w-full">
            {state.status === 'processing' ? 'Processing…' : tab === 'hash' ? 'Generate Hash' : 'Verify'}
          </Button>
          {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
        </div>

        {tab === 'hash' && hash && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">Bcrypt hash</label>
              <CopyButton text={hash} />
            </div>
            <p className="font-mono text-sm break-all bg-muted/40 rounded-lg p-3">{hash}</p>
          </div>
        )}

        {tab === 'verify' && verifyResult !== null && (
          <div className={`rounded-xl border p-4 text-center font-semibold text-lg ${verifyResult ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'}`}>
            {verifyResult ? '✓ Password matches' : '✗ Password does not match'}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
