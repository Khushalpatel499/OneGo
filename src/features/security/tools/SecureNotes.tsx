import { useState, useEffect, useRef } from 'react'
import { Lock, Unlock, Eye, EyeOff, Plus, Trash2, Copy, Check } from 'lucide-react'

interface Note { id: string; title: string; content: string; updatedAt: number }

const STORAGE_KEY = 'secure-notes-v1'
const PASS_KEY = 'secure-notes-pass'

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>) {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  )
}

async function encrypt(text: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16)) as Uint8Array<ArrayBuffer>
  const iv = crypto.getRandomValues(new Uint8Array(12)) as Uint8Array<ArrayBuffer>
  const key = await deriveKey(password, salt)
  const enc = new TextEncoder()
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text))
  const buf = new Uint8Array(salt.length + iv.length + ciphertext.byteLength)
  buf.set(salt, 0); buf.set(iv, 16); buf.set(new Uint8Array(ciphertext), 28)
  return btoa(String.fromCharCode(...buf))
}

async function decrypt(b64: string, password: string) {
  const buf = Uint8Array.from(atob(b64), c => c.charCodeAt(0))
  const salt = buf.slice(0, 16), iv = buf.slice(16, 28), ciphertext = buf.slice(28)
  const key = await deriveKey(password, salt)
  const dec = new TextDecoder()
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  return dec.decode(plain)
}

export default function SecureNotes() {
  const [locked, setLocked] = useState(true)
  const [password, setPassword] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [notes, setNotes] = useState<Note[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isNew, setIsNew] = useState(false)
  const [copied, setCopied] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const hasVault = !!localStorage.getItem(STORAGE_KEY)

  const unlock = async () => {
    if (!password) return
    if (!hasVault) {
      if (password !== confirmPass) { setError('Passwords do not match'); return }
      const encrypted = await encrypt(JSON.stringify([]), password)
      localStorage.setItem(STORAGE_KEY, encrypted)
      localStorage.setItem(PASS_KEY, 'set')
      setNotes([]); setLocked(false); setIsNew(false); setError('')
    } else {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)!
        const decrypted = await decrypt(raw, password)
        setNotes(JSON.parse(decrypted))
        setLocked(false); setError('')
      } catch { setError('Wrong password') }
    }
  }

  const lock = () => { setLocked(true); setPassword(''); setNotes([]); setActiveId(null) }

  const save = async (updated: Note[]) => {
    const encrypted = await encrypt(JSON.stringify(updated), password)
    localStorage.setItem(STORAGE_KEY, encrypted)
  }

  const addNote = () => {
    const note: Note = { id: crypto.randomUUID(), title: 'New Note', content: '', updatedAt: Date.now() }
    const updated = [note, ...notes]
    setNotes(updated); setActiveId(note.id); save(updated)
  }

  const deleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id)
    setNotes(updated); if (activeId === id) setActiveId(updated[0]?.id ?? null); save(updated)
  }

  const updateNote = (id: string, field: 'title' | 'content', val: string) => {
    const updated = notes.map(n => n.id === id ? { ...n, [field]: val, updatedAt: Date.now() } : n)
    setNotes(updated)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => save(updated), 800)
  }

  const active = notes.find(n => n.id === activeId)

  if (locked) return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex flex-col items-center gap-3 py-6">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Lock className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-lg font-bold">{hasVault ? 'Unlock Notes' : 'Create Vault'}</h2>
        <p className="text-sm text-muted-foreground text-center">
          {hasVault ? 'Enter your password to access your encrypted notes.' : 'Set a password to create your encrypted notes vault.'}
        </p>
      </div>
      <div className="space-y-3">
        <div className="relative">
          <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && unlock()}
            placeholder="Password" autoFocus
            className="w-full px-3 pr-10 h-10 rounded-xl border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          <button onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {!hasVault && (
          <input type={showPass ? 'text' : 'password'} value={confirmPass} onChange={e => setConfirmPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && unlock()}
            placeholder="Confirm password"
            className="w-full px-3 h-10 rounded-xl border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        )}
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button onClick={unlock}
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity">
          {hasVault ? 'Unlock' : 'Create Vault'}
        </button>
        {hasVault && (
          <button onClick={() => { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(PASS_KEY); setIsNew(true) }}
            className="w-full text-xs text-muted-foreground hover:text-destructive transition-colors">
            Reset vault (delete all notes)
          </button>
        )}
      </div>
      <p className="text-xs text-muted-foreground text-center">🔒 AES-256-GCM encrypted · stored locally · never uploaded</p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex gap-3 h-[500px]">
        <div className="w-48 shrink-0 flex flex-col gap-2">
          <div className="flex gap-1">
            <button onClick={addNote} className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity">
              <Plus className="h-3.5 w-3.5" /> New
            </button>
            <button onClick={lock} className="p-1.5 rounded-lg border bg-card hover:bg-accent transition-colors" title="Lock">
              <Lock className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin space-y-1">
            {notes.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No notes yet</p>}
            {notes.map(n => (
              <button key={n.id} onClick={() => setActiveId(n.id)}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${activeId === n.id ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:bg-accent border border-transparent'}`}>
                <p className="font-medium truncate">{n.title || 'Untitled'}</p>
                <p className="text-muted-foreground mt-0.5 truncate">{n.content.slice(0, 30) || 'Empty'}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col gap-2 min-w-0">
          {active ? (
            <>
              <div className="flex gap-2">
                <input value={active.title} onChange={e => updateNote(active.id, 'title', e.target.value)}
                  className="flex-1 px-3 h-9 rounded-lg border bg-card text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring" />
                <button onClick={() => { navigator.clipboard.writeText(active.content); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
                  className="p-2 rounded-lg border bg-card hover:bg-accent transition-colors">
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </button>
                <button onClick={() => deleteNote(active.id)} className="p-2 rounded-lg border bg-card hover:bg-accent text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea value={active.content} onChange={e => updateNote(active.id, 'content', e.target.value)}
                placeholder="Start writing your secure note…"
                className="flex-1 px-3 py-2.5 rounded-xl border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none font-mono" />
              <p className="text-xs text-muted-foreground text-right">Auto-saved · {active.content.length} chars</p>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
              Select a note or create a new one
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
