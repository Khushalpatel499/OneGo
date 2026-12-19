import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { PrivacyNotice } from '@/components/common/PrivacyNotice'
import { RelatedTools } from '@/components/common/RelatedTools'
import { ShareButton } from '@/components/common/ShareButton'
import { FavoriteButton } from '@/components/common/FavoriteButton'
import { ToolFeedback } from '@/components/common/ToolFeedback'
import { CATEGORIES } from '@/registry/tool-categories'
import { useHead } from '@/hooks/useHead'

interface ToolLayoutProps {
  toolId: string
  name: string
  description: string
  category: string
  children: React.ReactNode
}

export function ToolLayout({ toolId, name, description, category, children }: ToolLayoutProps) {
  const cat = CATEGORIES.find(c => c.id === category)
  useHead({ title: name, description })

  return (
    <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground transition-colors flex items-center gap-1">
          <Home className="h-3.5 w-3.5" />
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/category/${category}`} className="hover:text-foreground transition-colors capitalize">
          {cat?.label ?? category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">{name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
          <p className="text-muted-foreground mt-1">{description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <FavoriteButton toolId={toolId} />
          <ShareButton />
        </div>
      </div>

      <PrivacyNotice />

      {/* Tool content */}
      <div>{children}</div>

      <div className="border-t pt-6 space-y-6">
        <ToolFeedback toolId={toolId} />
        <RelatedTools toolId={toolId} />
      </div>
    </div>
  )
}
