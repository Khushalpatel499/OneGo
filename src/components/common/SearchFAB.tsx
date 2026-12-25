import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import { useAppContext } from '@/app/providers/AppContext'

export function SearchFAB() {
  const { openPalette } = useAppContext()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      onClick={openPalette}
      aria-label="Search tools"
      className={`fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full border border-primary/30 bg-background/90 backdrop-blur-md px-4 h-11 text-sm font-medium text-foreground shadow-lg shadow-primary/10 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-300 md:hidden ${visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}`}
    >
      <Search className="h-4 w-4" />
      Search tools
    </button>
  )
}
