import { Link } from 'react-router-dom'
import { Zap, ShieldCheck, Mail } from 'lucide-react'
import { siteConfig } from '@/config/site'

export function Footer() {
  return (
    <footer className="border-t">
      <div className="px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-1.5 font-semibold text-foreground">
            <div className="rounded-md bg-primary p-1">
              <Zap className="h-3 w-3 text-primary-foreground" />
            </div>
            {siteConfig.name}
          </Link>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
          <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
          <a href={`mailto:${siteConfig.email}`} className="hover:text-foreground transition-colors flex items-center gap-1">
            <Mail className="h-3 w-3" />{siteConfig.email}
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
