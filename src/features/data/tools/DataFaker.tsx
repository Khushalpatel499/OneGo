import { useState, useMemo } from 'react'
import { Copy, Check, RefreshCw, Download } from 'lucide-react'

const FIRST = ['James','Mary','John','Patricia','Robert','Jennifer','Michael','Linda','William','Barbara','David','Susan','Richard','Jessica','Joseph','Sarah','Thomas','Karen','Charles','Lisa','Christopher','Nancy','Daniel','Betty','Matthew','Margaret','Anthony','Sandra','Mark','Ashley','Donald','Dorothy','Steven','Kimberly','Paul','Emily','Andrew','Donna','Joshua','Michelle','Kenneth','Carol','Kevin','Amanda','Brian','Melissa','George','Deborah','Timothy','Stephanie']
const LAST = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin','Lee','Perez','Thompson','White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson','Walker','Young','Allen','King','Wright','Scott','Torres','Nguyen','Hill','Flores','Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell','Carter','Roberts']
const DOMAINS = ['gmail.com','yahoo.com','outlook.com','hotmail.com','icloud.com','proton.me']
const STREETS = ['Main St','Oak Ave','Maple Dr','Cedar Ln','Pine Rd','Elm St','Washington Blvd','Park Ave','Lake Dr','Hill Rd']
const CITIES = ['New York','Los Angeles','Chicago','Houston','Phoenix','Philadelphia','San Antonio','San Diego','Dallas','San Jose','Austin','Jacksonville','Fort Worth','Columbus','Charlotte','Indianapolis','San Francisco','Seattle','Denver','Nashville']
const STATES = ['NY','CA','IL','TX','AZ','PA','TX','CA','TX','CA','TX','FL','TX','OH','NC','IN','CA','WA','CO','TN']
const COMPANIES = ['Acme Corp','Globex','Initech','Umbrella Corp','Stark Industries','Wayne Enterprises','Oscorp','Cyberdyne','Weyland-Yutani','Soylent Corp']
const LOREM = 'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua'.split(' ')

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }
function randInt(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min }
function randDate(start: Date, end: Date) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().split('T')[0]
}

const FIELDS = [
  { id: 'firstName', label: 'First Name', gen: () => rand(FIRST) },
  { id: 'lastName', label: 'Last Name', gen: () => rand(LAST) },
  { id: 'email', label: 'Email', gen: () => `${rand(FIRST).toLowerCase()}.${rand(LAST).toLowerCase()}${randInt(1,99)}@${rand(DOMAINS)}` },
  { id: 'phone', label: 'Phone', gen: () => `+1-${randInt(200,999)}-${randInt(100,999)}-${randInt(1000,9999)}` },
  { id: 'age', label: 'Age', gen: () => randInt(18, 80) },
  { id: 'company', label: 'Company', gen: () => rand(COMPANIES) },
  { id: 'address', label: 'Address', gen: () => `${randInt(1,9999)} ${rand(STREETS)}, ${rand(CITIES)}` },
  { id: 'city', label: 'City', gen: () => rand(CITIES) },
  { id: 'state', label: 'State', gen: () => rand(STATES) },
  { id: 'zip', label: 'ZIP Code', gen: () => String(randInt(10000, 99999)) },
  { id: 'country', label: 'Country', gen: () => 'United States' },
  { id: 'dob', label: 'Date of Birth', gen: () => randDate(new Date('1950-01-01'), new Date('2005-01-01')) },
  { id: 'createdAt', label: 'Created At', gen: () => randDate(new Date('2020-01-01'), new Date()) },
  { id: 'id', label: 'UUID', gen: () => crypto.randomUUID() },
  { id: 'number', label: 'Random Number', gen: () => randInt(1, 10000) },
  { id: 'boolean', label: 'Boolean', gen: () => Math.random() > 0.5 },
  { id: 'lorem', label: 'Lorem Text', gen: () => Array.from({length: randInt(5,12)}, () => rand(LOREM)).join(' ') },
  { id: 'url', label: 'URL', gen: () => `https://www.${rand(LAST).toLowerCase()}.com` },
  { id: 'ipv4', label: 'IPv4', gen: () => `${randInt(1,254)}.${randInt(0,255)}.${randInt(0,255)}.${randInt(1,254)}` },
  { id: 'color', label: 'Hex Color', gen: () => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0') },
]

export default function DataFaker() {
  const [selected, setSelected] = useState<string[]>(['firstName','lastName','email','phone','city'])
  const [count, setCount] = useState(10)
  const [format, setFormat] = useState<'json'|'csv'>('json')
  const [copied, setCopied] = useState(false)
  const [seed, setSeed] = useState(0)

  const toggle = (id: string) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])

  const data = useMemo(() => {
    void seed
    const fieldDefs = FIELDS.filter(f => selected.includes(f.id))
    return Array.from({ length: Math.min(count, 100) }, () => {
      const row: Record<string, unknown> = {}
      fieldDefs.forEach(f => { row[f.id] = f.gen() })
      return row
    })
  }, [selected, count, seed])

  const output = useMemo(() => {
    if (format === 'json') return JSON.stringify(data, null, 2)
    if (!data.length) return ''
    const headers = Object.keys(data[0])
    const rows = data.map(row => headers.map(h => {
      const v = String(row[h] ?? '')
      return v.includes(',') ? `"${v}"` : v
    }).join(','))
    return [headers.join(','), ...rows].join('\n')
  }, [data, format])

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  const download = () => {
    const blob = new Blob([output], { type: format === 'json' ? 'application/json' : 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `fake-data.${format}`; a.click()
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-2">
        <label className="text-sm font-medium">Fields</label>
        <div className="flex flex-wrap gap-1.5">
          {FIELDS.map(f => (
            <button key={f.id} onClick={() => toggle(f.id)}
              className={`px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${selected.includes(f.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 items-center">
        <div className="space-y-1 flex-1">
          <label className="text-xs text-muted-foreground">Rows (max 100)</label>
          <input type="number" min="1" max="100" value={count} onChange={e => setCount(Math.min(100, parseInt(e.target.value)||1))}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Format</label>
          <div className="flex rounded-lg border overflow-hidden text-sm">
            {(['json','csv'] as const).map(f => (
              <button key={f} onClick={() => setFormat(f)}
                className={`px-3 py-1.5 font-medium uppercase transition-colors ${format === f ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => setSeed(s => s + 1)}
          className="mt-5 p-2 rounded-lg border bg-card hover:bg-accent transition-colors" title="Regenerate">
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-xs font-mono whitespace-pre-wrap max-h-72 overflow-y-auto scrollbar-thin leading-relaxed">
          {output || '// Select fields above'}
        </pre>
        <div className="absolute top-2 right-2 flex gap-1">
          <button onClick={copy}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
            {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
          </button>
          <button onClick={download}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
            <Download className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  )
}
