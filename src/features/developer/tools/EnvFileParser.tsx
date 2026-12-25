import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'
import { Eye, EyeOff, Download, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EnvEntry {
  key: string
  value: string
  comment: string
  isSecret: boolean
  type: 'string' | 'number' | 'boolean' | 'url' | 'empty'
}

const SECRET_PATTERNS = /secret|password|passwd|token|key|api_key|apikey|auth|credential|private|cert|jwt|oauth|access|refresh/i
const URL_PATTERN = /^https?:\/\//i

function detectType(value: string): EnvEntry['type'] {
  if (!value) return 'empty'
  if (value === 'true' || value === 'false') return 'boolean'
  if (!isNaN(Number(value)) && value.trim() !== '') return 'number'
  if (URL_PATTERN.test(value)) return 'url'
  return 'string'
}

function parseEnv(raw: string): EnvEntry[] {
  const entries: EnvEntry[] = []
  let pendingComment = ''

  for (const line of raw.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) { pendingComment = ''; continue }
    if (trimmed.startsWith('#')) { pendingComment = trimmed.slice(1).trim(); continue }

    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) { pendingComment = ''; continue }

    const key = trimmed.slice(0, eqIdx).trim()
    let value = trimmed.slice(eqIdx + 1).trim()

    // Strip inline comment
    let comment = pendingComment
    const inlineComment = value.match(/\s+#\s+(.+)$/)
    if (inlineComment) { comment = comment || inlineComment[1]; value = value.slice(0, inlineComment.index).trim() }

    // Strip quotes
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }

    entries.push({
      key,
      value,
      comment,
      isSecret: SECRET_PATTERNS.test(key),
      type: detectType(value),
    })
    pendingComment = ''
  }
  return entries
}

const TYPE_COLORS: Record<EnvEntry['type'], string> = {
  string: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  number: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400',
  boolean: 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400',
  url: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  empty: 'bg-muted text-muted-foreground',
}

const SAMPLE = `# Application
APP_NAME=MyApp
APP_ENV=production
APP_PORT=3000
DEBUG=false

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/mydb
DB_PASSWORD=super_secret_password_123

# Auth
JWT_SECRET=eyJhbGciOiJIUzI1NiJ9.secret
API_KEY=sk-1234567890abcdef
OAUTH_CLIENT_ID=client_id_here

# External services
STRIPE_SECRET_KEY=sk_live_abcdef123456
SENDGRID_API_KEY=SG.abcdef.xyz
REDIS_URL=redis://localhost:6379
`

export default function EnvFileParser() {
  const [input, setInput] = useState(SAMPLE.trim())
  const [maskSecrets, setMaskSecrets] = useState(true)
  const [search, setSearch] = useState('')

  const entries = useMemo(() => parseEnv(input), [input])

  const filtered = useMemo(() => {
    if (!search.trim()) return entries
    const q = search.toLowerCase()
    return entries.filter(e => e.key.toLowerCase().includes(q) || e.value.toLowerCase().includes(q))
  }, [entries, search])

  const secrets = entries.filter(e => e.isSecret)
  const jsonOutput = JSON.stringify(
    Object.fromEntries(entries.map(e => [e.key, e.value])),
    null, 2
  )

  function download() {
    const blob = new Blob([jsonOutput], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'env.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function displayValue(entry: EnvEntry) {
    if (entry.isSecret && maskSecrets) return '••••••••••••'
    return entry.value || <span className="text-muted-foreground italic">empty</span>
  }

  return (
    <ToolLayout toolId="env-parser" name="Env File Parser" description="Paste your .env file to get a clean table with types, secret detection and JSON export. Nothing is uploaded." category="developer">
      <div className="space-y-4">
        {/* Input */}
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">.env Content</label>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            spellCheck={false}
            placeholder="Paste your .env file here…"
            className="w-full h-48 rounded-xl border bg-card px-4 py-3 text-[13px] font-mono leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary scrollbar-thin"
          />
        </div>

        {/* Stats + controls */}
        {entries.length > 0 && (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
              <span><span className="font-semibold text-foreground">{entries.length}</span> variables</span>
              {secrets.length > 0 && (
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-3 w-3" />
                  <span className="font-semibold">{secrets.length}</span> secrets detected
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setMaskSecrets(m => !m)}
                className={cn('flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors',
                  maskSecrets ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400' : 'bg-background hover:bg-accent')}>
                {maskSecrets ? <><EyeOff className="h-3 w-3" />Secrets hidden</> : <><Eye className="h-3 w-3" />Secrets visible</>}
              </button>
              <CopyButton text={jsonOutput} />
              <button onClick={download}
                className="flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-[12px] font-medium hover:bg-accent transition-colors">
                <Download className="h-3 w-3" />JSON
              </button>
            </div>
          </div>
        )}

        {/* Search */}
        {entries.length > 6 && (
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Filter variables…"
            className="w-full rounded-xl border bg-card px-4 h-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        )}

        {/* Table */}
        {filtered.length > 0 && (
          <div className="rounded-xl border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Key</th>
                    <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Value</th>
                    <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Type</th>
                    <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hidden sm:table-cell">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map(entry => (
                    <tr key={entry.key} className={cn('hover:bg-muted/20 transition-colors', entry.isSecret && 'bg-amber-50/40 dark:bg-amber-950/10')}>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          {entry.isSecret && <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0" />}
                          <span className="font-mono text-[13px] font-medium">{entry.key}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 max-w-[200px]">
                        <span className="font-mono text-[13px] truncate block">{displayValue(entry)}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide', TYPE_COLORS[entry.type])}>
                          {entry.type}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 hidden sm:table-cell">
                        <span className="text-[12px] text-muted-foreground">{entry.comment}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {entries.length === 0 && input.trim() && (
          <p className="text-sm text-muted-foreground text-center py-8">No valid KEY=VALUE pairs found.</p>
        )}
      </div>
    </ToolLayout>
  )
}
