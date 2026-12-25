import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { useProcessing } from '@/hooks/useProcessing'

const SIZES = [2048, 4096] as const

function arrayBufferToPem(buffer: ArrayBuffer, type: string): string {
  const b64 = btoa(String.fromCharCode(...new Uint8Array(buffer)))
  const lines = b64.match(/.{1,64}/g)?.join('\n') ?? b64
  return `-----BEGIN ${type}-----\n${lines}\n-----END ${type}-----`
}

export default function RsaKeyGenerator() {
  const [keySize, setKeySize] = useState<2048 | 4096>(2048)
  const [publicKey, setPublicKey] = useState('')
  const [privateKey, setPrivateKey] = useState('')
  const { state, start, done, error } = useProcessing()

  async function handleGenerate() {
    start(); setPublicKey(''); setPrivateKey('')
    try {
      const pair = await crypto.subtle.generateKey(
        { name: 'RSA-OAEP', modulusLength: keySize, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
        true, ['encrypt', 'decrypt']
      )
      const [pubBuf, privBuf] = await Promise.all([
        crypto.subtle.exportKey('spki', pair.publicKey),
        crypto.subtle.exportKey('pkcs8', pair.privateKey),
      ])
      setPublicKey(arrayBufferToPem(pubBuf, 'PUBLIC KEY'))
      setPrivateKey(arrayBufferToPem(privBuf, 'PRIVATE KEY'))
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Key generation failed') }
  }

  return (
    <ToolLayout toolId="rsa-key-generator" name="RSA Key Generator" description="Generate RSA-OAEP 2048 or 4096-bit key pairs in your browser. Nothing leaves your device." category="security">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Key size</label>
            <div className="flex gap-2">
              {SIZES.map(s => (
                <button key={s} onClick={() => setKeySize(s)}
                  className={`px-4 py-1.5 rounded-lg border text-sm font-medium transition-colors ${keySize === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                  {s}-bit
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handleGenerate} disabled={state.status === 'processing'} className="w-full">
            <KeyRound className="h-4 w-4 mr-2" />
            {state.status === 'processing' ? `Generating ${keySize}-bit keys…` : `Generate ${keySize}-bit Key Pair`}
          </Button>
          {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
          {keySize === 4096 && <p className="text-xs text-muted-foreground">4096-bit generation may take a few seconds.</p>}
        </div>

        {publicKey && (
          <div className="space-y-3">
            {[{ label: 'Public Key', value: publicKey }, { label: 'Private Key (keep secret)', value: privateKey }].map(({ label, value }) => (
              <div key={label} className="rounded-xl border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-muted-foreground">{label}</label>
                  <CopyButton text={value} />
                </div>
                <textarea readOnly value={value} rows={6}
                  className="w-full rounded-md border bg-muted/30 px-3 py-2 text-xs font-mono resize-y focus:outline-none" />
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
