import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

interface Pattern { name: string; category: string; pattern: string; flags: string; description: string; example: string }

const PATTERNS: Pattern[] = [
  // Email & Web
  { name: 'Email Address', category: 'Web', pattern: '[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}', flags: 'i', description: 'Standard email address', example: 'user@example.com' },
  { name: 'URL (http/https)', category: 'Web', pattern: 'https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)', flags: 'i', description: 'HTTP and HTTPS URLs', example: 'https://example.com/path?q=1' },
  { name: 'Domain Name', category: 'Web', pattern: '^(?:[a-zA-Z0-9](?:[a-zA-Z0-9\\-]{0,61}[a-zA-Z0-9])?\\.)+[a-zA-Z]{2,}$', flags: '', description: 'Valid domain name', example: 'sub.example.com' },
  { name: 'IP Address (v4)', category: 'Network', pattern: '^((25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$', flags: '', description: 'IPv4 address', example: '192.168.1.1' },
  { name: 'IP Address (v6)', category: 'Network', pattern: '([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}', flags: 'i', description: 'IPv6 address', example: '2001:0db8:85a3:0000:0000:8a2e:0370:7334' },
  { name: 'MAC Address', category: 'Network', pattern: '^([0-9A-Fa-f]{2}[:\\-]){5}[0-9A-Fa-f]{2}$', flags: '', description: 'MAC address with : or - separator', example: '00:1A:2B:3C:4D:5E' },
  // Dates & Time
  { name: 'Date (YYYY-MM-DD)', category: 'Date', pattern: '^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$', flags: '', description: 'ISO 8601 date format', example: '2024-01-31' },
  { name: 'Date (MM/DD/YYYY)', category: 'Date', pattern: '^(0[1-9]|1[0-2])\\/(0[1-9]|[12]\\d|3[01])\\/\\d{4}$', flags: '', description: 'US date format', example: '01/31/2024' },
  { name: 'Time (HH:MM)', category: 'Date', pattern: '^([01]\\d|2[0-3]):([0-5]\\d)$', flags: '', description: '24-hour time format', example: '14:30' },
  { name: 'Time (12-hour)', category: 'Date', pattern: '^(0?[1-9]|1[0-2]):[0-5]\\d\\s?(AM|PM)$', flags: 'i', description: '12-hour time with AM/PM', example: '02:30 PM' },
  // Numbers
  { name: 'Integer', category: 'Numbers', pattern: '^-?\\d+$', flags: '', description: 'Positive or negative integer', example: '-42' },
  { name: 'Decimal Number', category: 'Numbers', pattern: '^-?\\d+(\\.\\d+)?$', flags: '', description: 'Integer or decimal', example: '3.14' },
  { name: 'Hex Color', category: 'Numbers', pattern: '^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$', flags: '', description: 'CSS hex color code', example: '#ff6600' },
  { name: 'Percentage', category: 'Numbers', pattern: '^(100|[1-9]?\\d)(\\.\\d+)?%$', flags: '', description: '0% to 100%', example: '75.5%' },
  { name: 'Currency (USD)', category: 'Numbers', pattern: '^\\$?\\d{1,3}(,\\d{3})*(\\.\\d{2})?$', flags: '', description: 'US dollar amount', example: '$1,234.56' },
  // Phone
  { name: 'Phone (US)', category: 'Phone', pattern: '^(\\+1)?[\\s\\-.]?\\(?[2-9]\\d{2}\\)?[\\s\\-.]?\\d{3}[\\s\\-.]?\\d{4}$', flags: '', description: 'US phone number', example: '(555) 123-4567' },
  { name: 'Phone (International)', category: 'Phone', pattern: '^\\+?[1-9]\\d{1,14}$', flags: '', description: 'E.164 international format', example: '+14155552671' },
  // Identity
  { name: 'UUID v4', category: 'Identity', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$', flags: 'i', description: 'UUID version 4', example: '550e8400-e29b-41d4-a716-446655440000' },
  { name: 'Slug', category: 'Identity', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', flags: '', description: 'URL-friendly slug', example: 'my-blog-post' },
  { name: 'Username', category: 'Identity', pattern: '^[a-zA-Z0-9_\\-]{3,20}$', flags: '', description: '3-20 chars, letters/numbers/underscore/dash', example: 'john_doe' },
  // Password
  { name: 'Strong Password', category: 'Security', pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$', flags: '', description: 'Min 8 chars, upper, lower, digit, special', example: 'P@ssw0rd!' },
  { name: 'PIN (4-6 digits)', category: 'Security', pattern: '^\\d{4,6}$', flags: '', description: '4 to 6 digit PIN', example: '1234' },
  // Code
  { name: 'HTML Tag', category: 'Code', pattern: '<([a-zA-Z][a-zA-Z0-9]*)\\b[^>]*>(.*?)<\\/\\1>', flags: 'gs', description: 'HTML opening and closing tag pair', example: '<div class="x">content</div>' },
  { name: 'CSS Class', category: 'Code', pattern: '\\.[a-zA-Z_\\-][a-zA-Z0-9_\\-]*', flags: 'g', description: 'CSS class selector', example: '.my-class' },
  { name: 'CSS HEX Color', category: 'Code', pattern: '#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})\\b', flags: 'g', description: 'Hex color in CSS', example: '#fff or #ff6600' },
  { name: 'JSON Key', category: 'Code', pattern: '"([^"]+)"\\s*:', flags: 'g', description: 'JSON object key', example: '"name":' },
  { name: 'Version (semver)', category: 'Code', pattern: '^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-((?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\\.(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?$', flags: '', description: 'Semantic version number', example: '1.2.3-beta.1' },
  // Files
  { name: 'File Extension', category: 'Files', pattern: '\\.[a-zA-Z0-9]+$', flags: 'i', description: 'File extension', example: '.jpg' },
  { name: 'Image File', category: 'Files', pattern: '\\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)$', flags: 'i', description: 'Common image extensions', example: 'photo.jpg' },
  { name: 'Video File', category: 'Files', pattern: '\\.(mp4|avi|mov|mkv|webm|flv|wmv)$', flags: 'i', description: 'Common video extensions', example: 'video.mp4' },
  { name: 'Windows Path', category: 'Files', pattern: '^[a-zA-Z]:\\\\(?:[^\\\\/:*?"<>|\\r\\n]+\\\\)*[^\\\\/:*?"<>|\\r\\n]*$', flags: '', description: 'Windows file path', example: 'C:\\Users\\name\\file.txt' },
  { name: 'Unix Path', category: 'Files', pattern: '^(\\/[^\\/\\0]+)+\\/?$', flags: '', description: 'Unix/Linux file path', example: '/home/user/file.txt' },
  // Text
  { name: 'Whitespace Only', category: 'Text', pattern: '^\\s+$', flags: '', description: 'String containing only whitespace', example: '   ' },
  { name: 'Empty or Whitespace', category: 'Text', pattern: '^\\s*$', flags: '', description: 'Empty or whitespace-only string', example: '' },
  { name: 'Alphanumeric', category: 'Text', pattern: '^[a-zA-Z0-9]+$', flags: '', description: 'Letters and numbers only', example: 'Hello123' },
  { name: 'Alphabetic Only', category: 'Text', pattern: '^[a-zA-Z]+$', flags: '', description: 'Letters only', example: 'Hello' },
  { name: 'Numeric Only', category: 'Text', pattern: '^\\d+$', flags: '', description: 'Digits only', example: '12345' },
  { name: 'Repeated Words', category: 'Text', pattern: '\\b(\\w+)\\s+\\1\\b', flags: 'gi', description: 'Detect repeated consecutive words', example: 'the the' },
]

const CATEGORIES = ['All', ...Array.from(new Set(PATTERNS.map(p => p.category)))]

export default function RegexLibrary() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [testInput, setTestInput] = useState('')
  const [selected, setSelected] = useState<Pattern | null>(null)

  const filtered = useMemo(() => PATTERNS.filter(p => {
    const matchCat = category === 'All' || p.category === category
    const q = search.toLowerCase()
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    return matchCat && matchSearch
  }), [search, category])

  const testResult = useMemo(() => {
    if (!selected || !testInput) return null
    try {
      const re = new RegExp(selected.pattern, selected.flags)
      return re.test(testInput)
    } catch { return null }
  }, [selected, testInput])

  return (
    <ToolLayout toolId="regex-library" name="Regex Library" description="50+ searchable common regular expression patterns. Click any to test and copy." category="developer">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patterns…"
              className="w-full pl-9 rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <select value={category} onChange={e => setCategory(e.target.value)}
            className="rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {filtered.map(p => (
            <div key={p.name} onClick={() => setSelected(p === selected ? null : p)}
              className={`rounded-xl border p-3 cursor-pointer transition-all hover:border-primary/40 ${selected?.name === p.name ? 'border-primary bg-primary/5' : 'bg-card'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{p.name}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">{p.category}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{p.description}</p>
                  <code className="text-xs font-mono text-primary mt-1 block truncate">/{p.pattern}/{p.flags}</code>
                </div>
                <CopyButton text={`/${p.pattern}/${p.flags}`} />
              </div>

              {selected?.name === p.name && (
                <div className="mt-3 pt-3 border-t space-y-2" onClick={e => e.stopPropagation()}>
                  <p className="text-xs text-muted-foreground">Example: <code className="font-mono">{p.example}</code></p>
                  <div className="flex gap-2 items-center">
                    <input value={testInput} onChange={e => setTestInput(e.target.value)}
                      placeholder="Test your input…"
                      className="flex-1 rounded-md border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    {testResult !== null && (
                      <span className={`text-sm font-semibold shrink-0 ${testResult ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                        {testResult ? '✓ Match' : '✗ No match'}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No patterns found.</p>}
        </div>
      </div>
    </ToolLayout>
  )
}
