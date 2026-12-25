import { useState } from 'react'
import { Globe, MapPin, Wifi, Clock, Building } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { useProcessing } from '@/hooks/useProcessing'

interface IpData {
  ip: string; city: string; region: string; country_name: string
  org: string; timezone: string; latitude: number; longitude: number
  postal: string; country_code: string
}

export default function IpInfo() {
  const [data, setData] = useState<IpData | null>(null)
  const [lookup, setLookup] = useState('')
  const { state, start, done, error } = useProcessing()

  async function handleLookup() {
    start(); setData(null)
    try {
      const target = lookup.trim() || ''
      const res = await fetch(`https://ipapi.co/${target}json/`)
      if (!res.ok) throw new Error('Lookup failed')
      const json = await res.json()
      if (json.error) throw new Error(json.reason ?? 'Lookup failed')
      setData(json); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Lookup failed') }
  }

  const rows = data ? [
    { icon: Globe, label: 'IP Address', value: data.ip },
    { icon: MapPin, label: 'Location', value: `${data.city}, ${data.region}, ${data.country_name} (${data.country_code})` },
    { icon: Building, label: 'ISP / Org', value: data.org },
    { icon: Clock, label: 'Timezone', value: data.timezone },
    { icon: MapPin, label: 'Coordinates', value: `${data.latitude}, ${data.longitude}` },
    { icon: Globe, label: 'Postal Code', value: data.postal || '—' },
  ] : []

  return (
    <ToolLayout toolId="ip-info" name="IP Info" description="Look up geolocation, ISP and timezone for any IP address or your own." category="network">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex gap-2">
            <input value={lookup} onChange={e => setLookup(e.target.value)}
              placeholder="Enter IP address or leave blank for your own IP…"
              onKeyDown={e => e.key === 'Enter' && handleLookup()}
              className="flex-1 rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono" />
            <Button onClick={handleLookup} disabled={state.status === 'processing'}>
              {state.status === 'processing' ? 'Looking up…' : 'Look up'}
            </Button>
          </div>
          {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
        </div>

        {data && (
          <div className="rounded-xl border bg-card divide-y">
            {rows.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 px-4 py-3">
                <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-xs text-muted-foreground w-28 shrink-0">{label}</span>
                <span className="text-sm font-mono flex-1 truncate">{value}</span>
                <CopyButton text={value} />
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
