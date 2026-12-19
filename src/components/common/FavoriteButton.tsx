import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useFavorites } from '@/hooks/useFavorites'

export function FavoriteButton({ toolId }: { toolId: string }) {
  const { toggle, isFavorite } = useFavorites()
  const active = isFavorite(toolId)

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => toggle(toolId)}
      className="gap-1.5"
      aria-label={active ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Heart className={cn('h-3.5 w-3.5', active && 'fill-red-500 text-red-500')} />
      {active ? 'Saved' : 'Save'}
    </Button>
  )
}
