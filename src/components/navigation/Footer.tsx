import { Link } from 'react-router-dom'
import { ShieldCheck, Mail } from 'lucide-react'
import { siteConfig } from '@/config/site'

export function Footer() {
  return (
    <footer className="border-t">
      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-semibold text-foreground">
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="fg1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6d28d9"/>
                  <stop offset="100%" stopColor="#06b6d4"/>
                </linearGradient>
                <linearGradient id="fg2" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4"/>
                  <stop offset="100%" stopColor="#6d28d9"/>
                </linearGradient>
              </defs>
              <rect x="3" y="7" width="18" height="18" rx="4.5" fill="url(#fg1)" opacity="0.93"/>
              <rect x="11" y="7" width="18" height="18" rx="4.5" fill="url(#fg2)" opacity="0.93" transform="rotate(18 20 16)"/>
              <rect x="13" y="12" width="7" height="7" rx="2" fill="white" opacity="0.28" transform="rotate(9 16 16)"/>
            </svg>
            {siteConfig.name}
          </Link>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
          <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
          <Link to="/tools" className="hover:text-foreground transition-colors">All Tools</Link>
          <a href={`mailto:${siteConfig.email}`} className="hover:text-foreground transition-colors flex items-center gap-1">
            <Mail className="h-3 w-3" />Contact
          </a>
        </div>
        <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
          <ShieldCheck className="h-3 w-3" />
          All processing is local
        </div>
      </div>
    </footer>
  )
}
