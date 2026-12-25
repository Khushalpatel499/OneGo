import { useState } from 'react'
import { Check, Share2, Copy, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'

interface ShareButtonProps {
  name?: string
  description?: string
}

export function ShareButton({ name, description }: ShareButtonProps) {
  const { success } = useToast()
  const [copied, setCopied] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const url = window.location.href

  async function copyUrl() {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    success('Link copied!')
    setTimeout(() => setCopied(false), 2000)
    setMenuOpen(false)
  }

  async function copyCard() {
    const text = name && description
      ? `🔧 ${name} — OneGo\n${description}\n👉 ${url}`
      : url
    await navigator.clipboard.writeText(text)
    success('Share card copied!')
    setMenuOpen(false)
  }

  async function nativeShare() {
    if (navigator.share) {
      await navigator.share({ title: name, text: description, url }).catch(() => null)
    }
    setMenuOpen(false)
  }

  // Simple share if no name/description provided
  if (!name) {
    return (
      <Button variant="outline" size="sm" onClick={copyUrl} className="gap-1.5">
        {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Share2 className="h-3.5 w-3.5" />}
        {copied ? 'Copied' : 'Share'}
      </Button>
    )
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setMenuOpen(o => !o)}
        className="gap-1.5"
      >
        <Share2 className="h-3.5 w-3.5" />
        Share
      </Button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-full mt-1.5 z-50 w-52 rounded-xl border bg-popover shadow-xl animate-slide-up overflow-hidden">
            <button
              onClick={copyUrl}
              className={cn('w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm hover:bg-accent transition-colors text-left')}
            >
              <Copy className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              Copy link
            </button>
            <button
              onClick={copyCard}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm hover:bg-accent transition-colors text-left border-t"
            >
              <Share2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span>
                Copy share card
                <span className="block text-[10px] text-muted-foreground">For Slack, Discord, Twitter</span>
              </span>
            </button>
            {typeof navigator.share === 'function' && (
              <button
                onClick={nativeShare}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm hover:bg-accent transition-colors text-left border-t"
              >
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                Share via…
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
