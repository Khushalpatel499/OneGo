import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getToolById } from '@/registry/tool-registry'
import { getIcon } from '@/lib/icons'
import { cn } from '@/lib/utils'
import { useHead } from '@/hooks/useHead'

interface Collection {
  id: string
  title: string
  description: string
  emoji: string
  color: string
  bg: string
  border: string
  toolIds: string[]
}

const COLLECTIONS: Collection[] = [
  {
    id: 'developer-daily',
    title: "Developer's Daily Kit",
    description: 'The tools every developer reaches for every single day.',
    emoji: '⚡',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    border: 'border-blue-200/60 dark:border-blue-800/30',
    toolIds: ['json-formatter', 'jwt-decoder', 'regex-tester', 'uuid-generator', 'timestamp-converter', 'base64', 'url-encoder', 'string-hash'],
  },
  {
    id: 'designer-kit',
    title: "Designer's Toolkit",
    description: 'Color, image and CSS tools for UI/UX designers.',
    emoji: '🎨',
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/30',
    border: 'border-violet-200/60 dark:border-violet-800/30',
    toolIds: ['color-picker', 'color-gradient-generator', 'color-contrast-checker', 'color-shades', 'favicon-generator', 'image-compressor', 'svg-optimizer', 'glassmorphism-generator'],
  },
  {
    id: 'finance-toolkit',
    title: 'Finance Toolkit',
    description: 'Personal finance calculators for everyday money decisions.',
    emoji: '💰',
    color: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-50 dark:bg-yellow-950/30',
    border: 'border-yellow-200/60 dark:border-yellow-800/30',
    toolIds: ['sip-calculator', 'fd-calculator', 'loan-calculator-finance', 'gst-calculator', 'compound-interest-finance', 'inflation-calculator', 'currency-converter-finance', 'invoice-generator'],
  },
  {
    id: 'content-creator',
    title: 'Content Creator Pack',
    description: 'Everything you need to create, edit and share content.',
    emoji: '✍️',
    color: 'text-pink-600 dark:text-pink-400',
    bg: 'bg-pink-50 dark:bg-pink-950/30',
    border: 'border-pink-200/60 dark:border-pink-800/30',
    toolIds: ['word-counter', 'lorem-ipsum', 'markdown-preview', 'text-to-speech', 'qr-code-generator', 'image-compressor', 'meme-generator', 'fancy-text'],
  },
  {
    id: 'pdf-poweruser',
    title: 'PDF Power User',
    description: 'Complete PDF workflow — merge, split, annotate, protect.',
    emoji: '📄',
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30',
    border: 'border-red-200/60 dark:border-red-800/30',
    toolIds: ['pdf-merger', 'pdf-splitter', 'pdf-compressor', 'pdf-annotator', 'pdf-to-text', 'pdf-watermark', 'pdf-password', 'pdf-preview'],
  },
  {
    id: 'security-essentials',
    title: 'Security Essentials',
    description: 'Encrypt, hash, generate keys and verify passwords.',
    emoji: '🔐',
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200/60 dark:border-emerald-800/30',
    toolIds: ['aes-cipher', 'bcrypt-tool', 'totp-generator', 'password-generator', 'password-strength-checker', 'rsa-key-generator', 'hmac-generator', 'secure-notes'],
  },
  {
    id: 'image-studio',
    title: 'Image Studio',
    description: 'Full image editing workflow without any app install.',
    emoji: '🖼️',
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/30',
    border: 'border-violet-200/60 dark:border-violet-800/30',
    toolIds: ['image-compressor', 'image-resizer', 'image-cropper', 'background-remover', 'image-watermark', 'image-filters', 'social-media-resizer', 'image-stitcher'],
  },
  {
    id: 'fun-random',
    title: 'Fun & Random',
    description: 'Decision makers, games and viral tools.',
    emoji: '🎲',
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/30',
    border: 'border-orange-200/60 dark:border-orange-800/30',
    toolIds: ['spin-wheel', 'coin-flipper', 'name-picker', 'random-number-generator', 'dice-roller', 'emoji-picker', 'typing-speed-test', 'pomodoro-timer'],
  },
  {
    id: 'data-engineer',
    title: 'Data Engineer Pack',
    description: 'Transform, validate and visualize data in any format.',
    emoji: '📊',
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200/60 dark:border-emerald-800/30',
    toolIds: ['json-formatter', 'csv-to-json', 'excel-to-json', 'yaml-to-json', 'json-diff', 'json-schema-validator', 'chart-generator', 'data-faker'],
  },
]

