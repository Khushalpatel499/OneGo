import { CodeFormatter } from '@/features/developer/components/CodeFormatter'

// Basic JS formatter: normalizes spacing around operators and indents braces
function formatJs(code: string): string {
  let indent = 0
  const tab = '  '
  const lines = code
    .replace(/([{};])/g, '$1\n')
    .replace(/\n\s*\n/g, '\n')
    .split('\n')

  return lines
    .map(line => {
      const trimmed = line.trim()
      if (!trimmed) return ''
      if (trimmed.startsWith('}')) indent = Math.max(0, indent - 1)
      const result = tab.repeat(indent) + trimmed
      if (trimmed.endsWith('{')) indent++
      return result
    })
    .filter(Boolean)
    .join('\n')
}

export default function JsFormatter() {
  return (
    <CodeFormatter
      toolId="js-formatter"
      name="JavaScript Formatter"
      description="Format and prettify JavaScript code."
      category="developer"
      language="JavaScript"
      placeholder="function hello(){console.log('Hello world')}"
      format={formatJs}
      downloadExt="js"
      downloadMime="text/javascript"
    />
  )
}
