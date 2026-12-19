import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Sun, Moon, Monitor, Menu, X, Zap } from 'lucide-react'
import { useTheme } from '@/app/providers/ThemeProvider'
import { Button } from '@/components/ui/button'
import { CATEGORIES } from '@/registry/tool-categories'

export function Navbar({ onSearchOpen }: { onSearchOpen?: () => void }) {
  const { theme, setTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  const themeIcons = { light: Sun, dark: Moon, system: Monitor }
  const ThemeIcon = themeIcons[theme]
  const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <div className="rounded-lg bg-primary p-1.5">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="hidden sm:block">OneGo</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 ml-2">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-md hover:bg-accent transition-colors"
            >
              {cat.label}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        {/* Search button — opens command palette */}
        <button
          onClick={onSearchOpen}
          className="hidden sm:flex items-center gap-2 rounded-md border border-input bg-background px-3 h-8 w-52 text-xs text-muted-foreground hover:border-primary/50 transition-colors"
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
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setTheme(nextTheme)}>
          <ThemeIcon className="h-4 w-4" />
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
