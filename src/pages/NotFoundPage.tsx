import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHead } from '@/hooks/useHead'

export default function NotFoundPage() {
  useHead({ title: '404 — Page Not Found' })
  return (
    <div className="animate-fade-in px-6 py-24 text-center space-y-4">
      <SearchX className="mx-auto h-12 w-12 text-muted-foreground" />
      <h1 className="text-3xl font-bold">404</h1>
      <p className="text-muted-foreground">This page doesn't exist or was moved.</p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Button variant="outline" asChild><Link to="/">Go home</Link></Button>
        <Button asChild><Link to="/tools">Browse tools</Link></Button>
      </div>
    </div>
  )
}
