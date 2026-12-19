import { ShieldCheck, Upload, User, Database, BarChart2, Cookie, Package, RefreshCw, Mail, Lock } from 'lucide-react'
import { useHead } from '@/hooks/useHead'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const sections = [
  {
    icon: Upload,
    title: 'No file uploads',
    body: 'Every tool processes your files entirely inside your browser. Your files are never sent to any server, never stored in a database, and never transmitted over the network.',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200/70 dark:border-blue-800/40',
    gradient: 'from-blue-50/60 to-sky-50/40 dark:from-blue-950/20 dark:to-sky-950/10',
  },
  {
    icon: User,
    title: 'No personal data',
    body: 'We do not collect your name, email, IP address, or any personally identifiable information. No user accounts, no sign-up forms.',
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/40',
    border: 'border-violet-200/70 dark:border-violet-800/40',
    gradient: 'from-violet-50/60 to-purple-50/40 dark:from-violet-950/20 dark:to-purple-950/10',
  },
  {
    icon: Database,
    title: 'Local storage only',
    body: "Recently used tools and saved favorites are stored in your browser's localStorage — never on a server. Clear it anytime via browser settings.",
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200/70 dark:border-emerald-800/40',
    gradient: 'from-emerald-50/60 to-green-50/40 dark:from-emerald-950/20 dark:to-green-950/10',
  },
  {
    icon: BarChart2,
    title: 'No analytics',
    body: 'No Google Analytics, no tracking pixels, no third-party analytics. We do not track which tools you use or how often you visit.',
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
    border: 'border-orange-200/70 dark:border-orange-800/40',
    gradient: 'from-orange-50/60 to-amber-50/40 dark:from-orange-950/20 dark:to-amber-950/10',
  },
  {
    icon: Cookie,
    title: 'No cookies',
    body: 'We do not set any cookies. Theme preference and recent tools are stored in localStorage, not cookies.',
    color: 'text-pink-600 dark:text-pink-400',
    bg: 'bg-pink-50 dark:bg-pink-950/40',
    border: 'border-pink-200/70 dark:border-pink-800/40',
    gradient: 'from-pink-50/60 to-fuchsia-50/40 dark:from-pink-950/20 dark:to-fuchsia-950/10',
  },
  {
    icon: Package,
    title: 'Open-source libraries',
    body: 'We use pdf-lib, PDF.js, PapaParse, js-yaml, and JSZip — all running client-side. None of these make network requests with your data.',
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-50 dark:bg-sky-950/40',
    border: 'border-sky-200/70 dark:border-sky-800/40',
    gradient: 'from-sky-50/60 to-cyan-50/40 dark:from-sky-950/20 dark:to-cyan-950/10',
  },
]

export default function PrivacyPage() {
  useHead({ title: 'Privacy Policy', description: 'OneGo privacy policy — no uploads, no tracking, no data collection.' })

  const gridRef   = useScrollReveal<HTMLDivElement>()
  const footerRef = useScrollReveal<HTMLDivElement>()

  return (
    <div className="animate-fade-in">

      {/* ── Hero ── */}
      <div className="relative border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/80 via-background to-emerald-50/40 dark:from-green-950/25 dark:via-background dark:to-emerald-950/15 pointer-events-none" />
        <div className="absolute -top-12 -right-12 h-56 w-56 rounded-full bg-green-200/20 dark:bg-green-800/10 blur-3xl pointer-events-none" />

        <div className="relative px-6 pt-12 pb-10 max-w-3xl">
          <div className="flex items-center gap-3 mb-5">
            <div className="rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 p-3 shadow-lg shadow-green-500/20">
              <Lock className="h-6 w-6 text-white" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 dark:bg-green-900/40 border border-green-200/60 dark:border-green-800/40 px-3 py-1 text-[11px] font-semibold text-green-700 dark:text-green-400">
              <ShieldCheck className="h-3 w-3" />
              We collect nothing
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
            Privacy <span className="text-gradient">Policy</span>
          </h1>
          <p className="mt-4 text-[15px] text-muted-foreground max-w-xl leading-relaxed">
            {siteConfig.name} is designed from the ground up to respect your privacy.
            Everything runs locally — your data never leaves your device.
          </p>

          {/* summary callout */}
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-green-200/60 dark:border-green-800/30 bg-green-50/80 dark:bg-green-950/20 px-5 py-4 max-w-xl">
            <ShieldCheck className="h-5 w-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            <p className="text-sm text-green-800 dark:text-green-300 leading-relaxed">
              <strong>The short version:</strong> No data collected. No cookies. No analytics.
              No file uploads. Everything happens in your browser.
            </p>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="px-6 py-10 max-w-3xl space-y-10">

        {/* Policy grid */}
        <div ref={gridRef} className="stagger-grid grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sections.map(({ icon: Icon, title, body, color, bg, border, gradient }) => (
            <div key={title} className={cn(
              'rounded-2xl border bg-gradient-to-br p-5 card-shadow transition-all hover:-translate-y-0.5 card-shadow-hover',
              gradient, border
            )}>
              <div className={cn('rounded-xl p-2.5 w-fit mb-3', bg)}>
                <Icon className={cn('h-4 w-4', color)} />
              </div>
              <h2 className="font-bold text-[14px]">{title}</h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        {/* Policy change note */}
        <div className="rounded-2xl border bg-muted/30 px-5 py-4 flex items-start gap-3">
          <RefreshCw className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Changes to this policy:</strong> If this policy changes,
            the updated version will be published at this URL. We will not retroactively change how
            previously collected data is used — because we collect none.
          </p>
        </div>

        {/* Footer */}
        <div ref={footerRef} className="reveal flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t text-xs text-muted-foreground">
          <span>
            Last updated:{' '}
            <strong className="text-foreground">
              {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
            </strong>
          </span>
          <a
            href={`mailto:${siteConfig.email}`}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium hover:border-primary/50 hover:text-primary transition-colors card-shadow"
          >
            <Mail className="h-3.5 w-3.5" />
            {siteConfig.email}
          </a>
        </div>

      </div>
    </div>
  )
}
