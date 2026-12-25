import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

interface ParsedUA {
  browser: string; browserVersion: string
  os: string; osVersion: string
  device: string; engine: string; raw: string
}

function parseUA(ua: string): ParsedUA {
  const browser = (() => {
    if (/Edg\//.test(ua)) return 'Microsoft Edge'
    if (/OPR\/|Opera/.test(ua)) return 'Opera'
    if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) return 'Chrome'
    if (/Firefox\//.test(ua)) return 'Firefox'
    if (/Safari\//.test(ua) && !/Chrome/.test(ua)) return 'Safari'
    if (/MSIE|Trident/.test(ua)) return 'Internet Explorer'
    return 'Unknown'
  })()

  const browserVersion = (() => {
    const m = ua.match(/(?:Edg|OPR|Chrome|Firefox|Safari|Version)\/([0-9.]+)/)
    return m?.[1] ?? '—'
  })()

  const os = (() => {
    if (/Windows NT/.test(ua)) return 'Windows'
    if (/Mac OS X/.test(ua)) return 'macOS'
    if (/Android/.test(ua)) return 'Android'
    if (/iPhone|iPad/.test(ua)) return 'iOS'
    if (/Linux/.test(ua)) return 'Linux'
    return 'Unknown'
  })()

  const osVersion = (() => {
    const m = ua.match(/(?:Windows NT|Android|OS X|CPU OS|CPU iPhone OS) ([0-9._]+)/)
    return m?.[1]?.replace(/_/g, '.') ?? '—'
  })()

  const device = /Mobile|Android|iPhone/.test(ua) ? 'Mobile' : /iPad|Tablet/.test(ua) ? 'Tablet' : 'Desktop'

  const engine = (() => {
    if (/Gecko\//.test(ua) && !/like Gecko/.test(ua)) return 'Gecko'
    if (/AppleWebKit\//.test(ua)) return 'WebKit / Blink'
    if (/Trident\//.test(ua)) return 'Trident'
    return 'Unknown'
  })()

  return { browser, browserVersion, os, osVersion, device, engine, raw: ua }
}

export default function UserAgentParser() {
  const [ua, setUa] = useState(() => navigator.userAgent)
  const parsed = parseUA(ua)

  const rows = [
    { label: 'Browser', value: `${parsed.browser} ${parsed.browserVersion}` },
    { label: 'OS', value: `${parsed.os} ${parsed.osVersion}` },
    { label: 'Device', value: parsed.device },
    { label: 'Engine', value: parsed.engine },
  ]

  return (
    <ToolLayout toolId="user-agent-parser" name="User Agent Parser" description="Parse browser, OS, device and engine from any User-Agent string." category="network">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <label className="text-xs font-medium text-muted-foreground">User-Agent string</label>
          <textarea value={ua} onChange={e => setUa(e.target.value)} rows={3}
            className="w-full rounded-md border bg-background px-3 py-2 text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
          <button onClick={() => setUa(navigator.userAgent)} className="text-xs text-primary hover:underline">Use my browser's UA</button>
        </div>

        <div className="rounded-xl border bg-card divide-y">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between px-4 py-3">
              <span className="text-xs text-muted-foreground w-20 shrink-0">{label}</span>
              <span className="text-sm font-medium flex-1">{value}</span>
              <CopyButton text={value} />
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  )
}
