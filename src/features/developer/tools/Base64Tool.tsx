import { useState } from 'react'
import { Copy, Download, RotateCcw, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FileUpload } from '@/components/common/FileUpload'
import { downloadText, downloadBlob } from '@/core/download-manager'
import { readAsArrayBuffer } from '@/core/file-engine'

type Mode = 'text' | 'file'

export default function Base64Tool() {
  const [mode, setMode] = useState<Mode>('text')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function encode() {
    try {
      const bytes = new TextEncoder().encode(input)
      let binary = ''
      bytes.forEach(b => binary += String.fromCharCode(b))
      setOutput(btoa(binary))
      setError('')
    } catch { setError('Encoding failed.') }
  }

  function decode() {
    try {
      const binary = atob(input.trim().replace(/\s/g, ''))
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      setOutput(new TextDecoder().decode(bytes))
      setError('')
    } catch { setError('Invalid Base64 input.') }
  }

  async function encodeFile(files: File[]) {
    const buf = await readAsArrayBuffer(files[0])
    const bytes = new Uint8Array(buf)
    let binary = ''
    bytes.forEach(b => binary += String.fromCharCode(b))
    setOutput(`data:${files[0].type};base64,${btoa(binary)}`)
    setError('')
  }

  async function decodeToFile() {
    try {
      const match = output.match(/^data:([^;]+);base64,(.+)$/)
      if (match) {
        const mime = match[1]
        const binary = atob(match[2])
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
        downloadBlob(new Blob([bytes], { type: mime }), `decoded.${mime.split('/')[1] ?? 'bin'}`)
      }
    } catch { setError('Failed to decode as file.') }
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() { setInput(''); setOutput(''); setError('') }

  return (
    <ToolLayout toolId="base64" name="Base64 Encoder / Decoder" description="Encode and decode text or files using Base64." category="developer">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['text', 'file'] as Mode[]).map(m => (
            <button key={m} onClick={() => { setMode(m); reset() }}
              className={`px-4 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${mode === m ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
              {m}
            </button>
          ))}
        </div>

        {mode === 'text' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Input</label>
              <Textarea placeholder="Enter text or Base64…" value={input} onChange={e => setInput(e.target.value)} className="min-h-[240px] text-xs" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Output</label>
              <Textarea readOnly value={output} placeholder="Result appears here…" className="min-h-[240px] text-xs bg-muted/30" />
            </div>
          </div>
        ) : (
          <FileUpload onFiles={encodeFile} hint="Any file — encoded as Base64 data URL" />
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex flex-wrap gap-2">
          {mode === 'text' && (
            <>
              <Button onClick={encode} disabled={!input.trim()}>Encode</Button>
              <Button variant="outline" onClick={decode} disabled={!input.trim()}>Decode</Button>
            </>
          )}
          {output && (
            <>
              <Button variant="outline" onClick={copy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" onClick={() => downloadText(output, 'base64.txt')}>
                <Download className="h-3.5 w-3.5 mr-1.5" />Download
              </Button>
              {output.startsWith('data:') && (
                <Button variant="outline" onClick={decodeToFile}>Decode to file</Button>
              )}
            </>
          )}
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-3.5 w-3.5 mr-1.5" />Reset</Button>
        </div>
      </div>
    </ToolLayout>
  )
}
