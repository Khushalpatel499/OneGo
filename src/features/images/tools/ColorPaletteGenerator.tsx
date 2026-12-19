import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { CopyButton } from '@/components/common/CopyButton'

function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

function extractColors(img: HTMLImageElement, count = 12): string[] {
  const canvas = document.createElement('canvas')
  const size = 100
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0, size, size)
  const data = ctx.getImageData(0, 0, size, size).data

  const buckets: Record<string, number> = {}
  for (let i = 0; i < data.length; i += 4) {
    const r = Math.round(data[i] / 32) * 32
    const g = Math.round(data[i + 1] / 32) * 32
    const b = Math.round(data[i + 2] / 32) * 32
    const key = `${r},${g},${b}`
    buckets[key] = (buckets[key] ?? 0) + 1
  }

  return Object.entries(buckets)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([key]) => {
      const [r, g, b] = key.split(',').map(Number)
      return rgbToHex(r, g, b)
    })
}

export default function ColorPaletteGenerator() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [colors, setColors] = useState<string[]>([])
  const [copied, setCopied] = useState('')

  function handleFile(files: File[]) {
    const f = files[0]
    if (!f) return
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => {
      setPreview(url)
      setColors(extractColors(img))
    }
    img.src = url
    setFile(f)
  }

  function handleRemove() {
    setFile(null)
    setPreview('')
    setColors([])
  }

  function copyColor(hex: string) {
    navigator.clipboard.writeText(hex)
    setCopied(hex)
    setTimeout(() => setCopied(''), 1500)
  }

  return (
    <ToolLayout
      toolId="color-palette-generator"
      name="Color Palette Generator"
      description="Extract dominant colors from any image to build a color palette."
      category="images"
    >
      <div className="space-y-4">
        <FileUpload accept="image/*" onFiles={handleFile} files={file ? [file] : []} onRemove={handleRemove} hint="Any image — JPEG, PNG, WebP" />

        {preview && (
          <img src={preview} alt="source" className="max-h-48 rounded-xl border object-contain mx-auto" />
        )}

        {colors.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Dominant colors</p>
              <CopyButton text={colors.join(', ')} />
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {colors.map(hex => (
                <button
                  key={hex}
                  onClick={() => copyColor(hex)}
                  title={copied === hex ? 'Copied!' : `Copy ${hex}`}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <div
                    className="w-full aspect-square rounded-lg border shadow-sm group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {copied === hex ? '✓' : hex}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
