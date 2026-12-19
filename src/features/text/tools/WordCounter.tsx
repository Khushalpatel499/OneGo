import { useMemo } from 'react'
import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'

interface Stats { words: number; chars: number; charsNoSpace: number; sentences: number; paragraphs: number; readingTime: string }

function analyze(text: string): Stats {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = text.length
  const charsNoSpace = text.replace(/\s/g, '').length
  const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length
  const mins = Math.ceil(words / 200)
  const readingTime = mins < 1 ? '< 1 min' : `${mins} min`
  return { words, chars, charsNoSpace, sentences, paragraphs, readingTime }
}

export default function WordCounter() {
  const [text, setText] = useState('')
  const stats = useMemo(() => analyze(text), [text])

  const statItems = [
    { label: 'Words', value: stats.words },
    { label: 'Characters', value: stats.chars },
    { label: 'Chars (no spaces)', value: stats.charsNoSpace },
    { label: 'Sentences', value: stats.sentences },
    { label: 'Paragraphs', value: stats.paragraphs },
    { label: 'Reading time', value: stats.readingTime },
  ]

  return (
    <ToolLayout toolId="word-counter" name="Word Counter" description="Count words, characters, sentences and estimate reading time." category="text">
      <div className="space-y-4">
        <Textarea
          placeholder="Paste or type your text here…"
          value={text}
          onChange={e => setText(e.target.value)}
          className="min-h-[280px] text-sm"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {statItems.map(({ label, value }) => (
            <div key={label} className="rounded-xl border bg-card p-4 text-center">
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  )
}
