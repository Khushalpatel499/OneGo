import { useState } from 'react'
import { Search, Copy, Check } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { useClipboard } from '@/hooks/useClipboard'

interface WhoisData {
  domain_name?: string | string[]
  registrar?: string
  creation_date?: string | string[]
  expiration_date?: string | string[]
  updated_date?: string | string[]
  status?: string | string[]
  name_servers?: string | string[]
  registrant_name?: string
  registrant_country?: string
  registrant_email?: string
  [key: string]: unknown
}

function fmt(v: string | string[] | undefined): string {
  if (!v) return '—'
  if (Array.isArray(v)) return v[0] ?? '—'
  return v
}

function fmtDate(v: string | string[] | undefined): string {
  const s = fmt(v)
  if (s === '—') return s
  try { return new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) }
  catch { return s }
}

export default function WhoisLookup() {
  const [domain, setDomain] = useState('')
  const [data, setData] = useState<WhoisData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { copy, copied } = useClipboard()

  async function lookup() {
    const d = domain.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '')
    if (!d) return
    setLoading(true); setError(''); setData(null)
    try {
      const res = await fetch(`https://api.whoisjsonapi.com/v1/${encodeURIComponent(d)}`, {
        headers: { 'Accept': 'application/json' }
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      setData(json)
    } catch {
      // Fallback to rdap
      try {
        const tld = d.split('.').pop()
        const rdap = await fetch(`https://rdap.org/domain/${encodeURIComponent(d)}`)
        if (!rdap.ok) throw new Error('Not found')
        const r = await rdap.json()
        const ns = r.nameservers?.map((n: { ldhName: string }) => n.ldhName) ?? []
        const events: Record<string, string> = {}
        for (const e of r.events ?? []) events[e.eventAction] = e.eventDate
        setData({
          domain_name: r.ldhName ?? d,
          registrar: r.entities?.[0]?.vcardArray?.[1]?.find((x: unknown[]) => x[0] === 'fn')?.[3] ?? '—',
          creation_date: events['registration'],
          expiration_date: events['expiration'],
          updated_date: events['last changed'],
          name_servers: ns,
          registrant_country: r.entities?.[0]?.vcardArray?.[1]?.find((x: unknown[]) => x[0] === 'adr')?.[1]?.['country-name'] ?? undefined,
          _tld: tld,
        })
      } catch {
        setError('Could not fetch WHOIS data. The domain may not exist or the registry is unavailable.')
      }
    }
    setLoading(false)
  }

  const rows = data ? [
    { label: 'Domain', value: fmt(data.domain_name) },
    { label: 'Registrar', value: fmt(data.registrar as string) },
    { label: 'Created', value: fmtDate(data.creation_date as string) },
    { label: 'Expires', value: fmtDate(data.expiration_date as string) },
    { label: 'Updated', value: fmtDate(data.updated_date as string) },
    { label: 'Name Servers', value: Array.isArray(data.name_servers) ? data.name_servers.join(', ') : fmt(data.name_servers as string) },
    { label: 'Country', value: fmt(data.registrant_country as string) },
    { label: 'Status', value: Array.isArray(data.status) ? data.status[0] : fmt(data.status as string) },
  ].filter(r => r.value && r.value !== '—') : []

  return (
    <ToolLayout toolId="whois-lookup" name="WHOIS Lookup" description="Look up domain registration info, registrar, creation and expiry dates." category="network">
      <div className="space-y-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={domain}
              onChange={e => setDomain(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && lookup()}
              placeholder="example.com"
              className="w-full pl-9 h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button onClick={lookup} disabled={loading || !domain.trim()}
            className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors">
            {loading ? 'Looking up…' : 'Lookup'}
          </button>
        </div>

        {error && <p className="text-sm text-red-500 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 px-4 py-3">{error}</p>}

        {data && rows.length > 0 && (
          <div className="rounded-xl border overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-muted/40 border-b">
              <span className="text-sm font-semibold">{fmt(data.domain_name)}</span>
              <button onClick={() => copy(rows.map(r => `${r.label}: ${r.value}`).join('\n'))}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy all'}
              </button>
            </div>
            <div className="divide-y">
              {rows.map(({ label, value }) => (
                <div key={label} className="flex items-start gap-4 px-4 py-2.5">
                  <span className="text-[12px] font-medium text-muted-foreground w-28 shrink-0 pt-0.5">{label}</span>
                  <span className="text-[13px] break-all">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
