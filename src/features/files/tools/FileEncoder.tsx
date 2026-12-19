import { useState } from 'react'
import { Copy, CheckCircle2, Download } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { useProcessing } from '@/hooks/useProcessing'
import { downloadBlob } from '@/core/download-manager'
import { formatBytes } from '@/lib/utils'

type Format = 'base64' | 'base64uri' | 'hex'

const FORMATS: { key: Format; label: string; desc: string }[] = [
  { key: 'base64', label: 'Base64', desc: 'Raw base64 string' },
  { key: 'base64uri', label: 'Data URI', desc: 'data:mime;base64,…' },
  { key: 'hex', label: 'Hex', desc: 'Lowercase hex bytes' },
]

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

export default function FileEncoder() {
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<Format>('base64uri')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)
  const { state, start, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    setFile(files[0]); setOutput(''); reset()
  }

  function handleReset() { setFile(null); setOutput(''); reset() }

  async function encode() {
    if (!file) return
    start()
    try {
      const buf = await file.arrayBuffer()
      let result = ''
      if (format === 'hex') result = toHex(buf)
      else {
        const b64 = toBase64(buf)
        result = format === 'base64uri' ? `data:${file.type};base64,${b64}` : b64
      }
      setOutput(result); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Encoding failed') }
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function downloadTxt() {
    const ext = format === 'hex' ? 'hex' : 'txt'
    downloadBlob(new Blob([output], { type: 'text/plain' }), `${file!.name}.${ext}`)
  }

  const preview = output.length > 500 ? output.slice(0, 500) + '…' : output

  return (
    <ToolLayout toolId="file-encoder" name="File Encoder" description="Encode any file to Base64, Data URI or Hex string for embedding in code." category="files">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="*/*" files={file ? [file] : []} onRemove={handleReset} hint="Any file — up to 50 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <div className="text-sm text-muted-foreground">
              {file.name} · {formatBytes(file.size)} · {file.type || 'unknown type'}
            </div>

            {/* Format selector */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Output format</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {FORMATS.map(f => (
                  <button
                    key={f.key}
                    onClick={() => { setFormat(f.key); setOutput('') }}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${format === f.key ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                  >
                    <p className="text-sm font-medium">{f.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={encode} disabled={state.status === 'processing'} className="w-full">
              {state.status === 'processing' ? 'Encoding…' : 'Encode File'}
            </Button>

            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {output && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Result <span className="text-muted-foreground font-normal">({formatBytes(output.length)} of text)</span></p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copy}>
                      {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" onClick={downloadTxt}>
                      <Download className="h-3.5 w-3.5 mr-1.5" />Save
                    </Button>
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3 font-mono text-xs break-all max-h-[200px] overflow-y-auto">
                  {preview}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
