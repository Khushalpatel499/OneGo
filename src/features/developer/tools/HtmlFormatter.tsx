import { CodeFormatter } from '@/features/developer/components/CodeFormatter'

function formatHtml(code: string): string {
  let indent = 0
  const tab = '  '
  const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'])

  return code
    .replace(/>\s*</g, '>\n<')
    .split('\n')
    .map(line => {
      const trimmed = line.trim()
      if (!trimmed) return ''
      const isClosing = /^<\//.test(trimmed)
      const isSelfClosing = /\/>$/.test(trimmed) || voidTags.has((trimmed.match(/^<(\w+)/) ?? [])[1] ?? '')
      const isOpening = /^<[^/!]/.test(trimmed) && !isSelfClosing

      if (isClosing) indent = Math.max(0, indent - 1)
      const result = tab.repeat(indent) + trimmed
      if (isOpening) indent++
      return result
    })
    .filter(Boolean)
    .join('\n')
}

export default function HtmlFormatter() {
  return (
    <CodeFormatter
      toolId="html-formatter"
      name="HTML Formatter"
      description="Prettify and format HTML markup."
      category="developer"
      language="HTML"
      placeholder="<div><p>Paste your HTML here</p></div>"
      format={formatHtml}
      downloadExt="html"
      downloadMime="text/html"
    />
  )
}
