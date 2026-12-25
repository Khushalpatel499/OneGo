import { useState } from 'react'
import { Search, ShieldCheck, ShieldX, Clock } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'

interface SslInfo {
  host: string
  valid: boolean
  issuer: string
  subject: string
  validFrom: string
  validTo: string
  daysLeft: number
  protocol?: string
}

export default function SslChecker() {
  const [domain, setDomain] = useState('')
  const [result, setResult] = useState<SslInfo | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function check() {
    const host = domain.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase()
    if (!host) return
    setLoading(true); setError(''); setResult(null)
    try {
      // Use ssl-checker public API
      const res = await fetch(`https://ssl-checker.io/api/v1/check/${encodeURIComponent(host)}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data.error) throw new Error(data.error)

      const validTo = new Date(data.valid_to ?? data.expires)
      const validFrom = new Date(data.valid_from ?? data.issued)
      const daysLeft = Math.ceil((validTo.getTime() - Date.now()) / 86400000)

      setResult({
        host,
        valid: data.valid ?? daysLeft > 0,
        issuer: data.issuer ?? data.issued_by ?? '—',
        subject: data.subject ?? host,
        validFrom: validFrom.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
        validTo: validTo.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
        daysLeft,
        protocol: data.protocol,
      })
    } catch {
      // Fallback: try fetching the site and checking headers
      setError('Could not retrieve SSL info. The domain may be unreachable or the API is unavailable.')
    }
    setLoading(false)
  }

  const statusColor = result
    ? result.daysLeft > 30 ? 'text-green-600 dark:text-green-400'
    : result.daysLeft > 7 ? 'text-amber-500'
    : 'text-red-500'
  : ''

  const statusBg = result
    ? result.daysLeft > 30 ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800/30'
    : result.daysLeft > 7 ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/30'
    : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800/30'
  : ''

  return (
    <ToolLayout toolId="ssl-checker" name="SSL Certificate Checker" description="Check SSL certificate validity, expiry date and issuer for any domain." category="network">
      <div className="space-y-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={domain}
              onChange={e => setDomain(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && check()}
              placeholder="example.com"
              className="w-full pl-9 h-10 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button onClick={check} disabled={loading || !domain.trim()}
            className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors">
            {loading ? 'Checking…' : 'Check'}
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-500 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 px-4 py-3">{error}</p>
        )}

        {result && (
          <div className="space-y-4">
            {/* Status banner */}
            <div className={`rounded-xl border p-4 flex items-center gap-3 ${statusBg}`}>
              {result.daysLeft > 7
                ? <ShieldCheck className={`h-6 w-6 shrink-0 ${statusColor}`} />
                : <ShieldX className={`h-6 w-6 shrink-0 ${statusColor}`} />}
              <div>
                <p className={`font-bold text-[15px] ${statusColor}`}>
                  {result.daysLeft > 30 ? 'Valid certificate' : result.daysLeft > 0 ? 'Expiring soon' : 'Expired'}
                </p>
                <p className="text-[12px] text-muted-foreground mt-0.5">{result.host}</p>
              </div>
              <div className="ml-auto flex items-center gap-1.5 text-[13px] font-semibold tabular-nums">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className={statusColor}>{result.daysLeft > 0 ? `${result.daysLeft} days left` : 'Expired'}</span>
              </div>
            </div>

            {/* Details */}
            <div className="rounded-xl border overflow-hidden">
              {[
                { label: 'Domain', value: result.host },
                { label: 'Issuer', value: result.issuer },
                { label: 'Valid from', value: result.validFrom },
                { label: 'Valid to', value: result.validTo },
                result.protocol ? { label: 'Protocol', value: result.protocol } : null,
              ].filter(Boolean).map(row => (
                <div key={row!.label} className="flex items-center gap-4 px-4 py-2.5 border-b last:border-0">
                  <span className="text-[12px] font-medium text-muted-foreground w-24 shrink-0">{row!.label}</span>
                  <span className="text-[13px]">{row!.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
