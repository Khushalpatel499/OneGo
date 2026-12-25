import { useState } from 'react'
import { Copy, Check, Download } from 'lucide-react'

export default function JsonToHtmlTable() {
  const [input, setInput] = useState('[\n  { "name": "Alice", "age": 30, "city": "New York" },\n  { "name": "Bob", "age": 25, "city": "London" },\n  { "name": "Charlie", "age": 35, "city": "Tokyo" }\n]')
  const [styled, setStyled] = useState(true)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const generate = () => {
    try {
      const data = JSON.parse(input)
      const arr = Array.isArray(data) ? data : [data]
      if (!arr.length) return ''
      const keys = [...new Set(arr.flatMap(r => Object.keys(r)))]
      setError('')

      const style = styled ? ` style="border-collapse:collapse;width:100%;font-family:sans-serif;font-size:14px"` : ''
      const thStyle = styled ? ` style="background:#6366f1;color:#fff;padding:10px 14px;text-align:left;font-weight:600"` : ''
      const tdStyle = styled ? ` style="padding:8px 14px;border-bottom:1px solid #e5e7eb"` : ''
      const trEven = styled ? ` style="background:#f9fafb"` : ''

      const header = `  <thead>\n    <tr>\n${keys.map(k => `      <th${thStyle}>${k}</th>`).join('\n')}\n    </tr>\n  </thead>`
      const rows = arr.map((row, i) =>
        `    <tr${i % 2 === 1 ? trEven : ''}>\n${keys.map(k => `      <td${tdStyle}>${row[k] ?? ''}</td>`).join('\n')}\n    </tr>`
      ).join('\n')
      const body = `  <tbody>\n${rows}\n  </tbody>`
      return `<table${style}>\n${header}\n${body}\n</table>`
    } catch (e) {
      setError((e as Error).message)
      return ''
    }
  }

  const output = generate()

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  const download = () => {
    const html = `<!DOCTYPE html>\n<html>\n<head><meta charset="UTF-8"><title>Table</title></head>\n<body>\n${output}\n</body>\n</html>`
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    a.download = 'table.html'; a.click()
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <textarea value={input} onChange={e => setInput(e.target.value)} rows={7}
        className="w-full px-3 py-2.5 rounded-xl border bg-card text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-none" />

      {error && <p className="text-xs text-red-500 font-mono">{error}</p>}

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={styled} onChange={e => setStyled(e.target.checked)} className="rounded" />
        Include inline styles (purple header, striped rows)
      </label>

      {output && (
        <>
          <div className="rounded-xl border overflow-hidden">
            <div dangerouslySetInnerHTML={{ __html: output }} className="overflow-x-auto p-2" />
          </div>
          <div className="relative">
            <pre className="rounded-xl border bg-muted p-3 text-xs font-mono whitespace-pre-wrap max-h-48 overflow-y-auto scrollbar-thin leading-relaxed">
              {output}
            </pre>
            <div className="absolute top-2 right-2 flex gap-1">
              <button onClick={copy} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
                {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
              </button>
              <button onClick={download} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
                <Download className="h-3 w-3" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
