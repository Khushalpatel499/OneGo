import { useState, useEffect, useCallback, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Heart, ChevronDown, ShieldCheck, Zap, Globe, Lock, Search, Sparkles, BarChart2, Star, TrendingUp, Shuffle } from 'lucide-react'
import { ToolCard } from '@/components/common/ToolCard'
import { getFeaturedTools, getToolsByCategory, getAllTools, getNewTools, getToolById } from '@/registry/tool-registry'
import { CATEGORIES } from '@/registry/tool-categories'
import { useRecentTools } from '@/hooks/useRecentTools'
import { useFavorites } from '@/hooks/useFavorites'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { useCountUp } from '@/hooks/useCountUp'
import { getTotalUsage, getStreak } from '@/hooks/useToolUsage'
import { useTrendingTools } from '@/hooks/useTrendingTools'
import { useSpotlight } from '@/hooks/useSpotlight'
import { useTextScramble } from '@/hooks/useTextScramble'
import { useMagneticButton } from '@/hooks/useMagneticButton'
import { useParticleConstellation } from '@/hooks/useParticleConstellation'
import { useAppContext } from '@/app/providers/AppContext'
import { getIcon } from '@/lib/icons'
import { getRecentEntries, timeAgo } from '@/lib/recentTools'
import { cn } from '@/lib/utils'

const QUICK_TOOL_IDS = [
  'json-formatter', 'image-compressor', 'pdf-merger', 'base64',
  'regex-tester', 'uuid-generator', 'timestamp-converter', 'color-converter',
]

const faqs = [
  { q: 'Are my files uploaded to a server?', a: 'No. Every tool processes files entirely inside your browser using JavaScript and WebAssembly. Nothing is ever sent to a server.' },
  { q: 'Do I need to create an account?', a: 'No account, no sign-up, no email required. Just open a tool and start working.' },
  { q: 'Is this free to use?', a: 'Yes, completely free. The platform runs as a static website with no server costs.' },
  { q: 'What file size limits apply?', a: "Limits depend on your device's available memory. Most tools support files up to 50–100 MB comfortably." },
  { q: 'Which browsers are supported?', a: 'All modern browsers: Chrome, Firefox, Safari, and Edge. Some advanced features require a recent browser version.' },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)
  return (
    <div className="border-b last:border-0">
      <button
        className="flex w-full items-center justify-between py-4 text-left text-sm font-medium hover:text-primary transition-colors"
        onClick={() => setOpen(o => !o)}
      >
        {q}
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <div
        ref={bodyRef}
        className="overflow-hidden"
        style={{ maxHeight: open ? (bodyRef.current?.scrollHeight ?? 200) + 'px' : '0px', transition: 'max-height 0.38s cubic-bezier(0.16,1,0.3,1)' }}
      >
        <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</p>
      </div>
    </div>
  )
}

const MARQUEE_TOOLS = [
  'JSON Formatter','Image Compressor','PDF Merger','Base64 Encoder','Regex Tester',
  'UUID Generator','Color Picker','QR Code','Password Generator','Timestamp Converter',
  'CSV to JSON','Markdown Preview','JWT Decoder','SVG Optimizer','Unit Converter',
  'Hash Generator','URL Encoder','Cron Parser','Diff Checker','Lorem Ipsum',
]

const SEARCH_PLACEHOLDERS = [
  'Search 180+ tools…','Try “PDF merger”…','Try “image compressor”…',
  'Try “JSON formatter”…','Try “regex tester”…','Try “QR code”…',
]

function useSearchPlaceholder() {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % SEARCH_PLACEHOLDERS.length), 2800)
    return () => clearInterval(t)
  }, [])
  return SEARCH_PLACEHOLDERS[idx]
}

