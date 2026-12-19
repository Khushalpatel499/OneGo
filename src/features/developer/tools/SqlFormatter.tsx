import { useState } from 'react'
import { Copy, CheckCircle2, WrapText } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

const KEYWORDS = [
  'SELECT','FROM','WHERE','AND','OR','NOT','IN','IS','NULL','LIKE','BETWEEN',
  'ORDER BY','GROUP BY','HAVING','LIMIT','OFFSET','JOIN','LEFT JOIN','RIGHT JOIN',
  'INNER JOIN','OUTER JOIN','FULL JOIN','CROSS JOIN','ON','AS','DISTINCT','TOP',
  'INSERT INTO','VALUES','UPDATE','SET','DELETE FROM','CREATE TABLE','DROP TABLE',
  'ALTER TABLE','ADD','COLUMN','PRIMARY KEY','FOREIGN KEY','REFERENCES','INDEX',
  'UNIQUE','DEFAULT','NOT NULL','AUTO_INCREMENT','CASE','WHEN','THEN','ELSE','END',
  'EXISTS','UNION','UNION ALL','INTERSECT','EXCEPT','WITH','RECURSIVE',
  'COUNT','SUM','AVG','MIN','MAX','COALESCE','NULLIF','CAST','CONVERT',
]

function formatSql(raw: string, indent: number): string {
  let sql = raw.trim().replace(/\s+/g, ' ')

  // Uppercase keywords
  const sorted = [...KEYWORDS].sort((a, b) => b.length - a.length)
  for (const kw of sorted) {
    sql = sql.replace(new RegExp(`\\b${kw}\\b`, 'gi'), kw)
  }

  const pad = ' '.repeat(indent)

  // Newline before major clauses
  const clauses = ['SELECT','FROM','WHERE','ORDER BY','GROUP BY','HAVING','LIMIT','OFFSET',
    'LEFT JOIN','RIGHT JOIN','INNER JOIN','OUTER JOIN','FULL JOIN','CROSS JOIN','JOIN',
    'INSERT INTO','VALUES','UPDATE','SET','DELETE FROM','UNION ALL','UNION','INTERSECT','EXCEPT','WITH']

  for (const clause of clauses) {
    sql = sql.replace(new RegExp(`\\s+${clause}\\b`, 'g'), `\n${clause}`)
  }

  // AND / OR on new line with indent
  sql = sql.replace(/\s+(AND|OR)\s+/g, `\n${pad}$1 `)

  // Comma-separated items: newline + indent
  sql = sql.replace(/,\s*/g, `,\n${pad}`)

  // Clean up leading/trailing whitespace per line
  return sql.split('\n').map(l => l.trimEnd()).join('\n').trim()
}

export default function SqlFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [indent, setIndent] = useState(2)
  const [copied, setCopied] = useState(false)

  function format() { setOutput(formatSql(input, indent)) }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolLayout toolId="sql-formatter" name="SQL Formatter" description="Format and beautify SQL queries with proper indentation and keyword casing." category="developer">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Indent</span>
            {[2, 4].map(n => (
              <button
                key={n}
                onClick={() => setIndent(n)}
                className={`px-2.5 py-1 rounded-md border text-xs transition-colors ${indent === n ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
              >
                {n} spaces
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Input SQL</label>
            <Textarea
              placeholder="SELECT u.id, u.name FROM users u WHERE u.active = 1 AND u.role = 'admin' ORDER BY u.name"
              value={input}
              onChange={e => setInput(e.target.value)}
              className="min-h-[280px] font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Formatted SQL</label>
              {output && (
                <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" onClick={copy}>
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </Button>
              )}
            </div>
            <Textarea readOnly value={output} placeholder="Formatted SQL appears here…" className="min-h-[280px] font-mono text-xs bg-muted/30" />
          </div>
        </div>

        <Button onClick={format} disabled={!input.trim()} className="w-full">
          <WrapText className="h-4 w-4 mr-2" />Format SQL
        </Button>
      </div>
    </ToolLayout>
  )
}
