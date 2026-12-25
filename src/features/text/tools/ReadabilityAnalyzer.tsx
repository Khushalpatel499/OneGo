import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!word) return 0
  if (word.length <= 3) return 1
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
  word = word.replace(/^y/, '')
  const m = word.match(/[aeiouy]{1,2}/g)
  return m ? m.length : 1
}

function analyze(text: string) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const words = text.match(/\b[a-zA-Z']+\b/g) ?? []
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0)

  const numSentences = Math.max(sentences.length, 1)
  const numWords = Math.max(words.length, 1)
  const numSyllables = syllables

  // Flesch Reading Ease
  const fre = 206.835 - 1.015 * (numWords / numSentences) - 84.6 * (numSyllables / numWords)
  // Flesch-Kincaid Grade Level
  const fkgl = 0.39 * (numWords / numSentences) + 11.8 * (numSyllables / numWords) - 15.59
  // Gunning Fog
  const complexWords = words.filter(w => countSyllables(w) >= 3).length
  const fog = 0.4 * ((numWords / numSentences) + 100 * (complexWords / numWords))
  // Reading time (avg 238 wpm)
  const readingTime = Math.ceil(numWords / 238)

  const freLabel = fre >= 90 ? 'Very Easy' : fre >= 80 ? 'Easy' : fre >= 70 ? 'Fairly Easy' : fre >= 60 ? 'Standard' : fre >= 50 ? 'Fairly Difficult' : fre >= 30 ? 'Difficult' : 'Very Difficult'
  const freColor = fre >= 70 ? 'text-green-600 dark:text-green-400' : fre >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'

  return { fre: Math.max(0, Math.min(100, fre)), fkgl: Math.max(0, fkgl), fog, freLabel, freColor, numWords, numSentences, numSyllables, complexWords, readingTime, avgWordsPerSentence: numWords / numSentences, avgSyllablesPerWord: numSyllables / numWords }
}

export default function ReadabilityAnalyzer() {
  const [text, setText] = useState('')

  const stats = useMemo(() => text.trim().length > 10 ? analyze(text) : null, [text])

  return (
    <ToolLayout toolId="readability-analyzer" name="Readability Analyzer" description="Analyze text readability with Flesch-Kincaid, Gunning Fog and grade level scores." category="text">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4">
          <label className="text-xs font-medium text-muted-foreground">Paste your text</label>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={8}
            placeholder="Paste any text here to analyze its readability…"
            className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>

        {stats && (
          <div className="space-y-3">
            {/* Main score */}
            <div className="rounded-xl border bg-card p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Flesch Reading Ease</p>
              <p className={`text-5xl font-extrabold tabular-nums ${stats.freColor}`}>{stats.fre.toFixed(1)}</p>
              <p className={`text-sm font-semibold mt-1 ${stats.freColor}`}>{stats.freLabel}</p>
              <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-green-500" style={{ width: `${stats.fre}%` }} />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>Difficult</span><span>Easy</span></div>
            </div>

            {/* Score grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard label="Grade Level" value={`${stats.fkgl.toFixed(1)}`} sub="Flesch-Kincaid" />
              <StatCard label="Gunning Fog" value={stats.fog.toFixed(1)} sub="Grade level" />
              <StatCard label="Reading Time" value={`${stats.readingTime} min`} sub={`${stats.numWords} words`} />
              <StatCard label="Sentences" value={String(stats.numSentences)} sub={`${stats.avgWordsPerSentence.toFixed(1)} words/sentence`} />
              <StatCard label="Syllables" value={String(stats.numSyllables)} sub={`${stats.avgSyllablesPerWord.toFixed(2)} per word`} />
              <StatCard label="Complex Words" value={String(stats.complexWords)} sub="3+ syllables" />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border bg-card p-3 text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold tabular-nums mt-0.5">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
    </div>
  )
}
