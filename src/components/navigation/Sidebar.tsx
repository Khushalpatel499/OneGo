import { Link, useLocation } from 'react-router-dom'
import { Search, Home, LayoutGrid, Info, Sun, Moon, Monitor, Zap, X, Sparkles, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useTheme } from '@/app/providers/ThemeProvider'
import { CATEGORIES } from '@/registry/tool-categories'
import { getAllTools } from '@/registry/tool-registry'
import { getIcon } from '@/lib/icons'
import { cn } from '@/lib/utils'

// Static maps — Tailwind needs full class strings at build time, no concatenation
const CAT_ICON_DEFAULT: Record<string, string> = {
  images:    'text-muted-foreground group-hover:text-violet-600 dark:group-hover:text-violet-400',
  pdf:       'text-muted-foreground group-hover:text-red-600 dark:group-hover:text-red-400',
  developer: 'text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400',
  data:      'text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
  files:     'text-muted-foreground group-hover:text-orange-600 dark:group-hover:text-orange-400',
  text:      'text-muted-foreground group-hover:text-pink-600 dark:group-hover:text-pink-400',
}
const CAT_ICON_ACTIVE: Record<string, string> = {
  images:    'text-violet-600 dark:text-violet-400',
  pdf:       'text-red-600 dark:text-red-400',
  developer: 'text-blue-600 dark:text-blue-400',
  data:      'text-emerald-600 dark:text-emerald-400',
  files:     'text-orange-600 dark:text-orange-400',
  text:      'text-pink-600 dark:text-pink-400',
}
const CAT_BG_DEFAULT: Record<string, string> = {
  images:    'group-hover:bg-violet-100 dark:group-hover:bg-violet-900/30',
  pdf:       'group-hover:bg-red-100 dark:group-hover:bg-red-900/30',
  developer: 'group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30',
  data:      'group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30',
  files:     'group-hover:bg-orange-100 dark:group-hover:bg-orange-900/30',
  text:      'group-hover:bg-pink-100 dark:group-hover:bg-pink-900/30',
}
const CAT_BG_ACTIVE: Record<string, string> = {
  images:    'bg-violet-100 dark:bg-violet-900/30',
  pdf:       'bg-red-100 dark:bg-red-900/30',
  developer: 'bg-blue-100 dark:bg-blue-900/30',
  data:      'bg-emerald-100 dark:bg-emerald-900/30',
  files:     'bg-orange-100 dark:bg-orange-900/30',
  text:      'bg-pink-100 dark:bg-pink-900/30',
}
const CAT_COUNT_ACTIVE: Record<string, string> = {
  images:    'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400',
  pdf:       'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
  developer: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  data:      'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
  files:     'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
  text:      'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400',
}

interface SidebarProps {
  onSearchOpen?: () => void
  mobileOpen?: boolean
  onMobileClose?: () => void
  collapsed?: boolean
  onToggleCollapse?: () => void
}

