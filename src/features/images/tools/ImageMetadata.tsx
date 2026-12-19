import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { validateFile } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'
import { useProcessing } from '@/hooks/useProcessing'

interface ImageInfo {
  name: string; size: number; type: string; lastModified: string
  width: number; height: number; aspectRatio: string
}

function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b) }

export default function ImageMetadata() {
  const [file, setFile] = useState<File | null>(null)
  const [info, setInfo] = useState<ImageInfo | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 100, acceptedTypes: ['image/*', 'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'] })
    if (err) { error(err); return }
    const f = files[0]
    setFile(f); reset(); start()
    const img = new Image()
    const url = URL.createObjectURL(f)
    img.onload = () => {
      const d = gcd(img.naturalWidth, img.naturalHeight)
      setInfo({
        name: f.name, size: f.size, type: f.type,
        lastModified: new Date(f.lastModified).toLocaleString(),
        width: img.naturalWidth, height: img.naturalHeight,
        aspectRatio: `${img.naturalWidth / d}:${img.naturalHeight / d}`,
      })
      URL.revokeObjectURL(url)
      done()
    }
    img.onerror = () => { URL.revokeObjectURL(url); error('Failed to load image') }
    img.src = url
  }

  function handleReset() { setFile(null); setInfo(null); reset() }

  const rows = info ? [
    ['File name', info.name], ['File size', formatBytes(info.size)],
    ['MIME type', info.type], ['Last modified', info.lastModified],
    ['Width', `${info.width} px`], ['Height', `${info.height} px`],
    ['Aspect ratio', info.aspectRatio], ['Megapixels', ((info.width * info.height) / 1_000_000).toFixed(2)],
  ] : []

  return (
    <ToolLayout toolId="image-metadata" name="Image Metadata Viewer" description="View EXIF and metadata embedded in image files." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/*" files={file ? [file] : []} onRemove={handleReset} hint="Any image format" />

        {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

        {info && (
          <div className="rounded-xl border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label} className="border-b last:border-0">
                    <td className="px-4 py-2.5 font-medium text-muted-foreground w-40">{label}</td>
                    <td className="px-4 py-2.5 font-mono break-all">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
