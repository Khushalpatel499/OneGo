import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const FLAGS = ['g', 'i', 'm', 's']

export default function RegexTester() {
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState<string[]>(['g'])
  const [testStr, setTestStr] = useState('')

  const { matches, error, highlighted } = useMemo(() => {
    if (!pattern || !testStr) return { matches: [], error: '', highlighted: testStr }
    try {
      const re = new RegExp(pattern, flags.join(''))
      const allMatches = [...testStr.matchAll(new RegExp(pattern, flags.includes('g') ? flags.join('') : flags.join('') + 'g'))]
      if (allMatches.length === 0) return { matches: [], error: '', highlighted: testStr }

      // Build highlighted HTML
      let result = ''
      let last = 0
      for (const m of allMatches) {
        const start = m.index ?? 0
        result += testStr.slice(last, start).replace(/</g, '&lt;')
        result += `<mark class="bg-yellow-200 dark:bg-yellow-800 rounded px-0.5">${m[0].replace(/</g, '&lt;')}</mark>`
        last = start + m[0].length
      }
      result += testStr.slice(last).replace(/</g, '&lt;')
      return { matches: allMatches, error: '', highlighted: result }
    } catch (e) {
      return { matches: [], error: e instanceof Error ? e.message : 'Invalid regex', highlighted: testStr }
    }
  }, [pattern, flags, testStr])

  function toggleFlag(f: string) {
    setFlags(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])
  }

  return (
    <ToolLayout toolId="regex-tester" name="Regex Tester" description="Test regular expressions with live match highlighting." category="developer">
      <div className="space-y-4">
        {/* Pattern input */}
        <div className="flex items-center gap-2 rounded-xl border bg-card px-4 py-3">
          <span className="text-muted-foreground font-mono text-lg select-none">/</span>
          <Input
            value={pattern}
            onChange={e => setPattern(e.target.value)}
            placeholder="your pattern here"
            className="border-0 shadow-none font-mono px-0 focus-visible:ring-0"
          />
          <span className="text-muted-foreground font-mono text-lg select-none">/</span>
          <div className="flex gap-1">
            {FLAGS.map(f => (
              <button
                key={f}
                onClick={() => toggleFlag(f)}
                className={cn('w-7 h-7 rounded text-xs font-mono font-bold transition-colors', flags.includes(f) ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent')}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-destructive font-mono">{error}</p>}

        {/* Test string */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Test string</label>
          <Textarea
            value={testStr}
            onChange={e => setTestStr(e.target.value)}
            placeholder="Paste text to test against…"
            className="min-h-[160px] text-sm"
          />
        </div>

        {/* Highlighted result */}
        {testStr && pattern && !error && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Matches</label>
              <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', matches.length > 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-muted text-muted-foreground')}>
                {matches.length} match{matches.length !== 1 ? 'es' : ''}
              </span>
            </div>
            <div
              className="rounded-xl border bg-card p-4 text-sm font-mono whitespace-pre-wrap break-all min-h-[80px]"
              dangerouslySetInnerHTML={{ __html: highlighted }}
            />
          </div>
        )}

        {/* Match details */}
        {matches.length > 0 && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Match details</label>
            {matches.slice(0, 20).map((m, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2 text-xs font-mono">
                <span className="text-muted-foreground">#{i + 1}</span>
                <span className="font-medium">"{m[0]}"</span>
                <span className="text-muted-foreground">at index {m.index}</span>
                {m.slice(1).map((g, gi) => g !== undefined && (
                  <span key={gi} className="text-blue-600 dark:text-blue-400">group {gi + 1}: "{g}"</span>
                ))}
              </div>
            ))}
            {matches.length > 20 && <p className="text-xs text-muted-foreground">…and {matches.length - 20} more</p>}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
