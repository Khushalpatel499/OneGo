import { useState, useMemo } from 'react'
import { Download, Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { downloadText } from '@/core/download-manager'

// Lightweight markdown parser — no external deps
function parseMarkdown(md: string): string {
  return md
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/^#{6}\s(.+)$/gm, '<h6>$1</h6>')
    .replace(/^#{5}\s(.+)$/gm, '<h5>$1</h5>')
    .replace(/^#{4}\s(.+)$/gm, '<h4>$1</h4>')
    .replace(/^#{3}\s(.+)$/gm, '<h3>$1</h3>')
    .replace(/^#{2}\s(.+)$/gm, '<h2>$1</h2>')
    .replace(/^#{1}\s(.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/^---$/gm, '<hr />')
    .replace(/^>\s(.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^[-*]\s(.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, s => `<ul>${s}</ul>`)
    .replace(/^\d+\.\s(.+)$/gm, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[a-z])/gm, '')
}

const SAMPLE = `# Hello, Markdown!

This is a **bold** statement and this is *italic*.

## Features
- Live preview
- No server required
- \`inline code\` support

> Blockquote example

[Visit OneGo](/)
`

export default function MarkdownPreview() {
  const [input, setInput] = useState(SAMPLE)
  const [copied, setCopied] = useState(false)
  const [view, setView] = useState<'split' | 'preview'>('split')

  const html = useMemo(() => parseMarkdown(input), [input])

  function copy() { navigator.clipboard.writeText(html); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <ToolLayout toolId="markdown-preview" name="Markdown Preview" description="Write Markdown and see a live rendered HTML preview." category="developer">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex gap-1 rounded-lg border p-1">
            {(['split', 'preview'] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1 rounded text-xs font-medium capitalize transition-colors ${view === v ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}>
                {v}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={copy}>
              {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
              Copy HTML
            </Button>
            <Button variant="outline" size="sm" onClick={() => downloadText(input, 'document.md', 'text/markdown')}>
              <Download className="h-3.5 w-3.5 mr-1.5" />Download .md
            </Button>
          </div>
        </div>

        <div className={`grid gap-4 ${view === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
          {view === 'split' && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Markdown</label>
              <Textarea value={input} onChange={e => setInput(e.target.value)} className="min-h-[480px] text-xs font-mono" />
            </div>
          )}
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Preview</label>
            <div
              className="min-h-[480px] rounded-xl border bg-card p-6 prose prose-sm dark:prose-invert max-w-none overflow-auto"
              style={{ fontFamily: 'inherit' }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}
