import { ShieldCheck, Zap, Globe, Code2, Mail, ExternalLink, User, ArrowRight, Layers, Box } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useHead } from '@/hooks/useHead'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { getAllTools } from '@/registry/tool-registry'
import { CATEGORIES } from '@/registry/tool-categories'
import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const pillars = [
  {
    icon: ShieldCheck,
    title: 'Privacy first',
    desc: 'Every tool runs entirely in your browser. No files are ever uploaded to a server.',
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-950/40',
    border: 'border-green-200/70 dark:border-green-800/40',
    gradient: 'from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30',
  },
  {
    icon: Zap,
    title: 'Instant results',
    desc: 'No waiting for server round-trips. Processing happens locally at native speed.',
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/40',
    border: 'border-violet-200/70 dark:border-violet-800/40',
    gradient: 'from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30',
  },
  {
    icon: Globe,
    title: 'Works offline',
    desc: 'Install as a PWA and use all tools without an internet connection.',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200/70 dark:border-blue-800/40',
    gradient: 'from-blue-50 to-sky-50 dark:from-blue-950/30 dark:to-sky-950/30',
  },
  {
    icon: Code2,
    title: 'Open standards',
    desc: 'Built on browser APIs, WebAssembly and open-source libraries. No black boxes.',
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
    border: 'border-orange-200/70 dark:border-orange-800/40',
    gradient: 'from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30',
  },
]

const stack = [
  { name: 'React + Vite', desc: 'UI framework & build tool', color: 'text-blue-500' },
  { name: 'TypeScript', desc: 'Type-safe throughout', color: 'text-blue-600' },
  { name: 'Tailwind CSS', desc: 'Utility-first styling', color: 'text-cyan-500' },
  { name: 'pdf-lib + PDF.js', desc: 'PDF creation & parsing', color: 'text-red-500' },
  { name: 'PapaParse', desc: 'CSV parsing', color: 'text-emerald-500' },
  { name: 'js-yaml', desc: 'YAML serialization', color: 'text-yellow-500' },
  { name: 'JSZip', desc: 'ZIP archive handling', color: 'text-orange-500' },
  { name: 'Web Workers', desc: 'Off-thread heavy processing', color: 'text-violet-500' },
]

