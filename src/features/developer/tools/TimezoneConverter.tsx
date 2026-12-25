import { useState, useEffect } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Clock, Plus, X, ArrowUpDown } from 'lucide-react'

const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Dhaka',
  'Asia/Bangkok',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Australia/Sydney',
  'Pacific/Auckland',
  'Pacific/Honolulu',
  'Africa/Cairo',
  'Africa/Lagos',
  'Africa/Johannesburg',
]

const LABELS: Record<string, string> = {
  'UTC': 'UTC',
  'America/New_York': 'New York',
  'America/Chicago': 'Chicago',
  'America/Denver': 'Denver',
  'America/Los_Angeles': 'Los Angeles',
  'America/Sao_Paulo': 'São Paulo',
  'Europe/London': 'London',
  'Europe/Paris': 'Paris',
  'Europe/Berlin': 'Berlin',
  'Europe/Moscow': 'Moscow',
  'Asia/Dubai': 'Dubai',
  'Asia/Kolkata': 'Mumbai / Kolkata',
  'Asia/Dhaka': 'Dhaka',
  'Asia/Bangkok': 'Bangkok',
  'Asia/Singapore': 'Singapore',
  'Asia/Shanghai': 'Shanghai',
  'Asia/Tokyo': 'Tokyo',
  'Asia/Seoul': 'Seoul',
  'Australia/Sydney': 'Sydney',
  'Pacific/Auckland': 'Auckland',
  'Pacific/Honolulu': 'Honolulu',
  'Africa/Cairo': 'Cairo',
  'Africa/Lagos': 'Lagos',
  'Africa/Johannesburg': 'Johannesburg',
}

function formatInZone(date: Date, tz: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date)
}

function getOffset(tz: string, date: Date): string {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: tz,
    timeZoneName: 'shortOffset',
  }).formatToParts(date)
  return parts.find(p => p.type === 'timeZoneName')?.value ?? ''
}

function toLocalIso(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function TimezoneConverter() {
  const [baseTime, setBaseTime] = useState(() => toLocalIso(new Date()))
  const [baseZone, setBaseZone] = useState(() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return 'UTC' }
  })
  const [zones, setZones] = useState(['UTC', 'America/New_York', 'Europe/London', 'Asia/Kolkata'])
  const [addZone, setAddZone] = useState('')
  const [now, setNow] = useState(false)

  const date = now ? new Date() : new Date(baseTime)

  useEffect(() => {
    if (!now) return
    const t = setInterval(() => setBaseTime(toLocalIso(new Date())), 1000)
    return () => clearInterval(t)
  }, [now])

  function addTimezone() {
    if (!addZone || zones.includes(addZone)) return
    setZones(z => [...z, addZone])
    setAddZone('')
  }

  function removeZone(tz: string) {
    setZones(z => z.filter(x => x !== tz))
  }

  const isValid = !isNaN(date.getTime())

  return (
    <ToolLayout
      toolId="timezone-converter"
      name="Timezone Converter"
      description="Convert time across multiple timezones instantly using your browser's Intl API."
      category="developer"
    >
      <div className="space-y-5">
        {/* Input row */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Date & Time</label>
              <input
                type="datetime-local"
                value={baseTime}
                onChange={e => { setBaseTime(e.target.value); setNow(false) }}
                className="w-full rounded-lg border bg-background px-3 h-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Source Timezone</label>
              <select
                value={baseZone}
                onChange={e => setBaseZone(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 h-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {TIMEZONES.map(tz => (
                  <option key={tz} value={tz}>{LABELS[tz] ?? tz} ({tz})</option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-0.5">
              <button
                onClick={() => { setNow(n => !n); setBaseTime(toLocalIso(new Date())) }}
                className={`h-9 px-3 rounded-lg border text-sm font-medium transition-colors flex items-center gap-1.5 ${now ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}
              >
                <Clock className="h-3.5 w-3.5" />
                Live
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {isValid && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-3">
              <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Converted Times</p>
            </div>
            {zones.map(tz => (
              <div key={tz} className="group flex items-center gap-3 rounded-xl border bg-card px-4 py-3 card-shadow">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-semibold">{LABELS[tz] ?? tz}</span>
                    <span className="text-[11px] text-muted-foreground font-mono">{getOffset(tz, date)}</span>
                  </div>
                  <p className="text-[15px] font-mono font-medium mt-0.5 tabular-nums">{formatInZone(date, tz)}</p>
                </div>
                <button
                  onClick={() => removeZone(tz)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add timezone */}
        <div className="flex gap-2">
          <select
            value={addZone}
            onChange={e => setAddZone(e.target.value)}
            className="flex-1 rounded-lg border bg-background px-3 h-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Add a timezone…</option>
            {TIMEZONES.filter(tz => !zones.includes(tz)).map(tz => (
              <option key={tz} value={tz}>{LABELS[tz] ?? tz}</option>
            ))}
          </select>
          <button
            onClick={addTimezone}
            disabled={!addZone}
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 disabled:opacity-40 hover:opacity-90 transition-opacity"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </ToolLayout>
  )
}
