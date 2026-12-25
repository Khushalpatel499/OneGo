import { useState } from 'react'
import { Lock, Unlock, Copy, Check } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { useProcessing } from '@/hooks/useProcessing'

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

async function aesEncrypt(text: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16)) as Uint8Array<ArrayBuffer>
  const iv = crypto.getRandomValues(new Uint8Array(12)) as Uint8Array<ArrayBuffer>
  const key = await deriveKey(password, salt)
  const enc = new TextEncoder()
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as Uint8Array<ArrayBuffer> }, key, enc.encode(text))
  const combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength)
  combined.set(salt, 0); combined.set(iv, 16); combined.set(new Uint8Array(ciphertext as ArrayBuffer), 28)
  return btoa(String.fromCharCode(...combined))
}

async function aesDecrypt(encoded: string, password: string): Promise<string> {
  const combined = Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
  const salt = combined.slice(0, 16)
  const iv = combined.slice(16, 28) as Uint8Array<ArrayBuffer>
  const ciphertext = combined.slice(28)
  const key = await deriveKey(password, salt as Uint8Array<ArrayBuffer>)
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  return new TextDecoder().decode(plain)
}

export default function AesCipher() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [input, setInput] = useState('')
  const [password, setPassword] = useState('')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)
  const { state, start, done, error, reset } = useProcessing()

  async function handleRun() {
    if (!input.trim() || !password.trim()) { error('Both text and password are required.'); return }
    start(); setOutput('')
    try {
      const result = mode === 'encrypt' ? await aesEncrypt(input, password) : await aesDecrypt(input, password)
      setOutput(result); done()
    } catch { error(mode === 'encrypt' ? 'Encryption failed.' : 'Decryption failed. Wrong password or corrupted data.') }
  }

  function handleCopy() {
    navigator.clipboard.writeText(output)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  function handleReset() { setInput(''); setPassword(''); setOutput(''); reset() }

  return (
    <ToolLayout toolId="aes-cipher" name="AES-256 Cipher" description="Encrypt and decrypt text using AES-256-GCM with a password. Runs entirely in your browser." category="security">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['encrypt', 'decrypt'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); handleReset() }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
              {m === 'encrypt' ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              {m === 'encrypt' ? 'Encrypt' : 'Decrypt'}
            </button>
          ))}
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">{mode === 'encrypt' ? 'Plaintext' : 'Encrypted text (Base64)'}</label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={5}
              placeholder={mode === 'encrypt' ? 'Enter text to encrypt…' : 'Paste encrypted Base64 text…'}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Enter a strong password…"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <Button onClick={handleRun} disabled={state.status === 'processing'} className="w-full">
            {state.status === 'processing' ? 'Processing…' : mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
          </Button>
          {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
        </div>

        {output && (
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">{mode === 'encrypt' ? 'Encrypted (Base64)' : 'Decrypted text'}</label>
              <button onClick={handleCopy} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                {copied ? <><Check className="h-3.5 w-3.5 text-green-500" />Copied</> : <><Copy className="h-3.5 w-3.5" />Copy</>}
              </button>
            </div>
            <textarea readOnly value={output} rows={5} className="w-full rounded-md border bg-muted/30 px-3 py-2 text-sm font-mono resize-y focus:outline-none" />
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
