import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { CopyButton } from '@/components/common/CopyButton'
import { readAsDataURL } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'

export default function ImageToBase64() {
  const [file, setFile] = useState<File | null>(null)
  const [dataUrl, setDataUrl] = useState('')
  const [meta, setMeta] = useState<{ name: string; size: number; type: string } | null>(null)

  async function handleFile(files: File[]) {
    const f = files[0]
    if (!f) return
    const result = await readAsDataURL(f)
    setFile(f)
    setDataUrl(result)
    setMeta({ name: f.name, size: f.size, type: f.type })
  }

  function handleReset() { setFile(null); setDataUrl(''); setMeta(null) }

  const base64Only = dataUrl.split(',')[1] ?? ''

  return (
    <ToolLayout
      toolId="image-to-base64"
      name="Image to Base64"
      description="Convert any image to a Base64 data URI for use in HTML, CSS or JSON."
      category="images"
    >
      <div className="space-y-4">
        <FileUpload
          accept="image/*"
          onFiles={handleFile}
          files={file ? [file] : []}
          onRemove={handleReset}
          hint="Any image — JPEG, PNG, WebP, GIF"
        />

        {dataUrl && meta && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3 text-sm">
              <img src={dataUrl} alt="preview" className="h-12 w-12 rounded object-cover shrink-0" />
              <div className="min-w-0">
                <p className="font-medium truncate">{meta.name}</p>
                <p className="text-xs text-muted-foreground">{meta.type} · {formatBytes(meta.size)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Data URI</label>
                <CopyButton text={dataUrl} />
              </div>
              <textarea
                readOnly
                value={dataUrl}
                rows={4}
                className="w-full rounded-md border bg-muted/30 px-3 py-2 text-xs font-mono resize-none focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Base64 only</label>
                <CopyButton text={base64Only} />
              </div>
              <textarea
                readOnly
                value={base64Only}
                rows={4}
                className="w-full rounded-md border bg-muted/30 px-3 py-2 text-xs font-mono resize-none focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
