import { useState, useRef, useEffect } from 'react'
import { Download } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { validateFile } from '@/core/file-engine'
import { downloadBlob } from '@/core/download-manager'

// Color blindness simulation matrices (RGB transform)
const SIMULATIONS: { key: string; label: string; desc: string; matrix: number[] }[] = [
  {
    key: 'normal', label: 'Normal vision', desc: 'No simulation',
    matrix: [1,0,0, 0,1,0, 0,0,1],
  },
  {
    key: 'protanopia', label: 'Protanopia', desc: 'Red-blind (~1% of males)',
    matrix: [0.567,0.433,0, 0.558,0.442,0, 0,0.242,0.758],
  },
  {
    key: 'deuteranopia', label: 'Deuteranopia', desc: 'Green-blind (~1% of males)',
    matrix: [0.625,0.375,0, 0.7,0.3,0, 0,0.3,0.7],
  },
  {
    key: 'tritanopia', label: 'Tritanopia', desc: 'Blue-blind (rare)',
    matrix: [0.95,0.05,0, 0,0.433,0.567, 0,0.475,0.525],
  },
  {
    key: 'achromatopsia', label: 'Achromatopsia', desc: 'Total color blindness',
    matrix: [0.299,0.587,0.114, 0.299,0.587,0.114, 0.299,0.587,0.114],
  },
  {
    key: 'protanomaly', label: 'Protanomaly', desc: 'Red-weak',
    matrix: [0.817,0.183,0, 0.333,0.667,0, 0,0.125,0.875],
  },
  {
    key: 'deuteranomaly', label: 'Deuteranomaly', desc: 'Green-weak (~5% of males)',
    matrix: [0.8,0.2,0, 0.258,0.742,0, 0,0.142,0.858],
  },
]

function applyMatrix(imageData: ImageData, matrix: number[]): ImageData {
  const data = new Uint8ClampedArray(imageData.data)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2]
    data[i]     = r * matrix[0] + g * matrix[1] + b * matrix[2]
    data[i + 1] = r * matrix[3] + g * matrix[4] + b * matrix[5]
    data[i + 2] = r * matrix[6] + g * matrix[7] + b * matrix[8]
  }
  return new ImageData(data, imageData.width, imageData.height)
}

export default function ColorBlindnessSimulator() {
  const [file, setFile] = useState<File | null>(null)
  const [imgSrc, setImgSrc] = useState('')
  const [active, setActive] = useState('normal')
  const [simSrc, setSimSrc] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 20, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] })
    if (err) return
    if (imgSrc) URL.revokeObjectURL(imgSrc)
    setFile(files[0])
    setImgSrc(URL.createObjectURL(files[0]))
    setActive('normal')
    setSimSrc('')
  }

  function handleReset() {
    if (imgSrc) URL.revokeObjectURL(imgSrc)
    setFile(null); setImgSrc(''); setSimSrc('')
  }

  // Re-run simulation when active type changes (image already loaded)
  useEffect(() => {
    if (!imgSrc) return
    // Small delay to ensure imgRef is populated after render
    const t = setTimeout(() => simulate(active), 50)
    return () => clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, imgSrc])

  function simulate(key: string) {
    setActive(key)
    const img = imgRef.current
    const canvas = canvasRef.current
    if (!img || !canvas || !img.complete || img.naturalWidth === 0) return
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    const sim = SIMULATIONS.find(s => s.key === key)!
    if (key !== 'normal') {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      ctx.putImageData(applyMatrix(imageData, sim.matrix), 0, 0)
    }
    setSimSrc(canvas.toDataURL())
  }

  function download() {
    canvasRef.current?.toBlob(b => b && downloadBlob(b, `${active}_${file!.name}`))
  }

  return (
    <ToolLayout toolId="color-blindness-simulator" name="Color Blindness Simulator" description="Preview how your images look to people with different types of color blindness." category="images">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="image/jpeg,image/png,image/webp" files={file ? [file] : []} onRemove={handleReset} hint="JPEG, PNG, WebP — up to 20 MB" />

        <canvas ref={canvasRef} className="hidden" />

        {imgSrc && (
          <>
            {/* Hidden img for pixel access */}
            <img ref={imgRef} src={imgSrc} alt="" className="hidden" onLoad={() => simulate(active)} crossOrigin="anonymous" />

            {/* Simulation selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {SIMULATIONS.map(s => (
                <button
                  key={s.key}
                  onClick={() => simulate(s.key)}
                  className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${active === s.key ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                >
                  <p className="text-sm font-medium leading-tight">{s.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{s.desc}</p>
                </button>
              ))}
            </div>

            {/* Side-by-side preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Original</p>
                <img src={imgSrc} alt="original" className="w-full rounded-xl border object-contain max-h-[300px]" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">{SIMULATIONS.find(s => s.key === active)?.label}</p>
                {simSrc && <img src={simSrc} alt="simulated" className="w-full rounded-xl border object-contain max-h-[300px]" />}
              </div>
            </div>

            {active !== 'normal' && simSrc && (
              <Button variant="outline" onClick={download}>
                <Download className="h-4 w-4 mr-2" />Download Simulated Image
              </Button>
            )}
          </>
        )}
      </div>
    </ToolLayout>
  )
}
