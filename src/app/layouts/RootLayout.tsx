import { useState, useEffect, useCallback } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar } from '@/components/navigation/Sidebar'
import { Footer } from '@/components/navigation/Footer'
import { CommandPalette } from '@/components/common/CommandPalette'
import { PwaInstallBanner } from '@/components/common/PwaInstallBanner'
import { ScrollToTop } from '@/components/common/ScrollToTop'
import { BackToTopButton } from '@/components/common/BackToTopButton'
import { RouteProgressBar } from '@/components/common/RouteProgressBar'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { ShortcutsModal } from '@/components/common/ShortcutsModal'
import { OfflineBanner } from '@/components/common/OfflineBanner'
import { MobileBottomNav } from '@/components/navigation/MobileBottomNav'
import { PageTransition } from '@/components/common/PageTransition'
import { AppContext } from '@/app/providers/AppContext'
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut'
import { recordToolVisit } from '@/lib/recentTools'
import { recordToolUsage, checkMilestone } from '@/hooks/useToolUsage'
import { useToast } from '@/hooks/useToast'

export function RootLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem('sidebar-collapsed') === 'true'
  )
  const location = useLocation()
  const { info } = useToast()

  useEffect(() => {
    const match = location.pathname.match(/^\/tools\/(.+)$/)
    if (match) {
      recordToolVisit(match[1])
      recordToolUsage(match[1])
      const msg = checkMilestone()
      if (msg) setTimeout(() => info(msg), 600)
    }
  }, [location.pathname, info])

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
      <PageTransition />
      <RouteProgressBar />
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
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="mh1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6d28d9"/>
                  <stop offset="100%" stopColor="#06b6d4"/>
                </linearGradient>
                <linearGradient id="mh2" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4"/>
                  <stop offset="100%" stopColor="#6d28d9"/>
                </linearGradient>
              </defs>
              <rect x="3" y="7" width="18" height="18" rx="4.5" fill="url(#mh1)" opacity="0.93"/>
              <rect x="11" y="7" width="18" height="18" rx="4.5" fill="url(#mh2)" opacity="0.93" transform="rotate(18 20 16)"/>
              <rect x="13" y="12" width="7" height="7" rx="2" fill="white" opacity="0.28" transform="rotate(9 16 16)"/>
            </svg>
            <span className="font-bold text-[15px] tracking-tight">OneGo</span>
          </div>
        </header>

        <OfflineBanner />
        <main className="flex-1">
          <ErrorBoundary resetKey={location.pathname}>
            <AppContext.Provider value={{ openPalette }}>
              <Outlet />
            </AppContext.Provider>
          </ErrorBoundary>
        </main>

        <Footer />
      </div>

      <CommandPalette open={paletteOpen} onClose={closePalette} />
      <ShortcutsModal open={shortcutsOpen} onClose={closeShortcuts} />
      <PwaInstallBanner />
      <BackToTopButton />
      <MobileBottomNav onSearchOpen={openPalette} />
    </div>
  )
}
