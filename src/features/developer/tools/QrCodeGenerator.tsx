import { useState, useRef, useEffect } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { downloadBlob } from '@/core/download-manager'

// Inline minimal QR encoder using browser canvas — uses qrcode npm package
import QRCode from 'qrcode'

export default function QrCodeGenerator() {
  const [text, setText] = useState('https://onego.pages.dev')
  const [size, setSize] = useState(256)
  const [fg, setFg] = useState('#000000')
  const [bg, setBg] = useState('#ffffff')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !text.trim()) return
    QRCode.toCanvas(canvasRef.current, text, {
      width: size,
      color: { dark: fg, light: bg },
      errorCorrectionLevel: 'M',
    }).catch(() => null)
  }, [text, size, fg, bg])

  async function handleDownload() {
    if (!canvasRef.current) return
    canvasRef.current.toBlob(blob => {
      if (blob) downloadBlob(blob, 'qrcode.png')
    })
  }

  return (
    <ToolLayout
      toolId="qr-code-generator"
      name="QR Code Generator"
      description="Generate QR codes from any text or URL. Customize size and colors."
      category="developer"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Text or URL</label>
          <Input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Enter text or URL…"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Size (px)</label>
            <Input
              type="number"
              min={64}
              max={1024}
              step={64}
              value={size}
              onChange={e => setSize(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Foreground</label>
            <input
              type="color"
              value={fg}
              onChange={e => setFg(e.target.value)}
              className="h-9 w-full rounded-md border cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Background</label>
            <input
              type="color"
              value={bg}
              onChange={e => setBg(e.target.value)}
              className="h-9 w-full rounded-md border cursor-pointer"
            />
          </div>
        </div>

        {text.trim() && (
          <div className="flex flex-col items-center gap-4 pt-2">
            <canvas ref={canvasRef} className="rounded-xl border shadow-sm" />
            <Button onClick={handleDownload}>Download PNG</Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