export function Sidebar({ onSearchOpen, mobileOpen, onMobileClose, collapsed = false, onToggleCollapse }: SidebarProps) {
  const location = useLocation()
  const { theme, setTheme } = useTheme()
  const allTools = getAllTools()

  const themeIcons = { light: Sun, dark: Moon, system: Monitor }
  const ThemeIcon = themeIcons[theme]
  const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'

  const isActive = (path: string) => location.pathname === path
  const isCatActive = (id: string) => location.pathname === `/category/${id}`

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside className={cn('sidebar-rail', mobileOpen && 'is-open', collapsed && 'is-collapsed')}>

        {/* Logo row */}
        <div className="flex items-center justify-between px-3 h-14 border-b shrink-0">
          <Link
            to="/"
            onClick={onMobileClose}
            className={cn('flex items-center gap-2.5 font-bold text-[15px] tracking-tight overflow-hidden transition-all', collapsed ? 'w-8' : 'flex-1')}
          >
            <div className="rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 p-1.5 shrink-0 shadow-sm">
              <Zap className="h-3.5 w-3.5 text-white" />
            </div>
            <span className={cn('transition-all duration-200 whitespace-nowrap', collapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100')}>OneGo</span>
          </Link>
          <div className="flex items-center gap-0.5">
            {!collapsed && (
              <button
                onClick={() => setTheme(nextTheme)}
                title="Toggle theme"
                className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <ThemeIcon className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={onMobileClose}
              className="md:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-2 pt-3 pb-2 shrink-0">
          {collapsed ? (
            <button
              onClick={onSearchOpen}
              title="Search tools"
              className="w-full flex items-center justify-center rounded-lg border bg-muted/60 h-9 text-muted-foreground hover:bg-accent hover:border-primary/30 hover:text-foreground transition-all"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
            </button>
          ) : (
            <button
              onClick={onSearchOpen}
              className="w-full flex items-center gap-2 rounded-lg border bg-muted/60 px-3 h-9 text-[13px] text-muted-foreground hover:bg-accent hover:border-primary/30 hover:text-foreground transition-all"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 text-left">Search tools…</span>
              <kbd className="hidden sm:inline-flex h-4 items-center rounded border bg-background px-1 text-[10px] font-mono">⌘K</kbd>
            </button>
          )}
        </div>

        {/* Scrollable nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-1 scrollbar-thin">

          {/* Main links */}
          <div className="space-y-0.5">
            <NavItem to="/"       icon={Home}       label="Home"      active={isActive('/')}      onClick={onMobileClose} collapsed={collapsed} />
            <NavItem to="/tools"  icon={LayoutGrid} label="All Tools" active={isActive('/tools')} onClick={onMobileClose} collapsed={collapsed} />
            <NavItem to="/about"  icon={Info}       label="About"     active={isActive('/about')} onClick={onMobileClose} collapsed={collapsed} />
          </div>

          {/* Categories label */}
          <div className={cn('mt-5 mb-1.5 px-2 overflow-hidden transition-all', collapsed ? 'opacity-0 h-0 mt-3' : 'opacity-100')}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
              Categories
            </p>
          </div>

          {/* Category links */}
          <div className="space-y-0.5">
            {CATEGORIES.map(cat => {
              const Icon = getIcon(cat.icon)
              const count = allTools.filter(t => t.category === cat.id).length
              const active = isCatActive(cat.id)
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  onClick={onMobileClose}
                  title={collapsed ? cat.label : undefined}
                  className={cn(
                    'group relative flex items-center gap-2.5 px-2 py-2 rounded-lg text-[13px] transition-all',
                    collapsed ? 'justify-center' : '',
                    active
                      ? 'bg-accent text-foreground font-semibold'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                >
                  {active && <span className="nav-indicator" />}
                  <div className={cn(
                    'rounded-md p-1 shrink-0 transition-colors',
                    active
                      ? CAT_BG_ACTIVE[cat.id]
                      : CAT_BG_DEFAULT[cat.id]
                  )}>
                    <Icon className={cn(
                      'h-3.5 w-3.5 transition-colors',
                      active
                        ? CAT_ICON_ACTIVE[cat.id]
                        : CAT_ICON_DEFAULT[cat.id]
                    )} />
                  </div>
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{cat.label}</span>
                      <span className={cn(
                        'text-[10px] font-mono tabular-nums shrink-0 rounded-full px-1.5 py-0.5 transition-colors',
                        active
                          ? CAT_COUNT_ACTIVE[cat.id]
                          : 'text-muted-foreground/50'
                      )}>
                        {count}
                      </span>
                    </>
                  )}
                </Link>
              )
            })}
          </div>

          {/* New tools promo — hidden when collapsed */}
          {!collapsed && (
            <div className="mt-4 mx-1">
              <Link
                to="/tools?sort=new"
                onClick={onMobileClose}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 border border-violet-200/60 dark:border-violet-800/30 px-3 py-2.5 text-[12px] font-medium text-violet-700 dark:text-violet-400 hover:from-violet-100 hover:to-purple-100 dark:hover:from-violet-950/50 dark:hover:to-purple-950/50 transition-all"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>New tools added</span>
                <span className="ml-auto bg-violet-500 text-white text-[10px] rounded-full px-1.5 py-0.5 font-semibold">9</span>
              </Link>
            </div>
          )}
        </nav>

        {/* Footer strip */}
        <div className="px-3 py-3 border-t shrink-0">
          {/* Collapse toggle — desktop only */}
          <button
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:flex w-full items-center justify-center gap-2 rounded-lg h-8 text-[12px] text-muted-foreground hover:text-foreground hover:bg-accent transition-colors mb-2"
          >
            {collapsed
              ? <PanelLeftOpen className="h-4 w-4" />
              : <><PanelLeftClose className="h-4 w-4" /><span>Collapse</span></>}
          </button>
          {collapsed ? (
            <button
              onClick={() => setTheme(nextTheme)}
              title="Toggle theme"
              className="flex w-full items-center justify-center rounded-lg h-8 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <ThemeIcon className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <span>·</span>
              <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
              <span>·</span>
              <span className="font-mono font-medium">{allTools.length} tools</span>
            </div>
          )}
        </div>

      </aside>
    </>
  )
}

function NavItem({ to, icon: Icon, label, active, onClick, collapsed }: {
  to: string
  icon: React.ElementType
  label: string
  active: boolean
  onClick?: () => void
  collapsed?: boolean
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={cn(
        'relative flex items-center gap-2.5 px-2 py-2 rounded-lg text-[13px] font-medium transition-all',
        collapsed ? 'justify-center' : '',
        active
          ? 'bg-foreground text-background'
          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
      )}
    >
      {active && <span className="nav-indicator" />}
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && label}
    </Link>
  )
}
