import { useState } from 'react'
import { CheckCircle2, AlertTriangle } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { formatBytes } from '@/lib/utils'

interface MagicSignature {
  mime: string; ext: string; description: string
  offset: number; bytes: number[]
}

// Magic byte signatures for common file types
const SIGNATURES: MagicSignature[] = [
  { mime: 'image/jpeg', ext: 'jpg', description: 'JPEG Image', offset: 0, bytes: [0xFF, 0xD8, 0xFF] },
  { mime: 'image/png', ext: 'png', description: 'PNG Image', offset: 0, bytes: [0x89, 0x50, 0x4E, 0x47] },
  { mime: 'image/gif', ext: 'gif', description: 'GIF Image', offset: 0, bytes: [0x47, 0x49, 0x46, 0x38] },
  { mime: 'image/webp', ext: 'webp', description: 'WebP Image', offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] },
  { mime: 'image/bmp', ext: 'bmp', description: 'BMP Image', offset: 0, bytes: [0x42, 0x4D] },
  { mime: 'application/pdf', ext: 'pdf', description: 'PDF Document', offset: 0, bytes: [0x25, 0x50, 0x44, 0x46] },
  { mime: 'application/zip', ext: 'zip', description: 'ZIP Archive', offset: 0, bytes: [0x50, 0x4B, 0x03, 0x04] },
  { mime: 'application/x-rar', ext: 'rar', description: 'RAR Archive', offset: 0, bytes: [0x52, 0x61, 0x72, 0x21] },
  { mime: 'application/x-7z', ext: '7z', description: '7-Zip Archive', offset: 0, bytes: [0x37, 0x7A, 0xBC, 0xAF] },
  { mime: 'video/mp4', ext: 'mp4', description: 'MP4 Video', offset: 4, bytes: [0x66, 0x74, 0x79, 0x70] },
  { mime: 'audio/mpeg', ext: 'mp3', description: 'MP3 Audio', offset: 0, bytes: [0x49, 0x44, 0x33] },
  { mime: 'audio/wav', ext: 'wav', description: 'WAV Audio', offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] },
  { mime: 'application/wasm', ext: 'wasm', description: 'WebAssembly', offset: 0, bytes: [0x00, 0x61, 0x73, 0x6D] },
  { mime: 'font/woff2', ext: 'woff2', description: 'WOFF2 Font', offset: 0, bytes: [0x77, 0x4F, 0x46, 0x32] },
  { mime: 'image/tiff', ext: 'tiff', description: 'TIFF Image', offset: 0, bytes: [0x49, 0x49, 0x2A, 0x00] },
  { mime: 'application/x-sqlite3', ext: 'sqlite', description: 'SQLite Database', offset: 0, bytes: [0x53, 0x51, 0x4C, 0x69] },
]

function detectType(bytes: Uint8Array): MagicSignature | null {
  for (const sig of SIGNATURES) {
    const slice = bytes.slice(sig.offset, sig.offset + sig.bytes.length)
    if (sig.bytes.every((b, i) => slice[i] === b)) return sig
  }
  return null
}

interface DetectionResult {
  detected: MagicSignature | null
  claimedExt: string
  claimedMime: string
  mismatch: boolean
  hexDump: string
}

export default function FileTypeDetector() {
  const [files, setFiles] = useState<File[]>([])
  const [results, setResults] = useState<DetectionResult[]>([])

  async function handleFiles(incoming: File[]) {
    const newResults: DetectionResult[] = []
    for (const f of incoming) {
      const buf = await f.slice(0, 32).arrayBuffer()
      const bytes = new Uint8Array(buf)
      const detected = detectType(bytes)
      const claimedExt = f.name.includes('.') ? f.name.slice(f.name.lastIndexOf('.') + 1).toLowerCase() : ''
      const claimedMime = f.type.toLowerCase()
      const mismatch = detected !== null && claimedExt !== '' && detected.ext !== claimedExt
      const hexDump = Array.from(bytes.slice(0, 16)).map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ')
      newResults.push({ detected, claimedExt, claimedMime, mismatch, hexDump })
    }
    setFiles(prev => [...prev, ...incoming])
    setResults(prev => [...prev, ...newResults])
  }

  function removeFile(i: number) {
    setFiles(f => f.filter((_, idx) => idx !== i))
    setResults(r => r.filter((_, idx) => idx !== i))
  }

  return (
    <ToolLayout toolId="file-type-detector" name="File Type Detector" description="Detect real file type from magic bytes, not just the extension." category="files">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} multiple files={files} onRemove={removeFile} hint="Any file — reads first 32 bytes only" />

        {results.map((r, i) => (
          <div key={i} className="rounded-xl border bg-card overflow-hidden">
            <div className="px-4 py-2.5 border-b bg-muted/50 flex items-center justify-between">
              <p className="text-sm font-medium truncate">{files[i]?.name}</p>
              <span className="text-xs text-muted-foreground">{formatBytes(files[i]?.size ?? 0)}</span>
            </div>
            <div className="p-4 space-y-3">
              {r.detected ? (
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{r.detected.description}</p>
                    <p className="text-xs text-muted-foreground">{r.detected.mime} · .{r.detected.ext}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-muted-foreground">Unknown file type — no matching signature found</p>
                </div>
              )}

              {r.mismatch && (
                <div className="flex items-start gap-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900 px-3 py-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-yellow-800 dark:text-yellow-300">
                    Extension mismatch: file claims to be <strong>.{r.claimedExt}</strong> but magic bytes indicate <strong>.{r.detected?.ext}</strong>
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">First 16 bytes (hex)</p>
                <p className="font-mono text-xs bg-muted/50 rounded px-3 py-2 break-all">{r.hexDump}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-muted/30 px-3 py-2">
                  <p className="text-muted-foreground">Claimed extension</p>
                  <p className="font-mono font-medium">{r.claimedExt ? `.${r.claimedExt}` : 'none'}</p>
                </div>
                <div className="rounded-lg bg-muted/30 px-3 py-2">
                  <p className="text-muted-foreground">Claimed MIME</p>
                  <p className="font-mono font-medium truncate">{r.claimedMime || 'unknown'}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ToolLayout>
  )
}
