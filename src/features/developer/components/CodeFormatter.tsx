import { useState } from 'react'
import { Copy, Download, RotateCcw, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { downloadText } from '@/core/download-manager'

interface CodeFormatterProps {
  toolId: string
  name: string
  description: string
  category: string
  language: string
  placeholder: string
  format: (code: string) => string
  downloadExt: string
  downloadMime: string
}

export function CodeFormatter({
  toolId, name, description, category, language,
  placeholder, format, downloadExt, downloadMime,
}: CodeFormatterProps) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function handleFormat() {
    try { setOutput(format(input)); setError('') }
    catch (e) { setError(e instanceof Error ? e.message : 'Formatting failed'); setOutput('') }
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() { setInput(''); setOutput(''); setError('') }

  return (
    <ToolLayout toolId={toolId} name={name} description={description} category={category}>
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Input {language}</label>
            <Textarea placeholder={placeholder} value={input} onChange={e => setInput(e.target.value)} className="min-h-[360px] text-xs" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Formatted output</label>
            <Textarea readOnly value={output} placeholder="Formatted code appears here…" className="min-h-[360px] text-xs bg-muted/30" />
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleFormat} disabled={!input.trim()}>Format {language}</Button>
          {output && (
            <>
              <Button variant="outline" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" onClick={() => downloadText(output, `formatted.${downloadExt}`, downloadMime)}>
                <Download className="h-3.5 w-3.5 mr-1.5" />Download
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Reset</Button>
        </div>
      </div>
    </ToolLayout>
  )
}
