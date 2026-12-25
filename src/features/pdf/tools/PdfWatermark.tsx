import { useState, useRef } from 'react'
import { Upload, Download } from 'lucide-react'
import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib'
import { ToolLayout } from '@/components/common/ToolLayout'
import { formatBytes } from '@/lib/utils'

type Position = 'center' | 'diagonal' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export default function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('CONFIDENTIAL')
  const [opacity, setOpacity] = useState(0.15)
  const [fontSize, setFontSize] = useState(48)
  const [position, setPosition] = useState<Position>('diagonal')
  const [color, setColor] = useState('#6b7280')
  const [processing, setProcessing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function hexToRgb(hex: string) {
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    return { r, g, b }
  }

  async function apply() {
    if (!file || !text.trim()) return
    setProcessing(true)
    try {
      const buf = await file.arrayBuffer()
      const pdf = await PDFDocument.load(buf)
      const font = await pdf.embedFont(StandardFonts.HelveticaBold)
      const { r, g, b } = hexToRgb(color)
      const pages = pdf.getPages()

      for (const page of pages) {
        const { width, height } = page.getSize()
        const textWidth = font.widthOfTextAtSize(text, fontSize)

        let x = 0, y = 0, rot = 0
        switch (position) {
          case 'diagonal':
            x = (width - textWidth) / 2; y = height / 2
            rot = 45; break
          case 'center':
            x = (width - textWidth) / 2; y = height / 2; break
          case 'top-left':
            x = 20; y = height - fontSize - 10; break
          case 'top-right':
            x = width - textWidth - 20; y = height - fontSize - 10; break
          case 'bottom-left':
            x = 20; y = 20; break
          case 'bottom-right':
            x = width - textWidth - 20; y = 20; break
        }

        page.drawText(text, {
          x, y,
          size: fontSize,
          font,
          color: rgb(r, g, b),
          opacity,
          rotate: degrees(rot),
        })
      }

      const bytes = await pdf.save()
      const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name.replace('.pdf', '-watermarked.pdf')
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error(e)
    }
    setProcessing(false)
  }

  return (
    <ToolLayout toolId="pdf-watermark" name="PDF Watermark" description="Add a custom text watermark to every page of a PDF. Nothing is uploaded." category="pdf">
      <div className="space-y-5">
        {/* Drop zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type === 'application/pdf') setFile(f) }}
          className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
        >
          <Upload className="h-8 w-8 text-muted-foreground" />
          {file ? (
            <div className="text-center">
              <p className="font-medium text-sm">{file.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{formatBytes(file.size)}</p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Drop a PDF here or click to browse</p>
          )}
          <input ref={inputRef} type="file" accept="application/pdf" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f) }} />
        </div>

        {/* Options */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Watermark text</label>
            <input value={text} onChange={e => setText(e.target.value)} maxLength={60}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Position</label>
            <select value={position} onChange={e => setPosition(e.target.value as Position)}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="diagonal">Diagonal (center)</option>
              <option value="center">Center</option>
              <option value="top-left">Top left</option>
              <option value="top-right">Top right</option>
              <option value="bottom-left">Bottom left</option>
              <option value="bottom-right">Bottom right</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Font size: {fontSize}px</label>
            <input type="range" min="12" max="120" value={fontSize} onChange={e => setFontSize(+e.target.value)}
              className="w-full" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Opacity: {Math.round(opacity * 100)}%</label>
            <input type="range" min="0.03" max="0.8" step="0.01" value={opacity} onChange={e => setOpacity(+e.target.value)}
              className="w-full" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Color</label>
            <div className="flex items-center gap-2">
              <input type="color" value={color} onChange={e => setColor(e.target.value)}
                className="h-10 w-14 rounded-lg border bg-background cursor-pointer p-1" />
              <span className="text-sm text-muted-foreground font-mono">{color}</span>
            </div>
          </div>
        </div>

        {/* Preview text */}
        <div className="rounded-xl border bg-muted/20 p-6 flex items-center justify-center min-h-[80px] overflow-hidden">
          <span className="font-bold select-none" style={{
            fontSize: Math.min(fontSize, 36),
            color,
            opacity,
            transform: position === 'diagonal' ? 'rotate(-45deg)' : undefined,
            letterSpacing: '0.05em',
          }}>
            {text || 'Watermark preview'}
          </span>
        </div>

        <button onClick={apply} disabled={!file || !text.trim() || processing}
          className="flex items-center gap-2 h-10 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors">
          <Download className="h-4 w-4" />
          {processing ? 'Processing…' : 'Apply & Download'}
        </button>
      </div>
    </ToolLayout>
  )
}