export default function AboutPage() {
  useHead({ title: 'About', description: 'Learn about OneGo — a privacy-first browser utility platform.' })
  const totalTools = getAllTools().length

  const pillarsRef = useScrollReveal<HTMLDivElement>()
  const stackRef   = useScrollReveal<HTMLDivElement>()
  const builtByRef = useScrollReveal<HTMLDivElement>()
  const ctaRef     = useScrollReveal<HTMLDivElement>()

  return (
    <div className="animate-fade-in">

      {/* ── Hero ── */}
      <div className="relative border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50/80 via-background to-blue-50/50 dark:from-violet-950/25 dark:via-background dark:to-blue-950/20 pointer-events-none" />
        {/* decorative blobs */}
        <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-violet-200/20 dark:bg-violet-800/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-blue-200/20 dark:bg-blue-800/10 blur-3xl pointer-events-none" />

        <div className="relative px-6 pt-12 pb-10 max-w-3xl">
          {/* icon + badge row */}
          <div className="flex items-center gap-3 mb-5">
            <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 p-3 shadow-lg shadow-violet-500/20">
              <Layers className="h-6 w-6 text-white" />
            </div>
            <span className="inline-flex items-center rounded-full bg-violet-100 dark:bg-violet-900/40 border border-violet-200/60 dark:border-violet-800/40 px-3 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-400">
              {totalTools}+ tools · {CATEGORIES.length} categories
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
            About <span className="text-gradient">OneGo</span>
          </h1>
          <p className="mt-4 text-[15px] text-muted-foreground max-w-xl leading-relaxed">
            A privacy-first utility platform — everything runs directly inside your browser.
            No sign-up, no uploads, no cost. Ever.
          </p>

          {/* stat row */}
          <div className="flex flex-wrap gap-4 mt-8">
            {[
              { value: `${totalTools}+`, label: 'Free tools' },
              { value: `${CATEGORIES.length}`, label: 'Categories' },
              { value: '0', label: 'Server uploads' },
              { value: '0', label: 'Accounts needed' },
            ].map(s => (
              <div key={s.label} className="rounded-xl border bg-card/80 backdrop-blur-sm px-4 py-3 card-shadow text-center min-w-[80px]">
                <p className="text-xl font-extrabold text-gradient">{s.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="px-6 py-10 max-w-3xl space-y-12">

        {/* Why OneGo */}
        <section ref={pillarsRef} className="reveal">
          <SectionLabel>Why OneGo</SectionLabel>
          <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {pillars.map(({ icon: Icon, title, desc, color, bg, border, gradient }) => (
              <div key={title} className={cn(
                'group rounded-2xl border bg-gradient-to-br p-5 card-shadow transition-all hover:-translate-y-0.5 card-shadow-hover',
                gradient, border
              )}>
                <div className={cn('rounded-xl p-2.5 w-fit mb-3', bg)}>
                  <Icon className={cn('h-5 w-5', color)} />
                </div>
                <h3 className="font-bold text-[15px]">{title}</h3>
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it's built */}
        <section ref={stackRef} className="reveal">
          <SectionLabel>How it's built</SectionLabel>
          <p className="text-sm text-muted-foreground mt-1 mb-4 leading-relaxed">
            OneGo is a fully static React application — no backend, no database, no server.
            Heavy processing runs in <strong className="text-foreground">Web Workers</strong> to keep the UI responsive.
            Deployed on <strong className="text-foreground">Cloudflare Pages</strong>.
          </p>
          <div className="rounded-2xl border bg-card card-shadow overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x">
              {stack.map(({ name, desc, color }, i) => (
                <div
                  key={name}
                  className={cn(
                    'flex items-center gap-3 px-5 py-3.5',
                    i % 2 === 0 && i < stack.length - 1 ? 'sm:border-b' : '',
                    i < stack.length - 2 ? 'border-b sm:border-b-0' : '',
                    i % 2 !== 0 && i < stack.length - 1 ? 'sm:border-b' : '',
                  )}
                >
                  <Box className={cn('h-4 w-4 shrink-0', color)} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold font-mono">{name}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Built by */}
        <section ref={builtByRef} className="reveal">
          <SectionLabel>Built by</SectionLabel>
          <div className="mt-4 rounded-2xl border bg-card card-shadow overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-violet-500 via-purple-500 to-blue-500" />
            <div className="p-6 flex items-start gap-4">
              <div className="rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/40 dark:to-purple-900/40 p-3.5 shrink-0">
                <User className="h-6 w-6 text-violet-600 dark:text-violet-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[16px]">{siteConfig.author}</p>
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                  {siteConfig.name} is a passion project built to give everyone access to fast, private,
                  browser-based tools — no sign-up, no uploads, no cost.
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center gap-2 rounded-xl border bg-muted/50 px-3.5 py-2 text-sm font-medium hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {siteConfig.email}
                  </a>
                  <a
                    href={siteConfig.authorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border bg-muted/50 px-3.5 py-2 text-sm font-medium hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {siteConfig.authorUrl.replace('https://', '')}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section ref={ctaRef} className="reveal">
          <div className="rounded-2xl border border-violet-200/60 dark:border-violet-800/30 bg-gradient-to-br from-violet-50 via-purple-50/50 to-blue-50/30 dark:from-violet-950/30 dark:via-purple-950/20 dark:to-blue-950/20 p-8 text-center space-y-4">
            <div className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 p-3 shadow-lg shadow-violet-500/20 mb-1">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-xl font-extrabold">Ready to get started?</h2>
            <p className="text-sm text-muted-foreground">Browse all {totalTools} tools — no account needed.</p>
            <Button asChild size="lg" className="gap-2 mt-2">
              <Link to="/tools">Browse all tools <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </section>

      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-4 w-1 rounded-full bg-primary" />
      <h2 className="text-[15px] font-bold tracking-tight">{children}</h2>
    </div>
  )
}
