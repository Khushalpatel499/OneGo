import { Link, useLocation } from 'react-router-dom'
import { Home, LayoutGrid, Search, Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFavorites } from '@/hooks/useFavorites'

interface MobileBottomNavProps {
  onSearchOpen: () => void
}

export function MobileBottomNav({ onSearchOpen }: MobileBottomNavProps) {
  const location = useLocation()
  const { favoriteTools } = useFavorites()
  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-card/95 backdrop-blur-md">
      <div className="flex items-center h-16 px-2">
        <NavBtn to="/" icon={Home} label="Home" active={isActive('/')} />
        <NavBtn to="/tools" icon={LayoutGrid} label="Tools" active={isActive('/tools')} />
        <button
          onClick={onSearchOpen}
          className="flex-1 flex flex-col items-center justify-center gap-1 py-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Search className="h-5 w-5" />
          <span className="text-[10px] font-medium">Search</span>
        </button>
        <NavBtn to="/tools?sort=new" icon={Heart} label="Saved" active={isActive('/tools') && location.search === '?sort=new'} badge={favoriteTools.length} />
      </div>
    </nav>
  )
}

function NavBtn({ to, icon: Icon, label, active, badge }: {
  to: string
  icon: React.ElementType
  label: string
  active: boolean
  badge?: number
}) {
  return (
    <Link to={to} className={cn(
      'flex-1 flex flex-col items-center justify-center gap-1 py-2 transition-colors relative',
      active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
    )}>
      <div className="relative">
        <Icon className="h-5 w-5" />
        {!!badge && badge > 0 && (
          <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </div>
      <span className={cn('text-[10px] font-medium', active && 'text-primary')}>{label}</span>
      {active && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-primary" />}
    </Link>
  )
}
