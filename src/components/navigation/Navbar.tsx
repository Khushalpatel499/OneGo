import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Search, Sun, Moon, Monitor, Menu, X } from 'lucide-react'
import { useTheme } from '@/app/providers/ThemeProvider'
import { Button } from '@/components/ui/button'
import { CATEGORIES } from '@/registry/tool-categories'

export function Navbar({ onSearchOpen }: { onSearchOpen?: () => void }) {
  const { theme, setTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleTheme = () => {
    setSpinning(true)
    setTheme(nextTheme)
    setTimeout(() => setSpinning(false), 520)
  }

  const themeIcons = { light: Sun, dark: Moon, system: Monitor }
  const ThemeIcon = themeIcons[theme]
  const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'

  return (
    <header className={`sticky top-0 z-50 w-full glass-nav transition-all duration-300 ${scrolled ? 'shadow-sm' : ''}`}>
      <div className={`mx-auto flex max-w-7xl items-center gap-4 px-4 transition-all duration-300 ${scrolled ? 'h-11' : 'h-14'}`}>
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="ng1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6d28d9"/>
                <stop offset="100%" stopColor="#06b6d4"/>
              </linearGradient>
              <linearGradient id="ng2" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4"/>
                <stop offset="100%" stopColor="#6d28d9"/>
              </linearGradient>
            </defs>
            <rect x="3" y="7" width="18" height="18" rx="4.5" fill="url(#ng1)" opacity="0.93"/>
            <rect x="11" y="7" width="18" height="18" rx="4.5" fill="url(#ng2)" opacity="0.93" transform="rotate(18 20 16)"/>
            <rect x="13" y="12" width="7" height="7" rx="2" fill="white" opacity="0.28" transform="rotate(9 16 16)"/>
          </svg>
          <span className="hidden sm:block">OneGo</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 ml-2">
          {CATEGORIES.map(cat => {
            const isActive = location.pathname.startsWith(`/category/${cat.id}`)
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className={`relative px-3 py-1.5 text-sm rounded-md hover:bg-accent transition-colors nav-underline ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {cat.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex-1" />

        {/* Search button — opens command palette */}
        <button
          onClick={onSearchOpen}
          className="hidden sm:flex items-center gap-2 rounded-md border border-input bg-background px-3 h-8 w-52 text-xs text-muted-foreground hover:border-primary/50 transition-colors btn-shine search-glow"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1 text-left">Search tools…</span>
          <kbd className="hidden lg:inline-flex h-4 items-center rounded border bg-muted px-1 text-[10px]">⌘K</kbd>
        </button>

        {/* Mobile search */}
        <Button variant="ghost" size="icon" className="h-8 w-8 sm:hidden" onClick={onSearchOpen}>
          <Search className="h-4 w-4" />
        </Button>

        {/* Theme toggle */}
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleTheme}>
          <ThemeIcon className={`h-4 w-4 ${spinning ? 'theme-icon-spin' : ''}`} />
        </Button>

        {/* Mobile menu */}
        <Button variant="ghost" size="icon" className="h-8 w-8 md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="md:hidden border-t bg-background px-4 py-3 space-y-1">
          <Link
            to="/tools"
            className="block px-3 py-2 text-sm font-medium rounded-md hover:bg-accent transition-colors"
            onClick={() => setMenuOpen(false)}
          >
            All Tools
          </Link>
          {CATEGORIES.map(cat => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="block px-3 py-2 text-sm rounded-md hover:bg-accent transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {cat.label}
            </Link>
          ))}
          <Link
            to="/about"
            className="block px-3 py-2 text-sm rounded-md hover:bg-accent transition-colors"
            onClick={() => setMenuOpen(false)}
          >
            About
          </Link>
        </div>
      )}
    </header>
  )
}
