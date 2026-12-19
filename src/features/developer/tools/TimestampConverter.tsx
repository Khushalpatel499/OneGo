import { useState, useEffect } from 'react'
import { Copy, CheckCircle2, RefreshCw } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface Converted {
  utc: string; local: string; iso: string; relative: string
  date: string; time: string; dayOfWeek: string; unix: number
}

function convert(ts: number): Converted {
  const d = new Date(ts * 1000)
  const now = Date.now()
  const diffSec = Math.round((now - ts * 1000) / 1000)
  const abs = Math.abs(diffSec)
  const future = diffSec < 0
  const relative = abs < 60 ? 'just now'
    : abs < 3600 ? `${Math.round(abs / 60)} min ${future ? 'from now' : 'ago'}`
    : abs < 86400 ? `${Math.round(abs / 3600)} hr ${future ? 'from now' : 'ago'}`
    : `${Math.round(abs / 86400)} days ${future ? 'from now' : 'ago'}`

  return {
    unix: ts,
    utc: d.toUTCString(),
    local: d.toLocaleString(),
    iso: d.toISOString(),
    relative,
    date: d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
    time: d.toLocaleTimeString(),
    dayOfWeek: d.toLocaleDateString(undefined, { weekday: 'long' }),
  }
}

function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  function copy() { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={copy}>
      {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-mono text-sm font-medium break-all">{value}</p>
      </div>
      <CopyBtn value={value} />
    </div>
  )
}

export default function TimestampConverter() {
  const [input, setInput] = useState(String(Math.floor(Date.now() / 1000)))
  const [mode, setMode] = useState<'unix-to-date' | 'date-to-unix'>('unix-to-date')
  const [dateInput, setDateInput] = useState(new Date().toISOString().slice(0, 16))
  const [result, setResult] = useState<Converted | null>(null)
  const [error, setError] = useState('')

  useEffect(() => { handleConvert() }, [])

  function handleConvert() {
    setError('')
    try {
      if (mode === 'unix-to-date') {
        const ts = Number(input.trim())
        if (isNaN(ts)) throw new Error('Invalid Unix timestamp')
        // Handle milliseconds automatically
        const normalized = ts > 1e12 ? Math.floor(ts / 1000) : ts
        setResult(convert(normalized))
      } else {
        const d = new Date(dateInput)
        if (isNaN(d.getTime())) throw new Error('Invalid date')
        setResult(convert(Math.floor(d.getTime() / 1000)))
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Conversion failed')
      setResult(null)
    }
  }

  function useNow() {
    const now = Math.floor(Date.now() / 1000)
    setInput(String(now))
    setResult(convert(now))
    setError('')
  }

  return (
    <ToolLayout toolId="timestamp-converter" name="Timestamp Converter" description="Convert Unix timestamps to human-readable dates and vice versa." category="developer">
      <div className="space-y-4">
        {/* Mode toggle */}
        <div className="flex gap-1 rounded-lg border p-1 w-fit">
          {(['unix-to-date', 'date-to-unix'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}>
              {m === 'unix-to-date' ? 'Unix → Date' : 'Date → Unix'}
            </button>
          ))}
        </div>

        {mode === 'unix-to-date' ? (
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Unix timestamp (seconds or ms)"
              className="font-mono"
            />
            <Button variant="outline" onClick={useNow} title="Use current time">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button onClick={handleConvert}>Convert</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input
              type="datetime-local"
              value={dateInput}
              onChange={e => setDateInput(e.target.value)}
              className="font-mono"
            />
            <Button onClick={handleConvert}>Convert</Button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <div className="space-y-2">
            <Row label="Unix timestamp" value={String(result.unix)} />
            <Row label="ISO 8601" value={result.iso} />
            <Row label="UTC" value={result.utc} />
            <Row label="Local time" value={result.local} />
            <Row label="Date" value={result.date} />
            <Row label="Time" value={result.time} />
            <Row label="Day of week" value={result.dayOfWeek} />
            <div className="rounded-lg border bg-primary/5 px-3 py-2.5 text-sm">
              <span className="text-muted-foreground">Relative: </span>
              <span className="font-medium">{result.relative}</span>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
