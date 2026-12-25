import { useState, useMemo } from 'react'

function xmlToObj(node: Element): unknown {
  const children = Array.from(node.children)
  const attrs = Array.from(node.attributes).reduce<Record<string, string>>((a, attr) => {
    a[`@${attr.name}`] = attr.value
    return a
  }, {})

  if (children.length === 0) {
    const text = node.textContent?.trim() ?? ''
    if (Object.keys(attrs).length === 0) return text || null
    return { ...attrs, '#text': text }
  }

  const obj: Record<string, unknown> = { ...attrs }
  children.forEach(child => {
    const key = child.tagName
    const val = xmlToObj(child)
    if (key in obj) {
      if (!Array.isArray(obj[key])) obj[key] = [obj[key]]
      ;(obj[key] as unknown[]).push(val)
    } else {
      obj[key] = val
    }
  })
  return obj
}

export default function XmlToJson() {
  const [input, setInput] = useState(`<bookstore>
  <book category="fiction">
    <title>The Great Gatsby</title>
    <author>F. Scott Fitzgerald</author>
    <year>1925</year>
  </book>
  <book category="science">
    <title>A Brief History of Time</title>
    <author>Stephen Hawking</author>
    <year>1988</year>
  </book>
</bookstore>`)
  const [copied, setCopied] = useState(false)

  const output = useMemo(() => {
    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(input, 'application/xml')
      const err = doc.querySelector('parsererror')
      if (err) return `// Parse error: ${err.textContent?.split('\n')[0]}`
      const root = doc.documentElement
      return JSON.stringify({ [root.tagName]: xmlToObj(root) }, null, 2)
    } catch (e) {
      return `// Error: ${e}`
    }
  }, [input])

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">XML Input</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={18}
            className="w-full rounded-xl border bg-muted/30 p-3 text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">JSON Output</label>
            <button onClick={copy} className="text-xs px-3 py-1 rounded-lg bg-muted hover:bg-muted/80">
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          <pre className="w-full rounded-xl border bg-muted/30 p-3 text-xs font-mono overflow-auto h-[calc(18*1.5rem+1.5rem)] whitespace-pre-wrap">{output}</pre>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Attributes are prefixed with @. Repeated tags become arrays.</p>
    </div>
  )
}