const CATEGORY_COLORS: Record<string, { bg: string; icon: string; border: string }> = {
  images:    { bg: 'bg-violet-50 dark:bg-violet-950/30',   icon: 'text-violet-600 dark:text-violet-400',   border: 'border-violet-200/60 dark:border-violet-800/30' },
  pdf:       { bg: 'bg-red-50 dark:bg-red-950/30',         icon: 'text-red-600 dark:text-red-400',         border: 'border-red-200/60 dark:border-red-800/30' },
  developer: { bg: 'bg-blue-50 dark:bg-blue-950/30',       icon: 'text-blue-600 dark:text-blue-400',       border: 'border-blue-200/60 dark:border-blue-800/30' },
  data:      { bg: 'bg-emerald-50 dark:bg-emerald-950/30', icon: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200/60 dark:border-emerald-800/30' },
  files:     { bg: 'bg-orange-50 dark:bg-orange-950/30',   icon: 'text-orange-600 dark:text-orange-400',   border: 'border-orange-200/60 dark:border-orange-800/30' },
  text:      { bg: 'bg-pink-50 dark:bg-pink-950/30',       icon: 'text-pink-600 dark:text-pink-400',       border: 'border-pink-200/60 dark:border-pink-800/30' },
  math:      { bg: 'bg-cyan-50 dark:bg-cyan-950/30',       icon: 'text-cyan-600 dark:text-cyan-400',       border: 'border-cyan-200/60 dark:border-cyan-800/30' },
  security:  { bg: 'bg-emerald-50 dark:bg-emerald-950/30', icon: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200/60 dark:border-emerald-800/30' },
  network:   { bg: 'bg-sky-50 dark:bg-sky-950/30',         icon: 'text-sky-600 dark:text-sky-400',         border: 'border-sky-200/60 dark:border-sky-800/30' },
  finance:   { bg: 'bg-yellow-50 dark:bg-yellow-950/30',   icon: 'text-yellow-600 dark:text-yellow-400',   border: 'border-yellow-200/60 dark:border-yellow-800/30' },
}

function getToolOfTheDay() {
  const all = getAllTools()
  return all[Math.floor(Date.now() / 86400000) % all.length]
}

const HERO_WORDS = ['your browser.', 'zero uploads.', 'total privacy.', 'no sign-up.', 'your browser.']

const STAT_ITEMS = [
  { value: () => `${getAllTools().length}+`, label: 'Free tools' },
  { value: () => '10',   label: 'Categories' },
  { value: () => '0',   label: 'Server uploads' },
  { value: () => '100%', label: 'Private & offline' },
]

function useTypingCycle(words: string[], typingSpeed = 58, pauseMs = 1800, deleteSpeed = 32) {
  const [display, setDisplay] = useState('')
  const [wordIdx, setWordIdx] = useState(0)
  const [phase, setPhase] = useState<'typing' | 'pause' | 'deleting'>('typing')

  useEffect(() => {
    const word = words[wordIdx]
    let t: ReturnType<typeof setTimeout>
    if (phase === 'typing') {
      if (display.length < word.length) t = setTimeout(() => setDisplay(word.slice(0, display.length + 1)), typingSpeed)
      else t = setTimeout(() => setPhase('pause'), pauseMs)
    } else if (phase === 'pause') {
      t = setTimeout(() => setPhase('deleting'), 200)
    } else {
      if (display.length > 0) t = setTimeout(() => setDisplay(d => d.slice(0, -1)), deleteSpeed)
      else { setWordIdx(i => (i + 1) % words.length); setPhase('typing') }
    }
    return () => clearTimeout(t)
  }, [display, phase, wordIdx, words, typingSpeed, pauseMs, deleteSpeed])

  return display
}

export default function HomePage() {
  const { openPalette } = useAppContext()
  const navigate = useNavigate()
  const featured = getFeaturedTools()
  const newTools = getNewTools()
  const { recentTools } = useRecentTools()
  const { favoriteTools } = useFavorites()
  const totalTools = getAllTools().length
  const typedWord = useTypingCycle(HERO_WORDS)
  const { count: animatedCount } = useCountUp(totalTools)
  const toolOfTheDay = getToolOfTheDay()
  const TodayIcon = getIcon(toolOfTheDay.icon)
  const todayTheme = CATEGORY_COLORS[toolOfTheDay.category] ?? { bg: 'bg-primary/5', icon: 'text-primary', border: 'border-primary/20' }
  const totalUsage = getTotalUsage()
  const streak = getStreak()
  const trendingTools = useTrendingTools(6)
  const spotlight = useSpotlight<HTMLDivElement>()
  const scrambled = useTextScramble('Everything you need.', 300)
  const magneticSearch = useMagneticButton<HTMLButtonElement>(0.3)
  const magneticRandom = useMagneticButton<HTMLButtonElement>(0.4)
  const constellationRef = useParticleConstellation<HTMLDivElement>()
  const searchPlaceholder = useSearchPlaceholder()

  const handleRandomTool = useCallback(() => {
    const all = getAllTools()
    const t = all[Math.floor(Math.random() * all.length)]
    navigate(t.route)
  }, [navigate])

  const featuredRef = useScrollReveal<HTMLDivElement>()
  const categoriesRef = useScrollReveal<HTMLDivElement>()
  const faqRef = useScrollReveal<HTMLDivElement>()
  const featuredGridRef = useScrollReveal<HTMLDivElement>()
  const categoriesGridRef = useScrollReveal<HTMLDivElement>()
  const divider1Ref = useScrollReveal<HTMLDivElement>()
  const divider2Ref = useScrollReveal<HTMLDivElement>()
  const divider3Ref = useScrollReveal<HTMLDivElement>()

  return (
    <div className="animate-fade-in pb-20 md:pb-0">

      {/* Hero */}
      <div
        ref={(el) => {
          ;(spotlight.ref as React.MutableRefObject<HTMLDivElement | null>).current = el
          ;(constellationRef as React.MutableRefObject<HTMLDivElement | null>).current = el
        }}
        onMouseMove={(e) => {
          spotlight.onMouseMove(e)
        }}
        onMouseLeave={spotlight.onMouseLeave}
        className="relative px-6 pt-10 pb-8 border-b overflow-hidden aurora-bg spotlight noise"
      >
        <div className="aurora-mid" />
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50/40 via-transparent to-blue-50/30 dark:from-violet-950/30 dark:via-transparent dark:to-blue-950/20 pointer-events-none" />
        <div className="relative hero-stagger">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 dark:bg-violet-900/40 border border-violet-200/60 dark:border-violet-800/40 px-3 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-400 mb-4 float-bob">
            <Zap className="h-3 w-3" />
            <span className="tabular-nums">{animatedCount}</span>+ free browser tools
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {scrambled}{' '}
            <br className="sm:hidden" />
            <span className="text-gradient-animate">
              Right in{' '}
              <span className="inline-block min-w-[12ch] align-bottom">
                {typedWord}
                <span className="inline-block w-[2px] h-[1em] bg-primary align-middle ml-[1px] translate-y-[-1px]"
                  style={{ animation: 'cursorBlink 1s step-end infinite' }} />
              </span>
            </span>
          </h1>

          <p className="text-muted-foreground mt-2.5 text-[15px] max-w-lg leading-relaxed">
            Images, PDFs, data and files — all processed locally. Your files never leave this device.
          </p>

          {/* Hero search */}
          <div
            className="mt-6 max-w-md w-full"
            onMouseMove={(e) => { e.stopPropagation(); magneticSearch.onMouseMove(e as unknown as React.MouseEvent) }}
            onMouseLeave={() => magneticSearch.onMouseLeave()}
          >
            <button
              ref={magneticSearch.ref}
              onClick={openPalette}
              className="magnetic search-glow relative flex items-center gap-2 w-full pl-9 pr-4 h-11 rounded-xl border bg-white/80 dark:bg-card/80 backdrop-blur-sm text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground focus:outline-none shadow-sm transition-[border-color,color,box-shadow]"
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <span className="flex-1 text-left transition-all duration-500">{searchPlaceholder}</span>
              <kbd className="hidden sm:inline-flex h-5 items-center rounded border bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">⌘K</kbd>
            </button>
          </div>

          <div
            className="mt-3 inline-block"
            onMouseMove={(e) => { e.stopPropagation(); magneticRandom.onMouseMove(e as unknown as React.MouseEvent) }}
            onMouseLeave={() => magneticRandom.onMouseLeave()}
          >
            <button
              ref={magneticRandom.ref}
              onClick={handleRandomTool}
              className="magnetic glow-pulse inline-flex items-center gap-1.5 rounded-full border border-dashed px-3.5 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-accent active:scale-[0.97]"
            >
              <Shuffle className="h-3 w-3" />
              Try a random tool
            </button>
          </div>

          {/* Stat pills */}
          <div className="flex flex-wrap gap-2.5 mt-5">
            <StatPill icon={ShieldCheck} label="100% private"      color="text-green-600 dark:text-green-400"   bg="bg-green-50 dark:bg-green-950/30 border-green-200/60 dark:border-green-800/30"   delay={0} />
            <StatPill icon={Globe}       label="Works offline"     color="text-blue-600 dark:text-blue-400"     bg="bg-blue-50 dark:bg-blue-950/30 border-blue-200/60 dark:border-blue-800/30"     delay={80} />
            <StatPill icon={Lock}        label="No account needed" color="text-orange-600 dark:text-orange-400" bg="bg-orange-50 dark:bg-orange-950/30 border-orange-200/60 dark:border-orange-800/30" delay={160} />
          </div>
        </div>
      </div>

      {/* Marquee tool strip */}
      <div className="marquee-outer border-b py-2.5 bg-muted/30">
        <div className="marquee-track gap-0">
          {[...MARQUEE_TOOLS, ...MARQUEE_TOOLS].map((name, i) => (
            <span key={i} className="inline-flex items-center gap-2 px-5 text-[12px] font-medium text-muted-foreground whitespace-nowrap">
              <span className="h-1 w-1 rounded-full bg-primary/40 shrink-0" />
              {name}
            </span>
          ))}
        </div>
      </div>

      {/* Stat band */}
      <div className="stat-band px-6 py-5">
        <div className="flex flex-wrap justify-around gap-6 max-w-2xl mx-auto">
          {STAT_ITEMS.map(({ value, label }) => (
            <div key={label} className="flex flex-col items-center gap-0.5">
              <span className="text-2xl font-extrabold text-gradient-animate tabular-nums">{typeof value === 'function' ? value() : value}</span>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-6 py-8 space-y-10">

        {/* Tool of the Day + Personal Stats */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Link to={toolOfTheDay.route}
            className={cn('group relative flex items-center gap-4 rounded-xl border p-4 card-shadow card-shadow-hover transition-all hover:-translate-y-0.5 overflow-hidden', todayTheme.border)}>
            <div className="shimmer-hover" />
            <div className={cn('rounded-xl p-3 shrink-0 transition-transform group-hover:scale-110 duration-300', todayTheme.bg)}>
              <TodayIcon className={cn('h-6 w-6', todayTheme.icon)} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Tool of the day</span>
              </div>
              <p className="font-semibold text-[14px] leading-snug">{toolOfTheDay.name}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{toolOfTheDay.description}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>

          <div className="flex items-center gap-4 rounded-xl border bg-card p-4 card-shadow">
            <div className="rounded-xl p-3 bg-violet-50 dark:bg-violet-950/30 shrink-0">
              <BarChart2 className="h-6 w-6 text-violet-600 dark:text-violet-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Your activity</p>
              {totalUsage > 0 ? (
                <>
                  <p className="font-bold text-[15px]">
                    <span className="tabular-nums text-violet-600 dark:text-violet-400">{totalUsage.toLocaleString()}</span> tool uses
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-[11px] text-muted-foreground">
                      across {favoriteTools.length > 0 ? `${favoriteTools.length} saved` : `${recentTools.length} recent`} tools
                    </p>
                    {streak > 1 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 dark:bg-orange-900/30 border border-orange-200/60 dark:border-orange-800/30 px-2 py-0.5 text-[10px] font-bold text-orange-600 dark:text-orange-400">
                        🔥 {streak}-day streak
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="font-semibold text-[14px]">No activity yet</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Start using tools to see your stats</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quick access pills */}
        <section>
          <SectionHeader
            title="Quick access"
            action={<Link to="/tools" className="text-xs text-primary hover:underline flex items-center gap-1">All tools <ArrowRight className="h-3 w-3" /></Link>}
          />
          <div className="flex flex-wrap gap-2">
            {QUICK_TOOL_IDS.map(id => {
              const t = getToolById(id)
              if (!t) return null
              const Icon = getIcon(t.icon)
              const s = CATEGORY_COLORS[t.category] ?? { bg: 'bg-primary/5', icon: 'text-primary', border: 'border-primary/20' }
              return (
                <Link key={t.id} to={t.route}
                  className={cn('group flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-all hover:-translate-y-0.5 card-shadow-hover', s.border, s.bg)}>
                  <Icon className={cn('h-3.5 w-3.5 shrink-0', s.icon)} />
                  <span>{t.name}</span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Trending tools — only shown when user has usage data */}
        {trendingTools.length > 0 && (
          <section>
            <SectionHeader
              icon={<TrendingUp className="h-4 w-4 text-orange-500" />}
              title="Your top tools"
              action={<Link to="/tools" className="text-xs text-primary hover:underline flex items-center gap-1">All tools <ArrowRight className="h-3 w-3" /></Link>}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {trendingTools.map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
            </div>
          </section>
        )}

        {/* Start here — first-time visitors only */}
        {recentTools.length === 0 && favoriteTools.length === 0 && (
          <section>
            <SectionHeader
              icon={<Sparkles className="h-4 w-4 text-violet-500" />}
              title="Start here"
              action={<Link to="/tools" className="text-xs text-primary hover:underline flex items-center gap-1">Browse all <ArrowRight className="h-3 w-3" /></Link>}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {['json-formatter', 'image-compressor', 'pdf-merger', 'regex-tester'].map(id => {
                const t = getToolById(id)
                return t ? <ToolCard key={t.id} tool={t} compact /> : null
              })}
            </div>
          </section>
        )}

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
              {recentTools.map(tool => {
                const entry = getRecentEntries().find(e => e.id === tool.id)
                const ago = entry ? timeAgo(entry.ts) : ''
                return (
                  <div key={tool.id} className="relative">
                    <ToolCard tool={tool} compact />
                    {ago && (
                      <span className="absolute top-1.5 right-1.5 text-[9px] font-medium text-muted-foreground/70 bg-background/80 rounded px-1 pointer-events-none">
                        {ago}
                      </span>
                    )}
                  </div>
                )
              })}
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
        <div ref={divider1Ref} className="section-divider" />
        <section ref={featuredRef} className="reveal">
          <SectionHeader
            title="Featured Tools"
            action={<Link to="/tools" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>}
          />
          <div ref={featuredGridRef} className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {featured.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        </section>

        {/* Categories */}
        <div ref={divider2Ref} className="section-divider" />
        <section ref={categoriesRef} className="reveal">
          <SectionHeader
            title="Browse by Category"
            action={<span className="text-xs text-muted-foreground">{CATEGORIES.length} categories</span>}
          />
          <div ref={categoriesGridRef} className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map(cat => {
              const Icon = getIcon(cat.icon)
              const catTools = getToolsByCategory(cat.id)
              const maxTools = Math.max(...CATEGORIES.map(c => getToolsByCategory(c.id).length))
              const colors = CATEGORY_COLORS[cat.id] ?? { bg: 'bg-primary/5', icon: 'text-primary', border: 'border-primary/20' }
              const previewTools = catTools.slice(0, 3)
              return (
                <Link key={cat.id} to={`/category/${cat.id}`}
                  onMouseMove={(e) => {
                    const el = e.currentTarget
                    const { left, top, width, height } = el.getBoundingClientRect()
                    el.style.setProperty('--rx', `${((e.clientY - top) / height - 0.5) * -8}deg`)
                    el.style.setProperty('--ry', `${((e.clientX - left) / width - 0.5) * 8}deg`)
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.setProperty('--rx', '0deg')
                    e.currentTarget.style.setProperty('--ry', '0deg')
                  }}
                  className={cn('group relative flex flex-col rounded-xl border bg-card p-4 card-shadow card-shadow-hover tilt-card holo-card transition-[box-shadow,border-color,transform] hover:border-primary/30 overflow-hidden', colors.border)}>
                  <div className="shimmer-hover" />
                  {/* Header row */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className={cn('rounded-xl p-2.5 shrink-0 transition-transform group-hover:scale-110 duration-300', colors.bg)}>
                      <Icon className={cn('h-5 w-5', colors.icon)} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-[14px]">{cat.label}</h3>
                        <span className="text-[11px] font-mono font-medium text-muted-foreground shrink-0">{catTools.length}</span>
                      </div>
                      {/* Count bar */}
                      <div className="mt-1.5 h-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all duration-500', colors.icon.replace('text-', 'bg-').replace(' dark:text-', ' dark:bg-'))}
                          style={{ width: `${Math.round((catTools.length / maxTools) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  {/* Tool name chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {previewTools.map(t => (
                      <span key={t.id} className={cn('text-[11px] px-2 py-0.5 rounded-full border', colors.bg, colors.border, colors.icon)}>
                        {t.name}
                      </span>
                    ))}
                    {catTools.length > 3 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full border border-border text-muted-foreground">
                        +{catTools.length - 3} more
                      </span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* FAQ */}
        <div ref={divider3Ref} className="section-divider" />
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
    <div className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium animate-fade-in', bg, color)}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>
  )
}

function SectionHeader({ icon, badge, title, action }: { icon?: React.ReactNode; badge?: React.ReactNode; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {icon}{badge}
        <h2 className="text-[15px] font-bold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  )
}
