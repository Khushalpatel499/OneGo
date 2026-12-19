import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useClipboard } from '@/hooks/useClipboard'
import { useToast } from '@/hooks/useToast'

interface CopyButtonProps {
  text: string
  className?: string
  size?: 'sm' | 'default'
  silent?: boolean
}

export function CopyButton({ text, className, size = 'sm', silent = false }: CopyButtonProps) {
  const { copied, copy } = useClipboard()
  const { success } = useToast()

  async function handleCopy() {
    const ok = await copy(text)
    if (ok && !silent) success('Copied to clipboard')
  }

  return (
    <Button
      variant="outline"
      size={size}
      onClick={handleCopy}
      className={cn('gap-1.5', className)}
      disabled={!text}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  )
}
