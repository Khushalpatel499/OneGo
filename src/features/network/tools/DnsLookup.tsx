import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'

const RECORD_TYPES = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME', 'SOA', 'PTR']

interface DnsAnswer { name: string; type: number; TTL: number; data: string }
interface DnsResult { type: string; answers: DnsAnswer[] }

const TYPE_MAP: Record<number, string> = { 1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 12: 'PTR', 15: 'MX', 16: 'TXT', 28: 'AAAA' }

export default function DnsLookup() {
  const [domain, setDomain] = useState('')
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['A', 'MX', 'NS'])
  const [results, setResults] = useState<DnsResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function toggleType(t: string) {
    setSelectedTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }

  async function handleLookup() {
    if (!domain.trim()) { setError('Enter a domain name.'); return }
    setLoading(true); setError(''); setResults([])
    try {
      const all = await Promise.all(
        selectedTypes.map(async type => {
          const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain.trim())}&type=${type}`)
          const json = await res.json()
          return { type, answers: (json.Answer ?? []) as DnsAnswer[] }
        })
      )
      setResults(all.filter(r => r.answers.length > 0))
      if (all.every(r => r.answers.length === 0)) setError('No DNS records found for this domain.')
    } catch { setError('DNS lookup failed. Check the domain and try again.') }
    finally { setLoading(false) }
  }

  return (
    <ToolLayout toolId="dns-lookup" name="DNS Lookup" description="Query DNS records for any domain using Google DNS-over-HTTPS." category="network">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex gap-2">
            <input value={domain} onChange={e => setDomain(e.target.value)}
              placeholder="example.com"
              onKeyDown={e => e.key === 'Enter' && handleLookup()}
              className="flex-1 rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
            <Button onClick={handleLookup} disabled={loading}>{loading ? 'Looking up…' : 'Look up'}</Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RECORD_TYPES.map(t => (
              <button key={t} onClick={() => toggleType(t)}
                className={`px-2.5 py-1 rounded-md border text-xs font-mono font-medium transition-colors ${selectedTypes.includes(t) ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                {t}
              </button>
            ))}
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        {results.map(r => (
          <div key={r.type} className="rounded-xl border bg-card overflow-hidden">
            <div className="px-4 py-2 bg-muted/50 border-b">
              <span className="text-xs font-bold font-mono text-primary">{r.type}</span>
              <span className="text-xs text-muted-foreground ml-2">{r.answers.length} record{r.answers.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="divide-y">
              {r.answers.map((a, i) => (
                <div key={i} className="px-4 py-2.5 grid grid-cols-[1fr_auto] gap-4 text-xs font-mono">
                  <span className="truncate">{a.data}</span>
                  <span className="text-muted-foreground shrink-0">TTL {a.TTL}s · {TYPE_MAP[a.type] ?? a.type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ToolLayout>
  )
}
