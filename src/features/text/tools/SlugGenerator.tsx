import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { CopyButton } from '@/components/common/CopyButton'

type SlugStyle = 'kebab' | 'snake' | 'dot' | 'slash'

const STYLES: { value: SlugStyle; label: string; sep: string }[] = [
  { value: 'kebab', label: 'kebab-case', sep: '-' },
  { value: 'snake', label: 'snake_case', sep: '_' },
  { value: 'dot', label: 'dot.case', sep: '.' },
  { value: 'slash', label: 'path/case', sep: '/' },
]

function toSlug(text: string, sep: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, sep)
}

export default function SlugGenerator() {
  const [input, setInput] = useState('Hello World! This is a Test.')
  const [style, setStyle] = useState<SlugStyle>('kebab')

  const sep = STYLES.find(s => s.value === style)!.sep
  const slug = useMemo(() => toSlug(input, sep), [input, sep])

  return (
    <ToolLayout
      toolId="slug-generator"
      name="Slug Generator"
      description="Convert any text to a URL-friendly slug in kebab-case, snake_case and more."
      category="text"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Input text</label>
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Enter text to slugify…"
            rows={3}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STYLES.map(s => (
            <button
              key={s.value}
              onClick={() => setStyle(s.value)}
              className={`px-3 py-1.5 rounded-full border text-sm font-mono transition-colors ${style === s.value ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {slug && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Result</label>
              <CopyButton text={slug} />
            </div>
            <div className="flex items-center gap-2 rounded-xl border bg-muted/30 px-4 py-3">
              <code className="text-sm font-mono flex-1 break-all">{slug}</code>
            </div>
            <p className="text-xs text-muted-foreground">{slug.length} characters</p>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
