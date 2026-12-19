import { useEffect } from 'react'
import { siteConfig } from '@/config/site'

interface HeadMeta {
  title?: string
  description?: string
}

export function useHead({ title, description }: HeadMeta) {
  useEffect(() => {
    const prev = document.title
    const metaDesc = document.querySelector('meta[name="description"]')
    const ogTitle = document.querySelector('meta[property="og:title"]')
    const ogDesc = document.querySelector('meta[property="og:description"]')
    const twTitle = document.querySelector('meta[name="twitter:title"]')
    const twDesc = document.querySelector('meta[name="twitter:description"]')
    const prevDesc = metaDesc?.getAttribute('content') ?? ''
    const prevOgTitle = ogTitle?.getAttribute('content') ?? ''
    const prevOgDesc = ogDesc?.getAttribute('content') ?? ''
    const prevTwTitle = twTitle?.getAttribute('content') ?? ''
    const prevTwDesc = twDesc?.getAttribute('content') ?? ''

    if (title) {
      const full = `${title} — ${siteConfig.name}`
      document.title = full
      ogTitle?.setAttribute('content', full)
      twTitle?.setAttribute('content', full)
    }
    if (description) {
      metaDesc?.setAttribute('content', description)
      ogDesc?.setAttribute('content', description)
      twDesc?.setAttribute('content', description)
    }

    return () => {
      document.title = prev
      metaDesc?.setAttribute('content', prevDesc)
      ogTitle?.setAttribute('content', prevOgTitle)
      ogDesc?.setAttribute('content', prevOgDesc)
      twTitle?.setAttribute('content', prevTwTitle)
      twDesc?.setAttribute('content', prevTwDesc)
    }
  }, [title, description])
}
