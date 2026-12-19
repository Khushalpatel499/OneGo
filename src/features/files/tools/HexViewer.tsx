import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { formatBytes } from '@/lib/utils'

const BYTES_PER_ROW = 16

function toHexDump(buffer: ArrayBuffer, maxBytes = 4096): string {
  const bytes = new Uint8Array(buffer.slice(0, maxBytes))
  const lines: string[] = []

  for (let i = 0; i < bytes.length; i += BYTES_PER_ROW) {
    const row = bytes.slice(i, i + BYTES_PER_ROW)
    const offset = i.toString(16).padStart(8, '0')
    const hex = Array.from(row).map(b => b.toString(16).padStart(2, '0')).join(' ').padEnd(BYTES_PER_ROW * 3 - 1, ' ')
    const ascii = Array.from(row).map(b => b >= 32 && b < 127 ? String.fromCharCode(b) : '.').join('')
    lines.push(`${offset}  ${hex}  |${ascii}|`)
  }

  return lines.join('\n')
}

export default function HexViewer() {
  const [file, setFile] = useState<File | null>(null)
  const [dump, setDump] = useState('')
  const [meta, setMeta] = useState<{ name: string; size: number; truncated: boolean } | null>(null)

  async function handleFile(files: File[]) {
    const f = files[0]
    const MAX = 4096
    const buf = await f.arrayBuffer()
    setFile(f)
    setDump(toHexDump(buf, MAX))
    setMeta({ name: f.name, size: f.size, truncated: f.size > MAX })
  }

  function handleReset() { setFile(null); setDump(''); setMeta(null) }

  return (
    <ToolLayout toolId="hex-viewer" name="Hex / Binary Viewer" description="Inspect raw bytes of any file in a classic hex dump format." category="files">
      <div className="space-y-4">
        <FileUpload onFiles={handleFile} files={file ? [file] : []} onRemove={handleReset} hint="Drop any file to inspect its bytes" />

        {meta && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{meta.name}</span>
            <span>·</span>
            <span>{formatBytes(meta.size)}</span>
            {meta.truncated && <span className="text-amber-600 dark:text-amber-400">· Showing first 4 KB</span>}
          </div>
        )}

        {dump && (
          <pre className="rounded-xl border bg-muted/30 p-4 text-xs font-mono overflow-x-auto leading-relaxed scrollbar-thin whitespace-pre">
            <span className="text-muted-foreground select-none">offset    00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f  |ascii           |{'\n'}</span>
            <span className="text-muted-foreground select-none">{'─'.repeat(72)}{'\n'}</span>
            {dump}
          </pre>
        )}
      </div>
    </ToolLayout>
  )
}
