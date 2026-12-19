import { useState, useEffect, useCallback } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, Zap } from 'lucide-react'
import { Sidebar } from '@/components/navigation/Sidebar'
import { Footer } from '@/components/navigation/Footer'
import { CommandPalette } from '@/components/common/CommandPalette'
import { PwaInstallBanner } from '@/components/common/PwaInstallBanner'
import { ScrollToTop } from '@/components/common/ScrollToTop'
import { BackToTopButton } from '@/components/common/BackToTopButton'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { ShortcutsModal } from '@/components/common/ShortcutsModal'
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut'
import { recordToolVisit } from '@/lib/recentTools'

export function RootLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem('sidebar-collapsed') === 'true'
  )
  const location = useLocation()

  useEffect(() => {
    const match = location.pathname.match(/^\/tools\/(.+)$/)
    if (match) recordToolVisit(match[1])
  }, [location.pathname])

  // Close mobile sidebar on route change
  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  const openPalette = useCallback(() => setPaletteOpen(true), [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])
  const toggleShortcuts = useCallback(() => setShortcutsOpen(s => !s), [])
  const closeShortcuts = useCallback(() => setShortcutsOpen(false), [])
  const toggleCollapsed = useCallback(() => {
    setSidebarCollapsed(c => {
      localStorage.setItem('sidebar-collapsed', String(!c))
      return !c
    })
  }, [])

  useKeyboardShortcut('k', true, openPalette)
  useKeyboardShortcut('?', false, toggleShortcuts)

  return (
    <div className="sidebar-layout bg-background">
      <ScrollToTop />

      <Sidebar
        onSearchOpen={openPalette}
        mobileOpen={sidebarOpen}
        onMobileClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleCollapsed}
      />

      {/* Main content — padding-left matches sidebar width, transitions with it */}
      <div className={`sidebar-content-offset flex flex-col min-h-screen${sidebarCollapsed ? ' is-collapsed' : ''}`}>
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-30 flex items-center gap-3 h-14 px-4 border-b bg-card/95 backdrop-blur-md">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-gradient-to-br from-violet-500 to-purple-600 p-1 shadow-sm">
              <Zap className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-[15px] tracking-tight">OneGo</span>
          </div>
        </header>

        <main className="flex-1">
          <ErrorBoundary resetKey={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>

        <Footer />
      </div>

      <CommandPalette open={paletteOpen} onClose={closePalette} />
      <ShortcutsModal open={shortcutsOpen} onClose={closeShortcuts} />
      <PwaInstallBanner />
      <BackToTopButton />
    </div>
  )
}
