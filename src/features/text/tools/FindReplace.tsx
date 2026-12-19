import { useState, useMemo } from 'react'
import { Copy, CheckCircle2, Download } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/core/download-manager'

export default function FindReplace() {
  const [text, setText] = useState('')
  const [find, setFind] = useState('')
  const [replace, setReplace] = useState('')
  const [useRegex, setUseRegex] = useState(false)
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const { result, count } = useMemo(() => {
    if (!text || !find) return { result: text, count: 0 }
    try {
      setError('')
      let pattern: RegExp
      if (useRegex) {
        pattern = new RegExp(find, caseSensitive ? 'g' : 'gi')
      } else {
        const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        pattern = new RegExp(escaped, caseSensitive ? 'g' : 'gi')
      }
      const matches = text.match(pattern)
      return { result: text.replace(pattern, replace), count: matches?.length ?? 0 }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid regex')
      return { result: text, count: 0 }
    }
  }, [text, find, replace, useRegex, caseSensitive])

  function copy() { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <ToolLayout toolId="find-replace" name="Find & Replace" description="Bulk find and replace text with optional regex support." category="text">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Find</label>
            <Input value={find} onChange={e => setFind(e.target.value)} placeholder="Text to find…" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Replace with</label>
            <Input value={replace} onChange={e => setReplace(e.target.value)} placeholder="Replacement text…" />
          </div>
        </div>

        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useRegex} onChange={e => setUseRegex(e.target.checked)} className="accent-primary" />
            Use regex
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={caseSensitive} onChange={e => setCaseSensitive(e.target.checked)} className="accent-primary" />
            Case sensitive
          </label>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Input</label>
            <Textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your text here…" className="min-h-[240px] text-sm" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Result</label>
              {count > 0 && <span className="text-xs text-primary font-medium">{count} replacement{count !== 1 ? 's' : ''}</span>}
            </div>
            <Textarea readOnly value={result} className="min-h-[240px] text-sm bg-muted/30" />
          </div>
        </div>

        {result && result !== text && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={copy}>
              {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
              {copied ? 'Copied' : 'Copy result'}
            </Button>
            <Button variant="outline" onClick={() => downloadText(result, 'result.txt')}>
              <Download className="h-3.5 w-3.5 mr-1.5" />Download
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
