import { CodeFormatter } from '@/features/developer/components/CodeFormatter'

function formatXml(xml: string): string {
  let indent = 0
  const tab = '  '
  const tokens = xml.match(/<[^>]+>|[^<]+/g) ?? []

  return tokens
    .map(token => {
      const trimmed = token.trim()
      if (!trimmed) return ''
      if (/^<\//.test(trimmed)) {
        indent = Math.max(0, indent - 1)
        return tab.repeat(indent) + trimmed
      }
      if (/^<[^?!]/.test(trimmed) && !/>$/.test(trimmed.replace(/\s[^>]*$/, ''))) {
        return tab.repeat(indent) + trimmed
      }
      if (/^<[^/?!]/.test(trimmed) && !/<\//.test(trimmed) && !/>$/.test(trimmed.slice(0, -1).trimEnd())) {
        const result = tab.repeat(indent) + trimmed
        indent++
        return result
      }
      if (/^<[^/?!]/.test(trimmed) && !/<\//.test(trimmed) && !/\/>$/.test(trimmed)) {
        const result = tab.repeat(indent) + trimmed
        indent++
        return result
      }
      return tab.repeat(indent) + trimmed
    })
    .filter(Boolean)
    .join('\n')
}

export default function XmlFormatter() {
  return (
    <CodeFormatter
      toolId="xml-formatter"
      name="XML Formatter"
      description="Format and prettify XML documents."
      category="data"
      language="XML"
      placeholder="<root><item><name>value</name></item></root>"
      format={formatXml}
      downloadExt="xml"
      downloadMime="application/xml"
    />
  )
}