const CAT_ICON_BG: Record<string, string> = {
  images: 'bg-violet-100 dark:bg-violet-900/30', pdf: 'bg-red-100 dark:bg-red-900/30',
  developer: 'bg-blue-100 dark:bg-blue-900/30', data: 'bg-emerald-100 dark:bg-emerald-900/30',
  files: 'bg-orange-100 dark:bg-orange-900/30', text: 'bg-pink-100 dark:bg-pink-900/30',
  math: 'bg-cyan-100 dark:bg-cyan-900/30', security: 'bg-emerald-100 dark:bg-emerald-900/30',
  network: 'bg-sky-100 dark:bg-sky-900/30', finance: 'bg-yellow-100 dark:bg-yellow-900/30',
}
const CAT_ICON_COLOR: Record<string, string> = {
  images: 'text-violet-600 dark:text-violet-400', pdf: 'text-red-600 dark:text-red-400',
  developer: 'text-blue-600 dark:text-blue-400', data: 'text-emerald-600 dark:text-emerald-400',
  files: 'text-orange-600 dark:text-orange-400', text: 'text-pink-600 dark:text-pink-400',
  math: 'text-cyan-600 dark:text-cyan-400', security: 'text-emerald-600 dark:text-emerald-400',
  network: 'text-sky-600 dark:text-sky-400', finance: 'text-yellow-600 dark:text-yellow-400',
}

export default function CollectionsPage() {
  useHead({ title: 'Tool Collections', description: 'Curated sets of tools for developers, designers, finance, content creators and more.' })

  return (
    <div className="animate-fade-in pb-20 md:pb-0">
      <div className="relative px-6 pt-8 pb-6 border-b overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 via-transparent to-pink-50/30 dark:from-violet-950/20 dark:via-transparent dark:to-pink-950/20 pointer-events-none" />
        <div className="relative">
          <h1 className="text-3xl font-extrabold tracking-tight">Collections</h1>
          <p className="text-muted-foreground mt-1 text-sm">Curated tool bundles for every workflow. Click any tool to open it.</p>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {COLLECTIONS.map(col => {
          const tools = col.toolIds.map(id => getToolById(id)).filter(Boolean)
          return (
            <div key={col.id} className={cn('rounded-xl border p-5 space-y-4', col.border)}>
              <div className="flex items-start gap-3">
                <div className={cn('rounded-xl p-2.5 text-xl shrink-0', col.bg)}>{col.emoji}</div>
                <div>
                  <h2 className={cn('font-bold text-[16px]', col.color)}>{col.title}</h2>
                  <p className="text-sm text-muted-foreground mt-0.5">{col.description}</p>
                </div>
                <span className="ml-auto text-xs text-muted-foreground shrink-0">{tools.length} tools</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {tools.map(tool => {
                  if (!tool) return null
                  const Icon = getIcon(tool.icon)
                  return (
                    <Link key={tool.id} to={tool.route}
                      className="group flex items-center gap-2 rounded-lg border bg-card/80 px-3 py-2 hover:border-primary/30 hover:bg-accent/40 transition-all">
                      <div className={cn('rounded-md p-1 shrink-0', CAT_ICON_BG[tool.category] ?? 'bg-muted')}>
                        <Icon className={cn('h-3 w-3', CAT_ICON_COLOR[tool.category] ?? 'text-muted-foreground')} />
                      </div>
                      <span className="text-[12px] font-medium truncate">{tool.name}</span>
                      <ArrowRight size={11} className="ml-auto shrink-0 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
