import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { useProcessing } from '@/hooks/useProcessing'

interface HeaderRow { name: string; value: string }

export default function HttpHeadersInspector() {
  const [url, setUrl] = useState('')
  const [headers, setHeaders] = useState<HeaderRow[]>([])
  const [status, setStatus] = useState('')
  const { state, start, done, error } = useProcessing()

  async function handleFetch() {
    if (!url.trim()) { error('Enter a URL.'); return }
    start(); setHeaders([]); setStatus('')
    try {
      const target = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`
      const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(target)}`)
      if (!res.ok) throw new Error('Request failed')
      const rows: HeaderRow[] = []
      res.headers.forEach((value, name) => rows.push({ name, value }))
      setHeaders(rows)
      setStatus(`${res.status} ${res.statusText}`)
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Request failed') }
  }

  return (
    <ToolLayout toolId="http-headers-inspector" name="HTTP Headers Inspector" description="Inspect response headers for any URL via a CORS proxy." category="network">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex gap-2">
            <input value={url} onChange={e => setUrl(e.target.value)}
              placeholder="https://example.com"
              onKeyDown={e => e.key === 'Enter' && handleFetch()}
              className="flex-1 rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
            <Button onClick={handleFetch} disabled={state.status === 'processing'}>
              {state.status === 'processing' ? 'Fetching…' : 'Fetch'}
            </Button>
          </div>
          {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
        </div>

        {headers.length > 0 && (
          <div className="rounded-xl border bg-card overflow-hidden">
            {status && (
              <div className="px-4 py-2 bg-muted/50 border-b flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-green-600 dark:text-green-400">{status}</span>
                <span className="text-xs text-muted-foreground">{headers.length} headers</span>
              </div>
            )}
            <div className="divide-y max-h-[60vh] overflow-y-auto scrollbar-thin">
              {headers.map(({ name, value }) => (
                <div key={name} className="px-4 py-2.5 grid grid-cols-[180px_1fr_auto] gap-3 items-start text-xs">
                  <span className="font-mono font-semibold text-primary truncate">{name}</span>
                  <span className="font-mono text-muted-foreground break-all">{value}</span>
                  <CopyButton text={value} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
