import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

export default function MetaTagGenerator() {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [keywords, setKeywords] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [type, setType] = useState('website')
  const [twitter, setTwitter] = useState('summary_large_image')
  const [copied, setCopied] = useState(false)

  const tags = [
    `<!-- Primary Meta Tags -->`,
    title && `<title>${title}</title>`,
    title && `<meta name="title" content="${title}" />`,
    desc && `<meta name="description" content="${desc}" />`,
    keywords && `<meta name="keywords" content="${keywords}" />`,
    author && `<meta name="author" content="${author}" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`,
    ``,
    `<!-- Open Graph / Facebook -->`,
    `<meta property="og:type" content="${type}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    title && `<meta property="og:title" content="${title}" />`,
    desc && `<meta property="og:description" content="${desc}" />`,
    image && `<meta property="og:image" content="${image}" />`,
    ``,
    `<!-- Twitter -->`,
    `<meta property="twitter:card" content="${twitter}" />`,
    url && `<meta property="twitter:url" content="${url}" />`,
    title && `<meta property="twitter:title" content="${title}" />`,
    desc && `<meta property="twitter:description" content="${desc}" />`,
    image && `<meta property="twitter:image" content="${image}" />`,
  ].filter(Boolean).join('\n')

  const copy = () => {
    navigator.clipboard.writeText(tags)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Page Title" value={title} onChange={setTitle} placeholder="My Awesome Page" full />
        <Field label="Author" value={author} onChange={setAuthor} placeholder="John Doe" />
        <Field label="Description (≤160 chars)" value={desc} onChange={setDesc} placeholder="A short description…" full />
        <Field label="Keywords (comma separated)" value={keywords} onChange={setKeywords} placeholder="react, tools, web" full />
        <Field label="Canonical URL" value={url} onChange={setUrl} placeholder="https://example.com/page" full />
        <Field label="OG Image URL" value={image} onChange={setImage} placeholder="https://example.com/og.png" full />
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">OG Type</label>
          <select value={type} onChange={e => setType(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {['website','article','product','profile','video.movie','music.song'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Twitter Card</label>
          <select value={twitter} onChange={e => setTwitter(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {['summary','summary_large_image','app','player'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {desc.length > 0 && (
        <p className={`text-xs ${desc.length > 160 ? 'text-red-500' : 'text-muted-foreground'}`}>
          Description: {desc.length}/160 characters
        </p>
      )}

      <div className="relative">
        <pre className="rounded-xl border bg-muted p-4 text-xs font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto scrollbar-thin">
          {tags || '<!-- Fill in the fields above to generate meta tags -->'}
        </pre>
        <button onClick={copy}
          className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border text-xs font-medium hover:bg-accent transition-colors">
          {copied ? <><Check className="h-3 w-3 text-green-500" /> Copied!</> : <><Copy className="h-3 w-3" /> Copy</>}
        </button>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, full }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; full?: boolean }) {
  return (
    <div className={`space-y-1 ${full ? 'col-span-2' : ''}`}>
      <label className="text-xs text-muted-foreground">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
    </div>
  )
}
