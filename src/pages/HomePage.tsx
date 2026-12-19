import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Heart, ChevronDown, ChevronUp, ShieldCheck, Zap, Globe, Lock } from 'lucide-react'
import { ToolCard } from '@/components/common/ToolCard'
import { getFeaturedTools, getToolsByCategory, getAllTools, getNewTools } from '@/registry/tool-registry'
import { CATEGORIES } from '@/registry/tool-categories'
import { useRecentTools } from '@/hooks/useRecentTools'
import { useFavorites } from '@/hooks/useFavorites'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { getIcon } from '@/lib/icons'
import { cn } from '@/lib/utils'

const faqs = [
  { q: 'Are my files uploaded to a server?', a: 'No. Every tool processes files entirely inside your browser using JavaScript and WebAssembly. Nothing is ever sent to a server.' },
  { q: 'Do I need to create an account?', a: 'No account, no sign-up, no email required. Just open a tool and start working.' },
  { q: 'Is this free to use?', a: 'Yes, completely free. The platform runs as a static website with no server costs.' },
  { q: 'What file size limits apply?', a: "Limits depend on your device's available memory. Most tools support files up to 50–100 MB comfortably." },
  { q: 'Which browsers are supported?', a: 'All modern browsers: Chrome, Firefox, Safari, and Edge. Some advanced features require a recent browser version.' },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b last:border-0">
      <button
        className="flex w-full items-center justify-between py-4 text-left text-sm font-medium hover:text-primary transition-colors"
        onClick={() => setOpen(!open)}
      >
        {q}
        {open
          ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
          : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
      </button>
      <div className="overflow-hidden transition-all duration-200 ease-in-out" style={{ maxHeight: open ? '200px' : '0px' }}>
        <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</p>
      </div>
    </div>
  )
}

