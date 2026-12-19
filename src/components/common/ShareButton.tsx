import { Check, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useClipboard } from '@/hooks/useClipboard'
import { useToast } from '@/hooks/useToast'

export function ShareButton() {
  const { copied, copy } = useClipboard()
  const { success } = useToast()

  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ url }).catch(() => null)
    } else {
      await copy(url)
      success('Link copied to clipboard')
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5">
      {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Share'}
    </Button>
  )
}
