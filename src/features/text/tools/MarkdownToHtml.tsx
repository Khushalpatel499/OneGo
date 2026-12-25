import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { downloadBlob } from '@/core/download-manager'

// Zero-dependency markdown parser — handles common syntax
function parseMarkdown(md: string): string {
  let html = md
    // Escape HTML
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    // Headings
    .replace(/^###### (.+)$/gm, '<h6>$1</h6>')
    .replace(/^##### (.+)$/gm, '<h5>$1</h5>')
    .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    // Bold + italic
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    // Strikethrough
    .replace(/~~(.+?)~~/g, '<del>$1</del>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Links
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    // Images
    .replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />')
    // Horizontal rule
    .replace(/^---$/gm, '<hr />')
    // Blockquote
    .replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>')
    // Unordered list items
    .replace(/^\s*[-*+] (.+)$/gm, '<li>$1</li>')
    // Ordered list items
    .replace(/^\s*\d+\. (.+)$/gm, '<li>$1</li>')
    // Code blocks
    .replace(/```[\w]*\n([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    // Paragraphs — wrap lines not already wrapped
    .split('\n\n')
    .map(block => {
      if (/^<(h[1-6]|ul|ol|li|pre|blockquote|hr)/.test(block.trim())) return block
      if (block.trim() === '') return ''
      return `<p>${block.trim().replace(/\n/g, '<br />')}</p>`
    })
    .join('\n')

  // Wrap consecutive <li> in <ul>
  html = html.replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)

  return html
}

const SAMPLE = `# Hello World

This is **bold**, *italic*, and ~~strikethrough~~ text.

## Features

- Zero dependencies
- Runs in your browser
- Instant preview

## Code

Inline \`code\` and blocks:

\`\`\`
const x = 42
\`\`\`

> Blockquote example

[Visit example](https://example.com)
`

export default function MarkdownToHtml() {
  const [input, setInput] = useState(SAMPLE)
  const [view, setView] = useState<'preview' | 'html'>('preview')

  const html = useMemo(() => parseMarkdown(input), [input])

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Document</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; }
  h1,h2,h3,h4,h5,h6 { margin-top: 1.5em; }
  code { background: #f4f4f4; padding: 0.2em 0.4em; border-radius: 4px; font-size: 0.9em; }
  pre { background: #f4f4f4; padding: 1em; border-radius: 6px; overflow-x: auto; }
  blockquote { border-left: 4px solid #ddd; margin: 0; padding-left: 1em; color: #666; }
  img { max-width: 100%; }
  a { color: #6366f1; }
</style>
</head>
<body>
${html}
</body>
</html>`

  return (
    <ToolLayout toolId="markdown-to-html" name="Markdown to HTML" description="Convert Markdown to HTML with live preview. Download as a complete HTML file." category="text">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Markdown input</label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={20}
              className="w-full rounded-xl border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                {(['preview', 'html'] as const).map(v => (
                  <button key={v} onClick={() => setView(v)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${view === v ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                    {v === 'preview' ? 'Preview' : 'HTML'}
                  </button>
                ))}
              </div>
              <CopyButton text={view === 'preview' ? fullHtml : html} />
            </div>

            {view === 'preview' ? (
              <div className="rounded-xl border bg-card p-4 min-h-[400px] prose prose-sm max-w-none overflow-auto"
                dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <textarea readOnly value={html} rows={20}
                className="w-full rounded-xl border bg-muted/30 px-3 py-2 text-sm font-mono resize-y focus:outline-none" />
            )}
          </div>
        </div>

        <Button variant="outline" onClick={() => downloadBlob(new Blob([fullHtml], { type: 'text/html' }), 'document.html')}>
          Download as HTML file
        </Button>
      </div>
    </ToolLayout>
  )
}