const CATEGORY_COLORS: Record<string, { bg: string; icon: string; border: string }> = {
  images:    { bg: 'bg-violet-50 dark:bg-violet-950/30',   icon: 'text-violet-600 dark:text-violet-400',   border: 'border-violet-200/60 dark:border-violet-800/30' },
  pdf:       { bg: 'bg-red-50 dark:bg-red-950/30',         icon: 'text-red-600 dark:text-red-400',         border: 'border-red-200/60 dark:border-red-800/30' },
  developer: { bg: 'bg-blue-50 dark:bg-blue-950/30',       icon: 'text-blue-600 dark:text-blue-400',       border: 'border-blue-200/60 dark:border-blue-800/30' },
  data:      { bg: 'bg-emerald-50 dark:bg-emerald-950/30', icon: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200/60 dark:border-emerald-800/30' },
  files:     { bg: 'bg-orange-50 dark:bg-orange-950/30',   icon: 'text-orange-600 dark:text-orange-400',   border: 'border-orange-200/60 dark:border-orange-800/30' },
  text:      { bg: 'bg-pink-50 dark:bg-pink-950/30',       icon: 'text-pink-600 dark:text-pink-400',       border: 'border-pink-200/60 dark:border-pink-800/30' },
}

// Words that cycle in the hero headline
const HERO_WORDS = ['your browser.', 'zero uploads.', 'total privacy.', 'no sign-up.', 'your browser.']

function useTypingCycle(words: string[], typingSpeed = 58, pauseMs = 1800, deleteSpeed = 32) {
  const [display, setDisplay] = useState('')
  const [wordIdx, setWordIdx] = useState(0)
  const [phase, setPhase] = useState<'typing' | 'pause' | 'deleting'>('typing')

  useEffect(() => {
    const word = words[wordIdx]
    let t: ReturnType<typeof setTimeout>

    if (phase === 'typing') {
      if (display.length < word.length) {
        t = setTimeout(() => setDisplay(word.slice(0, display.length + 1)), typingSpeed)
      } else {
        t = setTimeout(() => setPhase('pause'), pauseMs)
      }
    } else if (phase === 'pause') {
      t = setTimeout(() => setPhase('deleting'), 200)
    } else {
      if (display.length > 0) {
        t = setTimeout(() => setDisplay(d => d.slice(0, -1)), deleteSpeed)
      } else {
        setWordIdx(i => (i + 1) % words.length)
        setPhase('typing')
      }
    }
    return () => clearTimeout(t)
  }, [display, phase, wordIdx, words, typingSpeed, pauseMs, deleteSpeed])

  return display
}

export default function HomePage() {
  const featured = getFeaturedTools()
  const newTools = getNewTools()
  const { recentTools } = useRecentTools()
  const { favoriteTools } = useFavorites()
  const totalTools = getAllTools().length
  const typedWord = useTypingCycle(HERO_WORDS)

  const featuredRef = useScrollReveal<HTMLDivElement>()
  const categoriesRef = useScrollReveal<HTMLDivElement>()
  const faqRef = useScrollReveal<HTMLDivElement>()

  return (
    <div className="animate-fade-in">

      {/* Hero header */}
      <div className="relative px-6 pt-10 pb-8 border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50/60 via-transparent to-blue-50/40 dark:from-violet-950/20 dark:via-transparent dark:to-blue-950/20 pointer-events-none" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 dark:bg-violet-900/40 border border-violet-200/60 dark:border-violet-800/40 px-3 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-400 mb-4 float-bob">
            <Zap className="h-3 w-3" />
            {totalTools}+ free browser tools
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Everything you need.{' '}
            <br className="sm:hidden" />
            <span className="text-gradient">
              Right in{' '}
              {/* Typing animation container — fixed min-width prevents layout shift */}
              <span className="inline-block min-w-[12ch] align-bottom">
                {typedWord}
                {/* Blinking cursor */}
                <span
                  className="inline-block w-[2px] h-[1em] bg-primary align-middle ml-[1px] translate-y-[-1px]"
                  style={{ animation: 'cursorBlink 1s step-end infinite' }}
                />
              </span>
            </span>
          </h1>

          <p className="text-muted-foreground mt-2.5 text-[15px] max-w-lg leading-relaxed">
            Images, PDFs, data and files — all processed locally. Your files never leave this device.
          </p>

          {/* Stat pills */}
          <div className="flex flex-wrap gap-2.5 mt-5">
            <StatPill icon={ShieldCheck} label="100% private"     color="text-green-600 dark:text-green-400"   bg="bg-green-50 dark:bg-green-950/30 border-green-200/60 dark:border-green-800/30" delay={0} />
            <StatPill icon={Globe}       label="Works offline"    color="text-blue-600 dark:text-blue-400"     bg="bg-blue-50 dark:bg-blue-950/30 border-blue-200/60 dark:border-blue-800/30" delay={80} />
            <StatPill icon={Lock}        label="No account needed" color="text-orange-600 dark:text-orange-400" bg="bg-orange-50 dark:bg-orange-950/30 border-orange-200/60 dark:border-orange-800/30" delay={160} />
          </div>
        </div>
      </div>

      <div className="px-6 py-8 space-y-10">

        {/* Favorites */}
        {favoriteTools.length > 0 && (
          <section>
            <SectionHeader icon={<Heart className="h-4 w-4 text-red-500 fill-red-500" />} title="Saved tools" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {favoriteTools.map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
            </div>
          </section>
        )}

        {/* Recent */}
        {recentTools.length > 0 && (
          <section>
            <SectionHeader icon={<Clock className="h-4 w-4 text-muted-foreground" />} title="Recently used" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {recentTools.map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
            </div>
          </section>
        )}

        {/* New tools */}
        {newTools.length > 0 && (
          <section>
            <SectionHeader
              badge={<span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">New</span>}
              title="Recently added"
              action={<Link to="/tools?sort=new" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {newTools.slice(0, 10).map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
            </div>
          </section>
        )}

        {/* Featured tools */}
        <section ref={featuredRef} className="reveal">
          <SectionHeader
            title="Featured Tools"
            action={<Link to="/tools" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>}
          />
          <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {featured.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        </section>

        {/* Categories */}
        <section ref={categoriesRef} className="reveal">
          <SectionHeader
            title="Browse by Category"
            action={<span className="text-xs text-muted-foreground">{CATEGORIES.length} categories</span>}
          />
          <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CATEGORIES.map(cat => {
              const Icon = getIcon(cat.icon)
              const catTools = getToolsByCategory(cat.id)
              const colors = CATEGORY_COLORS[cat.id] ?? { bg: 'bg-primary/5', icon: 'text-primary', border: 'border-primary/20' }
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  className={cn(
                    'group relative flex items-center gap-4 rounded-xl border bg-card p-4 card-shadow card-shadow-hover transition-all hover:border-primary/30 hover:-translate-y-0.5',
                    colors.border
                  )}
                >
                  <div className="shimmer-hover" />
                  <div className={cn('rounded-xl p-3 shrink-0 transition-transform group-hover:scale-110 duration-300', colors.bg)}>
                    <Icon className={cn('h-5 w-5', colors.icon)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-[14px]">{cat.label}</h3>
                      <span className="text-[11px] font-mono font-medium text-muted-foreground shrink-0 bg-muted rounded-full px-2 py-0.5">{catTools.length}</span>
                    </div>
                    <p className="text-[12px] text-muted-foreground mt-0.5 line-clamp-1 leading-relaxed">{cat.description}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              )
            })}
          </div>
        </section>

        {/* FAQ */}
        <section ref={faqRef} className="reveal max-w-2xl">
          <SectionHeader title="Frequently asked questions" />
          <div className="rounded-xl border bg-card px-5 card-shadow">
            {faqs.map(faq => <FaqItem key={faq.q} {...faq} />)}
          </div>
        </section>

      </div>
    </div>
  )
}

function StatPill({ icon: Icon, label, color, bg, delay = 0 }: { icon: React.ElementType; label: string; color: string; bg: string; delay?: number }) {
  return (
    <div
      className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium animate-fade-in', bg, color)}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>
  )
}

function SectionHeader({ icon, badge, title, action }: {
  icon?: React.ReactNode
  badge?: React.ReactNode
  title: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {icon}
        {badge}
        <h2 className="text-[15px] font-bold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  )
}
