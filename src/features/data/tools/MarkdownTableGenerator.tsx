import { useState } from 'react'
import { Copy, Check, Plus, Trash2 } from 'lucide-react'

interface Col { header: string; rows: string[] }

export default function MarkdownTableGenerator() {
  const [cols, setCols] = useState<Col[]>([
    { header: 'Name', rows: ['Alice', 'Bob', 'Charlie'] },
    { header: 'Role', rows: ['Engineer', 'Designer', 'Manager'] },
    { header: 'Location', rows: ['New York', 'London', 'Tokyo'] },
  ])
  const [align, setAlign] = useState<('left'|'center'|'right')[]>(['left','left','left'])
  const [copied, setCopied] = useState(false)

  const rowCount = Math.max(...cols.map(c => c.rows.length), 1)

  const addCol = () => {
    setCols(c => [...c, { header: 'Column', rows: Array(rowCount).fill('') }])
    setAlign(a => [...a, 'left'])
  }
  const removeCol = (i: number) => { setCols(c => c.filter((_, idx) => idx !== i)); setAlign(a => a.filter((_, idx) => idx !== i)) }
  const addRow = () => setCols(c => c.map(col => ({ ...col, rows: [...col.rows, ''] })))
  const removeRow = (r: number) => setCols(c => c.map(col => ({ ...col, rows: col.rows.filter((_, i) => i !== r) })))
  const updateHeader = (i: number, v: string) => setCols(c => c.map((col, idx) => idx === i ? { ...col, header: v } : col))
  const updateCell = (col: number, row: number, v: string) => setCols(c => c.map((column, ci) => ci === col ? { ...column, rows: column.rows.map((r, ri) => ri === row ? v : r) } : column))
  const cycleAlign = (i: number) => setAlign(a => a.map((v, idx) => idx === i ? (v === 'left' ? 'center' : v === 'center' ? 'right' : 'left') : v))

  const alignChar = (a: string) => a === 'center' ? ':---:' : a === 'right' ? '---:' : ':---'
  const pad = (s: string, len: number) => s.padEnd(len, ' ')

  const markdown = (() => {
    const widths = cols.map((col, i) => Math.max(col.header.length, ...col.rows.map(r => r.length), 3, alignChar(align[i]).length))
    const header = '| ' + cols.map((col, i) => pad(col.header, widths[i])).join(' | ') + ' |'
    const sep = '| ' + cols.map((_, i) => alignChar(align[i]).padEnd(widths[i], '-')).join(' | ') + ' |'
    const rows = Array.from({ length: rowCount }, (_, r) =>
      '| ' + cols.map((col, i) => pad(col.rows[r] ?? '', widths[i])).join(' | ') + ' |'
    )
    return [header, sep, ...rows].join('\n')
  })()

  const copy = () => { navigator.clipboard.writeText(markdown); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  const ALIGN_ICONS: Record<string, string> = { left: '⬅', center: '↔', right: '➡' }

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              {cols.map((col, i) => (
                <th key={i} className="p-2 text-left">
                  <div className="flex items-center gap-1">
                    <input value={col.header} onChange={e => updateHeader(i, e.target.value)}
                      className="flex-1 px-2 h-7 rounded border bg-muted text-xs font-medium focus:outline-none focus:ring-1 focus:ring-ring min-w-0" />
                    <button onClick={() => cycleAlign(i)} title={`Align: ${align[i]}`}
                      className="text-xs px-1 rounded hover:bg-accent transition-colors shrink-0">{ALIGN_ICONS[align[i]]}</button>
                    {cols.length > 1 && (
                      <button onClick={() => removeCol(i)} className="text-muted-foreground hover:text-destructive transition-colors shrink-0">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th className="p-2 w-8">
                <button onClick={addCol} className="text-primary hover:opacity-70 transition-opacity"><Plus className="h-4 w-4" /></button>
              </th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }, (_, r) => (
              <tr key={r} className="border-b last:border-0 hover:bg-muted/30">
                {cols.map((col, i) => (
                  <td key={i} className="p-1.5">
                    <input value={col.rows[r] ?? ''} onChange={e => updateCell(i, r, e.target.value)}
                      className="w-full px-2 h-7 rounded border bg-transparent text-xs focus:outline-none focus:ring-1 focus:ring-ring focus:bg-card" />
                  </td>
                ))}
                <td className="p-1.5 w-8">
                  {rowCount > 1 && (
                    <button onClick={() => removeRow(r)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button onClick={addRow} className="text-sm text-primary hover:underline">+ Add row</button>

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-xs font-mono whitespace-pre leading-relaxed overflow-x-auto">
          {markdown}
        </pre>
        <button onClick={copy}
          className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
          {copied ? <><Check className="h-3 w-3 text-green-500" /> Copied!</> : <><Copy className="h-3 w-3" /> Copy</>}
        </button>
      </div>
    </div>
  )
}
