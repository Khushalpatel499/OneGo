import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

interface Rule { path: string; allow: boolean; agents: string[] }

const COMMON_BOTS = ['Googlebot','Bingbot','Slurp','DuckDuckBot','Baiduspider','YandexBot','facebookexternalhit','Twitterbot']

export default function RobotsTxtGenerator() {
  const [rules, setRules] = useState<Rule[]>([
    { path: '/', allow: true, agents: ['*'] },
    { path: '/admin/', allow: false, agents: ['*'] },
  ])
  const [sitemap, setSitemap] = useState('')
  const [crawlDelay, setCrawlDelay] = useState('')
  const [copied, setCopied] = useState(false)

  const addRule = () => setRules(r => [...r, { path: '/', allow: true, agents: ['*'] }])
  const removeRule = (i: number) => setRules(r => r.filter((_, idx) => idx !== i))
  const updateRule = (i: number, field: keyof Rule, val: unknown) =>
    setRules(r => r.map((rule, idx) => idx === i ? { ...rule, [field]: val } : rule))

  const grouped: Record<string, { allow: string[]; disallow: string[] }> = {}
  rules.forEach(rule => {
    rule.agents.forEach(agent => {
      if (!grouped[agent]) grouped[agent] = { allow: [], disallow: [] }
      if (rule.allow) grouped[agent].allow.push(rule.path)
      else grouped[agent].disallow.push(rule.path)
    })
  })

  const output = Object.entries(grouped).map(([agent, { allow, disallow }]) => {
    const lines = [`User-agent: ${agent}`]
    if (crawlDelay) lines.push(`Crawl-delay: ${crawlDelay}`)
    allow.forEach(p => lines.push(`Allow: ${p}`))
    disallow.forEach(p => lines.push(`Disallow: ${p}`))
    return lines.join('\n')
  }).join('\n\n') + (sitemap ? `\n\nSitemap: ${sitemap}` : '')

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-2">
        {rules.map((rule, i) => (
          <div key={i} className="rounded-xl border bg-card p-3 space-y-2">
            <div className="flex gap-2 items-center">
              <div className="flex rounded-lg border overflow-hidden text-xs shrink-0">
                {[true, false].map(a => (
                  <button key={String(a)} onClick={() => updateRule(i, 'allow', a)}
                    className={`px-2.5 py-1 font-medium transition-colors ${rule.allow === a ? (a ? 'bg-green-500 text-white' : 'bg-red-500 text-white') : 'bg-card hover:bg-accent'}`}>
                    {a ? 'Allow' : 'Disallow'}
                  </button>
                ))}
              </div>
              <input value={rule.path} onChange={e => updateRule(i, 'path', e.target.value)}
                placeholder="/path/"
                className="flex-1 px-3 h-8 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono" />
              <button onClick={() => removeRule(i)} className="text-muted-foreground hover:text-destructive text-lg leading-none">×</button>
            </div>
            <div className="flex flex-wrap gap-1">
              {['*', ...COMMON_BOTS].map(bot => (
                <button key={bot} onClick={() => {
                  const has = rule.agents.includes(bot)
                  updateRule(i, 'agents', has ? rule.agents.filter(a => a !== bot) : [...rule.agents, bot])
                }}
                  className={`px-2 py-0.5 rounded-full border text-[11px] font-medium transition-colors ${rule.agents.includes(bot) ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent'}`}>
                  {bot}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button onClick={addRule} className="text-sm text-primary hover:underline">+ Add rule</button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Sitemap URL (optional)</label>
          <input value={sitemap} onChange={e => setSitemap(e.target.value)} placeholder="https://example.com/sitemap.xml"
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Crawl Delay (seconds)</label>
          <input type="number" min="0" value={crawlDelay} onChange={e => setCrawlDelay(e.target.value)} placeholder="10"
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-xs font-mono whitespace-pre-wrap leading-relaxed">
          {output || '# Configure rules above'}
        </pre>
        <button onClick={copy}
          className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
          {copied ? <><Check className="h-3 w-3 text-green-500" /> Copied!</> : <><Copy className="h-3 w-3" /> Copy</>}
        </button>
      </div>
    </div>
  )
}
