import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { CopyButton } from '@/components/common/CopyButton'

interface ParsedUrl {
  protocol: string
  username: string
  password: string
  hostname: string
  port: string
  pathname: string
  search: string
  hash: string
  params: [string, string][]
}

function parseUrl(raw: string): ParsedUrl | null {
  try {
    const u = new URL(raw.includes('://') ? raw : `https://${raw}`)
    return {
      protocol: u.protocol.replace(':', ''),
      username: u.username,
      password: u.password,
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      search: u.search,
      hash: u.hash.replace('#', ''),
      params: [...u.searchParams.entries()],
    }
  } catch {
    return null
  }
}

const EXAMPLES = [
  'https://user:pass@example.com:8080/path/to/page?foo=bar&baz=qux#section',
  'https://api.github.com/repos/owner/repo/issues?state=open&per_page=30',
]

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-2.5 border-b last:border-0">
      <span className="text-xs font-mono text-muted-foreground w-24 shrink-0 pt-0.5">{label}</span>
      <span className="text-sm font-mono break-all flex-1">{value}</span>
      <CopyButton text={value} size="sm" silent />
    </div>
  )
}

export default function UrlParser() {
  const [input, setInput] = useState(EXAMPLES[0])
  const parsed = parseUrl(input)

  return (
    <ToolLayout
      toolId="url-parser"
      name="URL Parser"
      description="Break any URL into its components — protocol, host, path, query params and hash."
      category="developer"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">URL</label>
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="https://example.com/path?key=value#hash"
            className="font-mono text-sm"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {EXAMPLES.map(ex => (
            <button
              key={ex}
              onClick={() => setInput(ex)}
              className="text-xs text-primary hover:underline truncate max-w-[200px]"
            >
              {ex.slice(0, 40)}…
            </button>
          ))}
        </div>

        {parsed ? (
          <div className="rounded-xl border bg-card px-4 divide-y-0">
            <Row label="protocol" value={parsed.protocol} />
            <Row label="hostname" value={parsed.hostname} />
            <Row label="port" value={parsed.port} />
            <Row label="username" value={parsed.username} />
            <Row label="password" value={parsed.password} />
            <Row label="pathname" value={parsed.pathname} />
            <Row label="hash" value={parsed.hash} />
            {parsed.params.length > 0 && (
              <div className="py-2.5">
                <p className="text-xs font-mono text-muted-foreground mb-2">query params</p>
                <div className="space-y-1.5">
                  {parsed.params.map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-1.5 text-sm font-mono">
                      <span className="text-primary">{k}</span>
                      <span className="text-muted-foreground">=</span>
                      <span className="flex-1 break-all">{v}</span>
                      <CopyButton text={v} size="sm" silent />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          input.trim() && <p className="text-sm text-destructive">Invalid URL</p>
        )}
      </div>
    </ToolLayout>
  )
}
